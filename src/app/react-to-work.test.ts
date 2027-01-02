import { beforeEach, expect, it, vi } from 'vitest'

import type { WorkEvents } from '@/contexts/work'
import { createEventBus } from '@/shared/kernel/event-bus'

import { reactToWork } from './react-to-work'

const balance = { refresh: vi.fn() }
const preferences = { sounds: { play: vi.fn() }, tasksChanged: vi.fn() }
const planning = { publish: vi.fn() }
const statistics = { publish: vi.fn() }

function start() {
  const work = createEventBus<WorkEvents>()
  reactToWork({ events: { work, planning, statistics }, balance, preferences })
  return work
}

beforeEach(() => vi.resetAllMocks())

it('отменённая задача звучит один раз, правка — ни разу', () => {
  const work = start()
  const task = { status: 'CANCELLED' } as WorkEvents['taskUpdated']['task']
  work.publish('taskUpdated', { task })
  expect(preferences.sounds.play).not.toHaveBeenCalled()
  expect(preferences.tasksChanged).toHaveBeenCalledOnce()

  work.publish('taskCancelled', { taskId: 't1' })
  expect(preferences.sounds.play).toHaveBeenCalledOnce()
  expect(preferences.sounds.play).toHaveBeenCalledWith('TASK_CANCELLED')
})

it('удаление цели меняет статистику, но не календарь', () => {
  start().publish('goalRemoved', { goalId: 'g1' })
  expect(statistics.publish).toHaveBeenCalledOnce()
  expect(planning.publish).not.toHaveBeenCalled()
})
