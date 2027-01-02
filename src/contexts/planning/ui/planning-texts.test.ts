import { expect, it } from 'vitest'

import { emptyDay } from '../domain/calendar'
import { createPlan } from '../domain/plan-fixture'
import { dayLabel, overdueText, periodTitle } from './calendar-text'
import { durationText, removalText, repeatHint, scheduleText } from './plan-text'

const TODAY = '2026-10-22'
const weekly = createPlan({ schedule: { kind: 'weekly', days: ['TUESDAY', 'THURSDAY'] } })
// Intl ставит вокруг тире и перед единицами особые пробелы.
const plain = (text: string) => text.replaceAll(/\s/g, ' ')

it('называет период', () => {
  const week = (from: string, to: string) => plain(periodTitle('week', { from, to }))
  expect(periodTitle('month', { from: '2026-10-01', to: '2026-10-31' })).toBe('Октябрь 2026')
  expect(week('2026-10-19', '2026-10-25')).toBe('19–25 октября 2026')
  expect(week('2026-09-28', '2026-10-04')).toBe('28 сентября – 4 октября 2026')
  expect(week('2026-12-28', '2027-01-03')).toBe('28 декабря 2026 – 3 января 2027')
})

it('описывает день словами', () => {
  const task = { id: 't', title: 'Читать', difficulty: 'ADEPT', points: 5 } as const
  const day = { ...emptyDay('2026-10-20'), plans: [weekly], taskDeadlines: [task, task] }
  expect(plain(dayLabel(day, TODAY))).toBe(
    'Вторник, 20 октября: 1 план · 2 срока, есть просроченное',
  )
  expect(dayLabel(emptyDay(TODAY), TODAY)).toBe('Сегодня, 22 октября')
  expect(plain(overdueText('2026-10-20', TODAY) ?? '')).toBe('просрочено на 2 дня')
  expect(overdueText(TODAY, TODAY)).toBeUndefined()
})

it('описывает план', () => {
  expect(scheduleText(weekly, TODAY)).toBe('вт, чт')
  expect(scheduleText(createPlan(), TODAY)).toBe('сегодня, чт, 22 октября')
  expect(durationText({ timeFrom: '10:00', timeTo: '11:30' })).toBe('1 ч 30 мин')
  expect(durationText({ timeFrom: '10:00', timeTo: '10:00' })).toBeUndefined()
})

it('подсказывает, с какого дня план повторяется', () => {
  const days = ['TUESDAY', 'THURSDAY'] as const
  expect(repeatHint({ days, createdOn: null }, TODAY)).toBe(
    'Действует с сегодняшнего дня. Каждую неделю: вт, чт.',
  )
  expect(repeatHint({ days: [], createdOn: '2026-10-11' }, TODAY)).toBe('Действует с 11 октября.')
})

it('перед удалением называет дату или предупреждает обо всех днях', () => {
  expect(removalText(createPlan(), TODAY).title).toBe('Удалить план «Английский» на 22 октября?')
  expect(removalText(weekly, TODAY).text).toContain('во все дни')
})
