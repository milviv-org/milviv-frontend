import type { IsoDate } from '@/shared/kernel/iso-date'

/** Неделя начинается с понедельника. */
export const WEEKDAYS = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const

export type Weekday = (typeof WEEKDAYS)[number]

/** Понедельник — 0, воскресенье — 6. */
export function weekdayIndex(date: IsoDate): number {
  return (new Date(date).getUTCDay() + 6) % 7
}

export const weekdayOf = (date: IsoDate): Weekday => WEEKDAYS[weekdayIndex(date)] ?? 'MONDAY'
