import { expect, it } from 'vitest'

import { toInstant, toLocalTime } from './local-time'

it('показывает время пользователя и возвращает тот же момент', () => {
  const local = { date: '2026-03-05', time: '09:07' }
  expect(toLocalTime(new Date(2026, 2, 5, 9, 7))).toEqual(local)
  expect(toLocalTime(toInstant(local))).toEqual(local)
})
