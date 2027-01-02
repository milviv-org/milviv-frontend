import { expect, it } from 'vitest'

import { emptyPlanDraft, parsePlanDraft, planDraftOf, withKind, withStart } from './plan-draft'
import { createPlan } from './plan-fixture'

const THURSDAY = '2026-10-22'
const draft = { ...emptyPlanDraft, title: 'Английский', date: THURSDAY }

const fieldsWithErrors = (input: typeof draft) => {
  try {
    parsePlanDraft(input)
    return []
  } catch (error) {
    return (error as { violations: { field: string }[] }).violations.map(({ field }) => field)
  }
}

it('оставляет только выбранный тип', () => {
  const both = { ...draft, days: ['MONDAY'] as const }
  expect(parsePlanDraft(both).schedule).toEqual({ kind: 'once', date: THURSDAY })
  expect(parsePlanDraft({ ...both, kind: 'weekly' }).schedule).toEqual({
    kind: 'weekly',
    days: ['MONDAY'],
  })
})

it('показывает все ошибки сразу', () => {
  const broken = { ...draft, title: ' ', timeFrom: '20:00', timeTo: '20:00' }
  expect(fieldsWithErrors({ ...broken, kind: 'weekly' }).sort()).toEqual([
    'days',
    'timeTo',
    'title',
  ])
  expect(fieldsWithErrors({ ...draft, date: null as never })).toEqual(['date'])
})

it('черновик из плана сохраняется без изменений', () => {
  const plan = createPlan({ schedule: { kind: 'weekly', days: ['TUESDAY', 'FRIDAY'] } })
  const { title, schedule, timeFrom, timeTo, taskId } = plan
  const expected = { title, description: '', schedule, timeFrom, timeTo, taskId }
  expect(parsePlanDraft(planDraftOf(plan))).toEqual(expected)
})

it('«Повторять» предлагает день недели выбранной даты, «Разово» возвращает дату', () => {
  const weekly = withKind(draft, 'weekly', '2026-10-20')
  expect(weekly.days).toEqual(['THURSDAY'])
  const changed = { ...weekly, days: ['MONDAY'] as const }
  const once = withKind(changed, 'once', '2026-10-20')
  expect(once.date).toBe(THURSDAY)
  expect(withKind(once, 'weekly', '2026-10-20').days).toEqual(['MONDAY'])
})

it('если даты не было, берёт ближайший из дней недели', () => {
  const weekly = { ...draft, kind: 'weekly', date: null, days: ['TUESDAY', 'SATURDAY'] } as const
  expect(withKind(weekly, 'once', THURSDAY).date).toBe('2026-10-24')
  expect(withKind({ ...weekly, days: ['THURSDAY'] }, 'once', THURSDAY).date).toBe(THURSDAY)
  expect(withKind({ ...weekly, days: [] }, 'once', THURSDAY).date).toBe(THURSDAY)
})

it('новое начало сдвигает конец, пока план помещается в сутки', () => {
  expect(withStart(draft, '08:30')).toMatchObject({ timeFrom: '08:30', timeTo: '09:30' })
  expect(withStart(draft, '23:00')).toMatchObject({ timeFrom: '23:00', timeTo: '20:00' })
})
