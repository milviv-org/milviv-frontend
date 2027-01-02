import { beforeEach, expect, it, vi } from 'vitest'

import type { HttpClient } from '@/shared/http/http-client'

import { createHttpCalendarReader } from './http-calendar-reader'
import { createHttpPlanRepository } from './http-plan-repository'

const request = vi.fn()
const http = { request } as unknown as HttpClient
beforeEach(() => vi.resetAllMocks())

const weekly = {
  id: 'p1',
  taskId: null,
  title: 'Бег',
  description: null,
  planDate: null,
  daysOfWeek: ['MONDAY'],
  timeFrom: '08:00:00',
  timeTo: '08:30:00',
  createdAt: '2026-10-11T12:00:00Z',
  updatedAt: '2026-10-11T12:00:00Z',
}
const fields = { title: 'Бег', description: '', taskId: null, timeFrom: '08:00', timeTo: '08:30' }

it('отправляет ровно одно из «дата» и «дни недели»', async () => {
  const plans = createHttpPlanRepository(http)
  await plans.create({ ...fields, schedule: { kind: 'once', date: '2026-10-22' } })
  expect(request).toHaveBeenCalledWith('POST', '/plans', {
    body: { ...fields, description: null, planDate: '2026-10-22', daysOfWeek: null },
  })
  await plans.update('p1', { ...fields, schedule: { kind: 'weekly', days: ['MONDAY'] } })
  expect(request).toHaveBeenLastCalledWith('PUT', '/plans/p1', {
    body: { ...fields, description: null, planDate: null, daysOfWeek: ['MONDAY'] },
  })
})

it('читает планы одной задачи и убирает секунды', async () => {
  request.mockResolvedValue({ items: [weekly] })
  const [plan] = await createHttpPlanRepository(http).ofTask('t1')
  expect(request.mock.calls[0]?.[2]).toMatchObject({ query: { taskId: 't1', offset: 0 } })
  expect(plan).toMatchObject({
    schedule: { kind: 'weekly', days: ['MONDAY'] },
    timeFrom: '08:00',
    createdOn: '2026-10-11',
  })
})

it('из задач календаря берёт только нужное', async () => {
  const task = { id: 't1', title: 'Читать', difficulty: 'ADEPT', points: 5 }
  const day = {
    date: '2026-10-22',
    plans: [weekly],
    taskDeadlines: [{ ...task, description: 'личное', version: 3 }],
    completedTasks: [],
    projectDeadlines: [{ id: 'j1', title: 'Грамматика', version: 1 }],
  }
  request.mockResolvedValue({ days: [day] })
  const period = { from: '2026-10-22', to: '2026-10-22' }
  const [read] = await createHttpCalendarReader(http).days(period)
  expect(read?.taskDeadlines).toEqual([task])
  expect(read?.projectDeadlines).toEqual([{ id: 'j1', title: 'Грамматика' }])
})
