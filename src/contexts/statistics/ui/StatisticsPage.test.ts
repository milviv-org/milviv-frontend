// @vitest-environment happy-dom
// Страница целиком: подставные только сервер, роутер и рисование на canvas.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { h, type App } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

import type { HttpClient } from '@/shared/http/http-client'
import { createEventBus } from '@/shared/kernel/event-bus'
import { AppUiProvider } from '@/shared/ui'

import { createStatistics, provideStatistics, type StatisticsEvents } from '..'
import { createSummary } from '../domain/summary-fixture'
import StatisticsPage from './StatisticsPage.vue'

vi.mock('vue-chartjs', () => ({
  Bar: { render: () => null },
  Doughnut: { render: () => null },
}))

enableAutoUnmount(afterEach)

const TODAY = '2026-10-22'
const request = vi.fn()
let summary = createSummary()

const progress = { active: 1, completed: 2, progressPercent: 66 }
const project = { projectId: 'j1', title: 'Грамматика', status: 'ACTIVE', progress }
const empty = { active: 0, completed: 0, progressPercent: null }
const goal = { goalId: 'g1', title: 'Английский', projects: 0, progress: empty }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T12:00:00Z`) })
  summary = createSummary({
    total: { completed: 4, points: 23 },
    deadlines: { onTime: 3, late: 1, withoutDeadline: 0 },
    reschedules: { count: 3, tasks: 2 },
    byDay: [
      { date: '2026-10-21', completed: 1, points: 3 },
      { date: TODAY, completed: 3, points: 20 },
    ],
  })
  request.mockReset()
  request.mockImplementation(async (_method: string, path: string) => {
    if (path === '/statistics/summary') return summary
    return { items: [path === '/statistics/projects' ? project : goal] }
  })
})
afterEach(() => vi.useRealTimers())

async function open(address = '/statistics') {
  const events = createEventBus<StatisticsEvents>()
  const statistics = createStatistics({ http: { request } as unknown as HttpClient, events })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/statistics', '/project/:id', '/goal/:id'].map((path) => ({
      path,
      name: path.split('/')[1],
      component: { render: () => null },
    })),
  })
  await router.push(address)
  const page = mount(
    { setup: () => () => h(AppUiProvider, () => h(StatisticsPage)) },
    {
      attachTo: document.body,
      global: { plugins: [router, (app: App) => provideStatistics(app, statistics)] },
    },
  )
  await flushPromises()
  const press = async (name: string) => {
    const all = page.findAll('button, [role="tab"]')
    const button = all.find((item) => item.text() === name)
    if (!button) throw new Error(`Нет кнопки «${name}»`)
    // Вкладки Reka UI срабатывают на mousedown, остальное — на click.
    await button.trigger(button.attributes('role') === 'tab' ? 'mousedown' : 'click')
    await flushPromises()
  }
  const text = () => page.text().replace(/\s/g, ' ')
  return { page, router, events, press, text }
}

const calls = (path: string) => request.mock.calls.filter((call) => call[1] === path)
const lastQuery = (path: string) => calls(path).at(-1)?.[2].query

it('по умолчанию показывает текущий месяц', async () => {
  const { text } = await open()
  expect(lastQuery('/statistics/summary')).toEqual({ from: '2026-10-01', to: '2026-10-31' })
  for (const part of ['Октябрь 2026', '4задачи выполнено', '+23', '75%', 'В среднем 1,5']) {
    expect(text().replace('4 задачи', '4задачи')).toContain(part)
  }
})

it('период живёт в адресе; свой начинается с того, что на экране, но не заходит в будущее', async () => {
  const { router, press } = await open()
  await press('Неделя')
  expect(router.currentRoute.value.query).toEqual({ period: 'week' })
  expect(lastQuery('/statistics/summary')).toEqual({ from: '2026-10-19', to: '2026-10-25' })
  await press('Свой период')
  expect(router.currentRoute.value.query).toEqual({ from: '2026-10-19', to: TODAY })
})

it('период длиннее года не запрашивает и объясняет почему', async () => {
  const { text } = await open('/statistics?from=2025-01-01&to=2026-10-22')
  expect(text()).toContain('Период не может быть длиннее года')
  expect(calls('/statistics/summary')).toHaveLength(0)
  expect(text()).toContain('Грамматика')
})

it('пустой месяц предлагает предыдущий', async () => {
  summary = createSummary()
  const { press, router } = await open()
  await press('Показать сентябрь 2026')
  expect(router.currentRoute.value.query).toEqual({ from: '2026-09-01', to: '2026-09-30' })
})

it('данные графика доступны без canvas и следуют за показателем', async () => {
  const { page, press } = await open()
  const row = () => page.findAll('tr').find((item) => item.text().startsWith('22 октября'))
  expect(row()?.text()).toMatch(/3\sзадачи/)
  await press('Баллы')
  expect(row()?.text()).toMatch(/\+20\sбаллов/)
})

it('фильтрует проекты по статусу, цель без задач — без процентов', async () => {
  const { press, text } = await open()
  expect(text()).toContain('66%')
  expect(text()).toContain('Нет задач')
  await press('Все')
  expect(lastQuery('/statistics/projects')).toMatchObject({ status: null, offset: 0 })
})

it('после изменения задач цифры перечитываются', async () => {
  const { events } = await open()
  events.publish('workChanged', null)
  await flushPromises()
  for (const path of ['summary', 'projects', 'goals']) {
    expect(calls(`/statistics/${path}`)).toHaveLength(2)
  }
})
