import type { Weekday } from '@/shared/kernel/weekday'
import { countOf } from '@/shared/text/number'

const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })

/** «2,4» */
export const formatDecimal = (value: number) => decimal.format(value)

/** Слово к крупному числу, которое стоит отдельно. */
export const wordOf = (count: number, forms: readonly [string, string, string]) =>
  countOf(count, forms).replace(/^[\d\s]+/, '')

export const tasksText = (count: number) => countOf(count, ['задача', 'задачи', 'задач'])

/** «+46 баллов», без начислений — «0 баллов» */
export const pointsText = (points: number) =>
  (points ? '+' : '') + countOf(points, ['балл', 'балла', 'баллов'])

/** «в среду» */
export const ON_WEEKDAY: Readonly<Record<Weekday, string>> = {
  MONDAY: 'в понедельник',
  TUESDAY: 'во вторник',
  WEDNESDAY: 'в среду',
  THURSDAY: 'в четверг',
  FRIDAY: 'в пятницу',
  SATURDAY: 'в субботу',
  SUNDAY: 'в воскресенье',
}
