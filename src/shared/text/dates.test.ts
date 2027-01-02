import { expect, it } from 'vitest'

import { formatDate, formatDeadline, formatMoment } from './dates'

const TODAY = '2026-10-22'

it.each([
  ['2026-10-22', 'сегодня'],
  ['2026-10-23', 'завтра'],
  ['2026-10-31', 'до 31 окт'],
  ['2027-01-15', 'до 15 янв 2027'],
  ['2026-10-21', 'просрочено на 1 день'],
  ['2026-10-20', 'просрочено на 2 дня'],
])('срок %s — «%s»', (deadline, text) => {
  expect(formatDeadline(deadline, TODAY)).toBe(text)
})

it('год пишет, только если он другой', () => {
  expect(formatDate('2026-10-22', TODAY)).toBe('чт, 22 октября')
  expect(formatDate('2027-10-22', TODAY)).toBe('пт, 22 октября 2027')
})

it('время показывает только для сегодняшнего момента', () => {
  const now = new Date(2026, 9, 22, 15)
  expect(formatMoment(new Date(2026, 9, 22, 9, 10).toISOString(), now)).toBe('сегодня, 09:10')
  expect(formatMoment(new Date(2026, 9, 19, 9, 10).toISOString(), now)).toBe('пн, 19 октября')
})
