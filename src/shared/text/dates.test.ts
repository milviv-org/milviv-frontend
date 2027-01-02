import { expect, it } from 'vitest'

import {
  formatDate,
  formatDayHeading,
  formatDeadline,
  formatMoment,
  formatMonth,
  formatPeriod,
} from './dates'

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

it.each([
  ['2026-10-22', 'Сегодня, 22 октября'],
  ['2026-10-21', 'Вчера, 21 октября'],
  ['2026-10-20', 'Вторник, 20 октября'],
  ['2025-12-31', 'Среда, 31 декабря 2025'],
])('день %s в ленте — «%s»', (date, text) => {
  expect(formatDayHeading(date, TODAY)).toBe(text)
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

it('период коротко, а год — только когда он не текущий', () => {
  const plain = (text: string) => text.replace(/\s/g, ' ')
  const today = '2026-10-22'
  expect(plain(formatPeriod({ from: '2026-10-19', to: '2026-10-25' }, today))).toBe('19–25 октября')
  expect(plain(formatPeriod({ from: today, to: today }, today))).toBe('22 октября')
  expect(plain(formatPeriod({ from: '2025-12-28', to: '2026-01-03' }, today))).toBe(
    '28 декабря 2025 – 3 января 2026',
  )
  expect(plain(formatMonth('2026-10-01'))).toBe('Октябрь 2026')
})
