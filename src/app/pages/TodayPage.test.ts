// @vitest-environment happy-dom
// Экран целиком, с обоими контекстами: подставные только сервер и роутер.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { h, type App } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

import { createPlanning, providePlanning, type PlanningEvents } from '@/contexts/planning'
import { createWork, provideWork, type WorkEvents } from '@/contexts/work'
import type { HttpClient } from '@/shared/http/http-client'
import { createEventBus } from '@/shared/kernel/event-bus'
import { AppUiProvider, toast } from '@/shared/ui'

import TodayPage from './TodayPage.vue'

enableAutoUnmount(afterEach)

const TODAY = '2026-10-22'
const task = (id: string, title: string, overrides = {}) => ({
  id,
  title,
  description: null,
  difficulty: 'EXPERT',
  points: 8,
  status: 'ACTIVE',
  overdue: false,
  startDate: null,
  deadline: TODAY,
  reminderAt: null,
  completedAt: null,
  projectId: null,
  goalId: null,
  version: 3,
  ...overrides,
})
const due = task('t1', 'Выучить времена')
const late = task('t2', 'Выписать глаголы', { deadline: '2026-10-20', overdue: true })
const done = task('t3', 'Пройти тест', {
  status: 'COMPLETED',
  completedAt: `${TODAY}T09:10:00Z`,
  points: 3,
})
const plan = {
  id: 'p1',
  taskId: 't1',
  title: 'Разговорный клуб',
  description: null,
  planDate: null,
  daysOfWeek: ['TUESDAY', 'THURSDAY'],
  timeFrom: '19:00:00',
  timeTo: '20:00:00',
  createdAt: '2026-10-11T12:00:00Z',
}
const project = { id: 'j1', title: 'Грамматика', deadline: '2026-10-21', status: 'ACTIVE' }

const freeDay = { plans: [], taskDeadlines: [], completedTasks: [], projectDeadlines: [] }
let day: Record<keyof typeof freeDay, object[]>
let active: object[]
let projects: object[]
const request = vi.fn()

