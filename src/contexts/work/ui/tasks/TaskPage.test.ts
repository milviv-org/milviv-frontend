// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { createEventBus } from '@/shared/kernel/event-bus'
import { AppUiProvider } from '@/shared/ui'

import type { WorkEvents } from '../../application/events'
import type { TaskRepository } from '../../application/ports'
import { createTask } from '../../domain/task-fixture'
import { createEditors } from '../editors'
import { provideWork, type Work } from '../work-injection'
import TaskList from './TaskList.vue'
import TaskPage from './TaskPage.vue'

enableAutoUnmount(afterEach)

const get = vi.fn<TaskRepository['get']>()
const complete = vi.fn<(task: unknown) => Promise<void>>()
const task = createTask({ id: 't1' })

beforeEach(() => vi.resetAllMocks())

const texts = (page: { findAll(selector: string): { text(): string }[] }) =>
  page.findAll('.panel').map((item) => item.text())

const panel = (name: string) => ({
  props: ['taskId', 'status'],
  template: `<p class="panel">${name} {{ taskId }} {{ status }}</p>`,
})

async function open(component: object, props: object) {
  const events = createEventBus<WorkEvents>()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/tasks', name: 'tasks', component: { template: '<p />' } },
      { path: '/tasks/:id', name: 'task', component: { template: '<p />' } },
    ],
  })
  const work = {
    tasks: { get },
    commands: { tasks: { complete } },
    parents: { projects: () => Promise.resolve([]), goals: () => Promise.resolve([]) },
    events,
    editors: createEditors(),
    panels: {
      afterCompletion: panel('Вопросы'),
      plansSection: panel('Планы'),
      reflectionSection: panel('Рефлексия'),
    },
  } as unknown as Work
  await router.push('/tasks/t1')
  const page = mount(
    {
      components: { AppUiProvider, Tested: component },
      setup: () => ({ props }),
      template: '<AppUiProvider><Tested v-bind="props" /></AppUiProvider>',
    },
    { global: { plugins: [router, (app) => provideWork(app, work)] } },
  )
  await flushPromises()
  return { events, page, router }
}

it('после выполнения страница обновляется сама, без нового запроса', async () => {
  get.mockResolvedValue(task)
  const { events, page } = await open(TaskPage, { id: 't1' })
  expect(texts(page)).toEqual(['Планы t1 ACTIVE', 'Рефлексия t1 ACTIVE'])

  const done = { ...task, status: 'COMPLETED', completedAt: '2027-01-01T10:00:00Z' } as const
  events.publish('taskCompleted', { task: { ...done, id: 't2' }, pointsAwarded: 8 })
  events.publish('taskCompleted', { task: done, pointsAwarded: 8 })
  await flushPromises()
  expect(texts(page)).toEqual(['Рефлексия t1 COMPLETED', 'Планы t1 COMPLETED'])
  expect(get).toHaveBeenCalledOnce()
})

it('после удаления задачи возвращает к списку', async () => {
  get.mockResolvedValue(task)
  const { events, router } = await open(TaskPage, { id: 't1' })
  events.publish('taskRemoved', { taskId: 't1' })
  await flushPromises()
  expect(router.currentRoute.value.name).toBe('tasks')
})

const openList = () =>
  open(TaskList, {
    tasks: [task, createTask({ id: 't2' })],
    parents: { findProject: () => null, findGoal: () => null },
    label: 'Задачи',
  })

it('вопросы появляются под последней выполненной задачей', async () => {
  const { page } = await openList()
  const checks = page.findAll('[role="checkbox"]')
  await checks[0]?.trigger('click')
  await flushPromises()
  expect(page.findAll('.panel').map((item) => item.text())).toEqual(['Вопросы t1'])

  await checks[1]?.trigger('click')
  await flushPromises()
  expect(page.findAll('.panel').map((item) => item.text())).toEqual(['Вопросы t2'])
})

it('если выполнить не удалось, вопросов нет', async () => {
  complete.mockRejectedValue(new Error('сеть'))
  const { page } = await openList()
  await page.find('[role="checkbox"]').trigger('click')
  await flushPromises()
  expect(page.find('.panel').exists()).toBe(false)
})
