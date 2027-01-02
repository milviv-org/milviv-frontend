import { expect, it } from 'vitest'

import { daysOf } from '@/shared/kernel/period'

import { fullWeeks, neighbour, periodOf, startDay } from './period'

it('неделя идёт с понедельника по воскресенье', () => {
  const week = { from: '2026-12-28', to: '2027-01-03' }
  expect(periodOf('week', '2026-12-28')).toEqual(week)
  expect(periodOf('week', '2027-01-03')).toEqual(week)
  expect(daysOf(week)).toHaveLength(7)
})

it('месяц знает свою длину', () => {
  expect(periodOf('month', '2028-02-10')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
  expect(periodOf('month', '2026-12-31')).toEqual({ from: '2026-12-01', to: '2026-12-31' })
})

it('сетка месяца дополняется до целых недель', () => {
  const october = periodOf('month', '2026-10-22')
  expect(fullWeeks(october)).toEqual({ from: '2026-09-28', to: '2026-11-01' })
})

it('переходит к соседнему периоду через границу года', () => {
  expect(neighbour('month', '2027-01-31', -1).from).toBe('2026-12-01')
  expect(neighbour('month', '2027-01-31', 1).from).toBe('2027-02-01')
  expect(neighbour('week', '2027-01-03', 1).from).toBe('2027-01-04')
})

it('начинает просмотр с сегодняшнего дня, если он в периоде', () => {
  const october = periodOf('month', '2026-10-01')
  expect(startDay(october, '2026-10-22')).toBe('2026-10-22')
  expect(startDay(october, '2026-11-02')).toBe('2026-10-01')
})
