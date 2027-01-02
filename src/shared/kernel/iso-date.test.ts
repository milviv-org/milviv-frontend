import { expect, it } from 'vitest'

import { daysBetween, todayUtc } from './iso-date'

it('берёт дату по UTC, а не по часовому поясу пользователя', () => {
  expect(todayUtc(new Date('2026-10-22T23:30:00-05:00'))).toBe('2026-10-23')
})

it.each([
  ['2026-10-22', '2026-10-22', 0],
  ['2026-10-22', '2026-11-01', 10],
  ['2026-10-22', '2026-10-20', -2],
])('от %s до %s — %i дн.', (from, to, days) => {
  expect(daysBetween(from, to)).toBe(days)
})
