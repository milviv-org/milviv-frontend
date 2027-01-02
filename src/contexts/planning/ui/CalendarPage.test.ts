// @vitest-environment happy-dom
// Календарь целиком: подставные только сервер, роутер и ширина экрана.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { h, type App, type Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

import type { HttpClient } from '@/shared/http/http-client'
import { createEventBus } from '@/shared/kernel/event-bus'
import { AppUiProvider, toast } from '@/shared/ui'

import { createPlanning, providePlanning, type PlanningEvents } from '..'
import CalendarPage from './CalendarPage.vue'
import PlanEditor from './PlanEditor.vue'
import TaskPlans from './TaskPlans.vue'

enableAutoUnmount(afterEach)

const TODAY = '2026-10-22'
const plan = {
  id: 'p1',
  taskId: 't1',
  title: 'Английский',
  description: null,
  planDate: TODAY,
  daysOfWeek: null,
  timeFrom: '19:00:00',
  timeTo: '20:00:00',
  createdAt: '2026-10-11T12:00:00Z',
}
const task = { id: 't1', title: 'Читать', difficulty: 'ADEPT', points: 5, deadline: TODAY }

let width = 1440
const request = vi.fn()
const completeTask = vi.fn<(id: string) => Promise<void>>()

beforeEach(() => {
  vi.resetAllMocks()
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T12:00:00Z`) })
  toast.clear()
  width = 1440
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
    const min = Number(/>= (\d+)px/.exec(query)?.[1] ?? 0)
    const list = {
      matches: width >= min,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }
    return list as unknown as MediaQueryList
  })
  request.mockImplementation(async (method: string, path: string) => {
    if (path === '/calendar') {
      const day = { date: TODAY, plans: [plan], taskDeadlines: [task] }
      return { days: [{ ...day, completedTasks: [], projectDeadlines: [] }] }
    }
    if (path === '/plans') return { items: [plan] }
    return method === 'GET' ? { items: [task] } : undefined
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

async function open(address: string, screen: Component = CalendarPage, props = {}) {
  const events = createEventBus<PlanningEvents>()
  const http = { request } as unknown as HttpClient
  const planning = createPlanning({ http, events, completeTask })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['calendar', 'task', 'project'].map((name) => ({
      path: name === 'calendar' ? '/calendar' : `/${name}/:id`,
      name,
      component: { render: () => null },
    })),
  })
  await router.push(address)
  const Root = () => h(AppUiProvider, () => [h(screen, props), h(PlanEditor)])
  mount(
    { setup: () => Root },
    {
      attachTo: document.body,
      global: { plugins: [router, (app: App) => providePlanning(app, planning)] },
    },
  )
  await flushPromises()
  return { events, router }
}

const button = (name: string | RegExp) => {
  const found = [...document.querySelectorAll<HTMLElement>('button')].find((item) => {
    const text = (item.getAttribute('aria-label') ?? item.textContent).trim()
    return typeof name === 'string' ? text === name : name.test(text)
  })
  if (!found) throw new Error(`Нет кнопки ${String(name)}`)
  return found
}
const press = async (name: string | RegExp) => {
  button(name).click()
  await flushPromises()
}
const calls = (method: string, path: string) =>
  request.mock.calls.filter((call) => call[0] === method && call[1] === path)
const lastPeriod = () => calls('GET', '/calendar').at(-1)?.[2].query

it('листает месяцы, «Сегодня» возвращает к текущему', async () => {
  const { router } = await open('/calendar')
  expect(lastPeriod()).toEqual({ from: '2026-10-01', to: '2026-10-31' })
  await press('Следующий месяц')
  expect(lastPeriod()).toEqual({ from: '2026-11-01', to: '2026-11-30' })
  expect(router.currentRoute.value.query).toEqual({ date: '2026-11-01' })
  await press('Сегодня')
  expect(router.currentRoute.value.query).toEqual({})
})

it.each(['2026-13-01', '2026-02-30', 'завтра'])('дату «%s» в адресе не принимает', async (date) => {
  await open(`/calendar?date=${date}`)
  expect(lastPeriod()).toEqual({ from: '2026-10-01', to: '2026-10-31' })
})

it('панель дня выполняет задачу и перечитывает календарь по событию', async () => {
  const { events } = await open('/calendar')
  await press(/^Сегодня, 22 октября/)
  expect(document.querySelector('aside')?.textContent).toContain('Английский')

  completeTask.mockImplementation(async () => events.publish('workChanged', null))
  document.querySelector<HTMLElement>('[role="checkbox"]')?.click()
  await flushPromises()
  expect(completeTask).toHaveBeenCalledExactlyOnceWith('t1')
  expect(calls('GET', '/calendar')).toHaveLength(2)
})

it('на телефоне неделя показывает один день', async () => {
  width = 375
  await open('/calendar?view=week')
  expect(lastPeriod()).toEqual({ from: '2026-10-19', to: '2026-10-25' })
  expect(document.querySelectorAll('.mv-timeline')).toHaveLength(1)
  expect(document.querySelectorAll('.mv-block')).toHaveLength(1)
  await press(/^Пятница, 23 октября/)
  expect(document.querySelectorAll('.mv-block')).toHaveLength(0)
})

it('план удаляется из формы после вопроса', async () => {
  await open('/calendar?view=week')
  await press(/^Английский, 19:00/)
  await press('Удалить план')
  expect(document.body.textContent).toContain('Удалить план «Английский» на 22 октября?')
  const confirm = document.querySelector<HTMLElement>('[role="alertdialog"] .mv-btn--danger')
  confirm?.click()
  await flushPromises()
  expect(calls('DELETE', '/plans/p1')).toHaveLength(1)
  expect(calls('GET', '/calendar')).toHaveLength(2)
})

it('«Разово» у повторяющегося плана предлагает ближайший день и говорит об этом', async () => {
  await open('/calendar?view=week')
  await press('Запланировать')
  const choose = async (name: string) => {
    const radio = [...document.querySelectorAll<HTMLElement>('form [role="radio"]')]
    radio.find((item) => item.textContent.trim() === name)?.click()
    await flushPromises()
  }
  await press('Очистить: Дата')
  await choose('Повторять')
  await press('пятница')
  await choose('Разово')
  expect(document.body.textContent).toContain('23 октября')
  expect(document.body.textContent).toContain('Ближайший из выбранных дней недели')
})

const section = (status: string) =>
  open('/calendar', TaskPlans, { taskId: 't1', taskTitle: 'Читать', status })

it('из активной задачи форма открывается уже связанной с ней', async () => {
  await section('ACTIVE')
  await press('Запланировать')
  const form = document.querySelector('form')
  if (!form) throw new Error('Нет формы')
  form.dispatchEvent(new Event('submit', { cancelable: true }))
  await flushPromises()
  expect(calls('POST', '/plans')[0]?.[2].body).toMatchObject({
    title: 'Читать',
    taskId: 't1',
    planDate: TODAY,
  })
  expect(calls('GET', '/plans')).toHaveLength(2)
})

it('у закрытой задачи планы можно только удалить', async () => {
  await section('COMPLETED')
  expect(document.body.textContent).toContain('Английский')
  expect(document.body.textContent).not.toContain('Запланировать')
  expect(() => button(/^Изменить план/)).toThrow()
  expect(button('Удалить план: Английский')).toBeDefined()
})

it('у закрытой задачи без планов раздела нет', async () => {
  request.mockResolvedValue({ items: [] })
  await section('CANCELLED')
  expect(document.querySelector('section')).toBeNull()
})