/** Ответы сервера по адресу. Функция нужна там, где ответ меняется во время проверки. */
const answers: Record<string, (body: object) => unknown> = {
  'GET /calendar': () => ({ days: [{ date: TODAY, ...day }] }),
  'GET /tasks': () => ({ items: active }),
  'GET /tasks/t1': () => due,
  'GET /projects': () => ({ items: projects }),
  'PUT /tasks/t2': (body) => ({ ...late, ...body, overdue: false }),
  'POST /tasks/t2/complete': () => ({
    task: { ...late, status: 'COMPLETED', overdue: false, completedAt: `${TODAY}T12:00:00Z` },
    pointsAwarded: 8,
  }),
  'POST /tasks/t1/complete': () => ({
    task: { ...due, status: 'COMPLETED', completedAt: `${TODAY}T12:00:00Z` },
    pointsAwarded: 8,
  }),
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T12:00:00Z`) })
  toast.clear()
  active = [due, late]
  projects = []
  day = { ...freeDay, plans: [plan], completedTasks: [done] }
  request.mockReset()
  request.mockImplementation(async (method: string, path: string, options) => {
    return answers[`${method} ${path}`]?.(options?.body) ?? { items: [] }
  })
})
afterEach(() => vi.useRealTimers())

async function open() {
  const http = { request } as unknown as HttpClient
  const panel = { render: () => null }
  const panels = { afterCompletion: panel, plansSection: panel, reflectionSection: panel }
  const work = createWork({ http, events: createEventBus<WorkEvents>(), panels })
  const events = createEventBus<PlanningEvents>()
  const planning = createPlanning({ http, events, completeTask: vi.fn() })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['task', 'project'].map((name) => ({ path: `/${name}/:id`, name, component: panel })),
  })
  const page = mount(
    { setup: () => () => h(AppUiProvider, () => h(TodayPage)) },
    {
      attachTo: document.body,
      global: {
        plugins: [
          router,
          (app: App) => provideWork(app, work),
          (app: App) => providePlanning(app, planning),
        ],
      },
    },
  )
  await flushPromises()
  return { page, work, planning }
}
type Page = Awaited<ReturnType<typeof open>>['page']

const headings = (page: Page) => page.findAll('h2').map((item) => item.text())
const list = (page: Page, label: string) => page.find(`ul[aria-label="${label}"]`)
const press = async (page: Page, name: string) => {
  const button = page.findAll('button').find((item) => item.text() === name)
  if (!button) throw new Error(`Нет кнопки «${name}»`)
  await button.trigger('click')
  await flushPromises()
}

it('показывает день: планы со связанной задачей, сроки, просрочку и сделанное', async () => {
  const { page } = await open()
  expect(page.text()).toContain('чт, 22 октября')
  expect(headings(page)).toEqual([
    'Планы на сегодня',
    'Задачи на сегодня',
    'Просрочено',
    'Выполнено сегодня',
  ])
  const card = page.find('.mv-plan-card').text()
  for (const text of ['19:00–20:00', 'вт, чт', 'Выучить времена']) expect(card).toContain(text)
})

it('выполненная задача остаётся на месте, сумма баллов растёт', async () => {
  const { page } = await open()
  await list(page, 'Задачи на сегодня').find('[role="checkbox"]').trigger('click')
  await flushPromises()
  expect(list(page, 'Задачи на сегодня').find('[data-status="COMPLETED"]').exists()).toBe(true)
  expect(page.find('.mv-earned').text().replace(/\s/g, ' ')).toBe('+11 баллов')
})

it('у выполненной просроченной задачи подпись о сроке остаётся: карточка не меняет высоту', async () => {
  const { page } = await open()
  await list(page, 'Просроченные задачи').find('[role="checkbox"]').trigger('click')
  await flushPromises()
  const card = list(page, 'Просроченные задачи').find('[data-status="COMPLETED"]')
  expect(card.text().replace(/\s/g, ' ')).toContain('просрочено на 2 дня')
})

it('переносит просроченную задачу на сегодня, не меняя остального', async () => {
  const { page } = await open()
  await press(page, 'Перенести на сегодня')
  expect(request).toHaveBeenCalledWith('PUT', '/tasks/t2', {
    body: expect.objectContaining({ title: late.title, deadline: TODAY, points: null, version: 3 }),
  })
  expect(list(page, 'Задачи на сегодня').text()).toContain(late.title)
  expect(headings(page)).not.toContain('Просрочено')
})

it('объясняет, почему задачу проекта с прошедшим сроком не перенести', async () => {
  active = [{ ...late, projectId: 'j1' }]
  projects = [project]
  const { page } = await open()
  await press(page, 'Перенести на сегодня')
  expect(request).not.toHaveBeenCalledWith('PUT', expect.anything(), expect.anything())
  expect(toast.items.value.at(-1)?.text).toContain('Сначала перенесите срок проекта «Грамматика»')
})

it('пустой день предлагает задачу на сегодня', async () => {
  active = []
  day = freeDay
  const { page, work } = await open()
  expect(page.text()).toContain('На сегодня ничего не запланировано')
  await press(page, 'Создать задачу на сегодня')
  expect(work.editors.tasks.request.value?.draft.deadline).toBe(TODAY)
})

it('сбой не выдаёт за пустой день', async () => {
  request.mockRejectedValue(new Error('сеть'))
  const { page } = await open()
  expect(page.text()).not.toContain('ничего не запланировано')
  expect(page.findAll('[role="alert"]')).toHaveLength(2)
})

it('без названия связанной задачи план всё равно виден', async () => {
  request.mockImplementation(async (method: string, path: string) => {
    if (path === '/tasks/t1') throw new Error('нет')
    return answers[`${method} ${path}`]?.({}) ?? { items: [] }
  })
  const { page } = await open()
  expect(page.find('.mv-plan-card').text()).toContain('Разговорный клуб')
  expect(page.find('.mv-plan-card__link').exists()).toBe(false)
})
