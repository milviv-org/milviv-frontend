// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'

import { createEventBus } from '@/shared/kernel/event-bus'

import type { WorkEvents } from '../../application/events'
import type { TaskRepository } from '../../application/ports'
import { createTask } from '../../domain/task-fixture'
import { useTaskList } from './use-task-list'
import { provideWork, type Work } from '../work-injection'

enableAutoUnmount(afterEach)

const list = vi.fn<TaskRepository['list']>()
const first = createTask({ id: '1', title: 'Читать' })
const second = createTask({ id: '2', title: 'Писать' })

beforeEach(() => {
  vi.resetAllMocks()
  list.mockResolvedValue({ items: [first, second], hasNext: false })
})

async function openList() {
  const events = createEventBus<WorkEvents>()
  const List = defineComponent(() => {
    const { data } = useTaskList(() => ({
      filter: { status: 'ACTIVE', projectId: null, goalId: null, text: null },
      page: 1,
    }))
    return () => data.value?.items.map(({ title, status }) => `${title} ${status}`).join(', ')
  })
  const work = { tasks: { list }, events } as unknown as Work
  const page = mount(List, { global: { plugins: [(app) => provideWork(app, work)] } })
  await flushPromises()
  return { events, page }
}

it('выполненная задача остаётся на месте, список не перезагружается', async () => {
  const { events, page } = await openList()
  events.publish('taskCompleted', { task: { ...first, status: 'COMPLETED' }, pointsAwarded: 8 })
  await flushPromises()

  expect(page.text()).toBe('Читать COMPLETED, Писать ACTIVE')
  expect(list).toHaveBeenCalledOnce()
})

it('после создания и удаления список загружается заново', async () => {
  const { events } = await openList()
  events.publish('taskCreated', { task: createTask({ id: '3' }) })
  await flushPromises()
  events.publish('taskRemoved', { taskId: '3' })
  await flushPromises()

  expect(list).toHaveBeenCalledTimes(3)
})

it('закрытый список на события не отвечает', async () => {
  const { events, page } = await openList()
  page.unmount()
  events.publish('taskRemoved', { taskId: '1' })
  await flushPromises()

  expect(list).toHaveBeenCalledOnce()
})
