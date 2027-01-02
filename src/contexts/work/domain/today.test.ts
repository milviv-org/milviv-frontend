import { expect, it } from 'vitest'

import { createTask } from './task-fixture'
import {
  createToday,
  isFreeToday,
  placeTask,
  pointsToday,
  replaceTask,
  withoutTask,
  type TodayWork,
} from './today'

const TODAY = '2026-10-22'
const due = createTask({ id: 'due', deadline: TODAY, points: 8 })
const late = createTask({ id: 'late', deadline: '2026-10-20', overdue: true })
const completedAt = `${TODAY}T09:10:00Z`
const done = createTask({ id: 'done', status: 'COMPLETED', completedAt, points: 10 })

const create = (active = [due, late], completed = [done]) =>
  createToday({ active, completed, projects: [] }, TODAY)
const ids = (work: TodayWork) =>
  [work.due, work.overdue, work.completed].map((tasks) => tasks.map(({ id }) => id).join())

it('делит активные задачи на сегодняшние и просроченные, остальные не берёт', () => {
  const later = createTask({ id: 'later', deadline: '2026-10-23' })
  const noDeadline = createTask({ id: 'none' })
  expect(ids(create([later, due, noDeadline, late]))).toEqual(['due', 'late', 'done'])
})

it('сначала давняя просрочка, выполненные — по времени', () => {
  const older = createTask({ id: 'older', deadline: '2026-09-01' })
  const early = { ...done, id: 'early', completedAt: `${TODAY}T07:00:00Z` }
  expect(ids(create([late, older], [done, early]))).toEqual(['', 'older,late', 'early,done'])
})

it('перенесённая на сегодня задача переходит к сегодняшним', () => {
  expect(ids(placeTask(create(), { ...late, deadline: TODAY }, TODAY))).toEqual([
    'due,late',
    '',
    'done',
  ])
})

it('задача с новым сроком или отменённая исчезает', () => {
  const work = create()
  expect(ids(placeTask(work, { ...due, deadline: '2026-10-23' }, TODAY))[0]).toBe('')
  expect(ids(placeTask(work, { ...late, status: 'CANCELLED' }, TODAY))[1]).toBe('')
  expect(ids(withoutTask(work, 'done'))[2]).toBe('')
})

it('после правки названия задача не меняет место', () => {
  const second = createTask({ id: 'second', deadline: TODAY })
  const work = placeTask(create([due, second]), { ...due, title: 'Новое' }, TODAY)
  expect(ids(work)[0]).toBe('due,second')
  expect(work.due[0]?.title).toBe('Новое')
})

it('выполненная остаётся в своей группе, а баллы уже посчитаны', () => {
  const work = replaceTask(create(), { ...due, status: 'COMPLETED', completedAt })
  expect(ids(work)).toEqual(['due', 'late', 'done'])
  expect(pointsToday(work)).toBe(18)
})

it('свободен только день без задач и проектов', () => {
  expect(isFreeToday(create([], []))).toBe(true)
  expect(isFreeToday(create([], [done]))).toBe(false)
})
