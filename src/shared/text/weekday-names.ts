import type { Weekday } from '../kernel/weekday'

export const WEEKDAY_NAMES: Readonly<
  Record<Weekday, { readonly short: string; readonly full: string }>
> = {
  MONDAY: { short: 'Пн', full: 'понедельник' },
  TUESDAY: { short: 'Вт', full: 'вторник' },
  WEDNESDAY: { short: 'Ср', full: 'среда' },
  THURSDAY: { short: 'Чт', full: 'четверг' },
  FRIDAY: { short: 'Пт', full: 'пятница' },
  SATURDAY: { short: 'Сб', full: 'суббота' },
  SUNDAY: { short: 'Вс', full: 'воскресенье' },
}
