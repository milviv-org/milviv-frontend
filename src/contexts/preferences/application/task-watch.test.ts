import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import type { WatchedTask } from '../domain/watched-task'
import { createTaskWatch } from './task-watch'

const START = new Date('2026-10-20T12:00:00Z')
const MINUTE = 60_000

let server: { tasks: WatchedTask[]; isOnline: boolean }
let remindersOn: boolean
let controller: AbortController
const alerts = { remind: vi.fn(), overdue: vi.fn() }
const readTasks = vi.fn()

const task = (overrides: Partial<WatchedTask>): WatchedTask => ({
  id: 't1',
  title: 'Врач',
  deadline: null,
  reminderAt: null,
  ...overrides,
})
const at = (minutes: number) => new Date(START.getTime() + minutes * MINUTE).toISOString()

beforeEach(() => {
  vi.useFakeTimers({ now: START })
  vi.resetAllMocks()
  server = { tasks: [], isOnline: true }
  remindersOn = true
  controller = new AbortController()
  readTasks.mockImplementation(async () => {
    if (!server.isOnline) throw new Error('offline')
    return server.tasks
  })
})
afterEach(() => {
  controller.abort()
  vi.useRealTimers()
})

function start() {
  const watch = createTaskWatch({ readTasks, areRemindersOn: () => remindersOn, alerts })
  watch.start(controller.signal)
  return watch
}
const pass = (minutes: number) => vi.advanceTimersByTimeAsync(minutes * MINUTE)

it('напоминает один раз, когда время пришло', async () => {
  server.tasks = [task({ reminderAt: at(3) })]
  start()
  await pass(2)
  expect(alerts.remind).not.toHaveBeenCalled()
  await pass(20)
  expect(alerts.remind).toHaveBeenCalledOnce()
  expect(alerts.remind).toHaveBeenCalledWith(server.tasks[0])
})

it('о прошедшем до открытия приложения не напоминает', async () => {
  server.tasks = [task({ reminderAt: at(-1) })]
  start()
  await pass(10)
  expect(alerts.remind).not.toHaveBeenCalled()
})

it('о задаче, выполненной на другом устройстве, не напоминает', async () => {
  server.tasks = [task({ reminderAt: at(3) })]
  start()
  await pass(1)
  server.tasks = []
  await pass(10)
  expect(alerts.remind).not.toHaveBeenCalled()
})

it('перенесённое напоминание срабатывает снова', async () => {
  server.tasks = [task({ reminderAt: at(1) })]
  const watch = start()
  await pass(2)
  server.tasks = [task({ reminderAt: at(4) })]
  watch.refresh()
  await pass(3)
  expect(alerts.remind).toHaveBeenCalledTimes(2)
})

it('новую задачу замечает сразу после изменения', async () => {
  const watch = start()
  await pass(1)
  server.tasks = [task({ reminderAt: at(2) })]
  watch.refresh()
  await pass(1.5)
  expect(alerts.remind).toHaveBeenCalledOnce()
})

it('без связи повторяет раз в минуту и напоминает, когда связь вернулась', async () => {
  server.tasks = [task({ reminderAt: at(2) })]
  start()
  await pass(1)
  server.isOnline = false
  readTasks.mockClear()
  await pass(4)
  expect(readTasks.mock.calls.length).toBeLessThanOrEqual(4)
  expect(alerts.remind).not.toHaveBeenCalled()

  server.isOnline = true
  await pass(1.5)
  expect(alerts.remind).toHaveBeenCalledOnce()
})

it('с выключенными напоминаниями ничего не читает, а после включения о прошедшем молчит', async () => {
  remindersOn = false
  server.tasks = [task({ reminderAt: at(1) }), task({ id: 't2', reminderAt: at(6) })]
  start()
  await pass(3)
  expect(readTasks).not.toHaveBeenCalled()

  remindersOn = true
  await pass(5)
  expect(alerts.remind).toHaveBeenCalledOnce()
  expect(alerts.remind).toHaveBeenCalledWith(server.tasks[1])
})

it('о просрочке сообщает, когда начался новый день по UTC, даже без напоминаний', async () => {
  remindersOn = false
  const missed = task({ deadline: '2026-10-20' })
  server.tasks = [
    missed,
    task({ id: 't2', deadline: '2026-10-19' }),
    task({ id: 't3', deadline: '2026-10-21' }),
  ]
  start()
  await pass(12 * 60 + 1)
  expect(alerts.overdue).toHaveBeenCalledOnce()
  expect(alerts.overdue).toHaveBeenCalledWith([missed])
})

it('после выхода молчит, даже если ответ уже в пути', async () => {
  server.tasks = [task({ reminderAt: at(1) })]
  start()
  await pass(0.5)
  const answer = vi.fn<(value: WatchedTask[]) => void>()
  const promise = new Promise<WatchedTask[]>((resolve) => answer.mockImplementation(resolve))
  readTasks.mockReturnValue(promise)
  await pass(1)
  controller.abort()
  answer(server.tasks)
  await pass(10)
  expect(alerts.remind).not.toHaveBeenCalled()
})
