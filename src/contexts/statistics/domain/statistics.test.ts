import { expect, it } from 'vitest'

import { daysOf } from '@/shared/kernel/period'

import { columnsOf } from './chart-columns'
import { findPeriodProblem } from './period-problem'
import { averagePerDay, busiestWeekday, percentOf } from './summary'
import { createSummary } from './summary-fixture'

const days = (from: string, to: string) =>
  daysOf({ from, to }).map((date) => ({ date, completed: 1, points: 2 }))

it('год помещается целиком, даже високосный, а день сверх — уже нет', () => {
  expect(findPeriodProblem({ from: '2028-01-01', to: '2028-12-31' })).toBeUndefined()
  expect(findPeriodProblem({ from: '2026-01-01', to: '2027-01-02' })).toContain('длиннее года')
})

it('среднее не считает дни, которые ещё не наступили', () => {
  const summary = createSummary({
    total: { completed: 6, points: 12 },
    byDay: days('2026-10-19', '2026-10-25'),
  })
  expect(averagePerDay(summary, '2026-10-22')).toBe(1.5)
  expect(averagePerDay(summary, '2026-10-01')).toBe(0)
})

it('называет самый частый день недели, только если он один', () => {
  const { byWeekday } = createSummary()
  const two = { completed: 2, points: 4 }
  expect(busiestWeekday(byWeekday)).toBeNull()
  expect(busiestWeekday({ ...byWeekday, FRIDAY: two })).toBe('FRIDAY')
  expect(busiestWeekday({ ...byWeekday, FRIDAY: two, MONDAY: two })).toBeNull()
})

it('доля пустого целого — ноль', () => {
  expect(percentOf(1, 3)).toBe(33)
  expect(percentOf(0, 0)).toBe(0)
})

it('месяц показывает по дням, длинный период — по неделям без потерь', () => {
  expect(columnsOf(days('2026-10-01', '2026-10-31'))).toHaveLength(31)

  const weeks = columnsOf(days('2026-09-02', '2026-12-31'))
  expect(weeks[0]).toEqual({ from: '2026-09-02', to: '2026-09-06', completed: 5, points: 10 })
  expect(weeks[1]).toMatchObject({ from: '2026-09-07', to: '2026-09-13' })
  expect(weeks.at(-1)?.to).toBe('2026-12-31')
  expect(weeks.reduce((sum, { completed }) => sum + completed, 0)).toBe(121)
})
