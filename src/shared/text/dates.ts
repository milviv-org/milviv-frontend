import { daysBetween, todayUtc, type IsoDate } from '../kernel/iso-date'
import type { Period } from '../kernel/period'
import { toLocalTime } from '../kernel/local-time'
import { countOf } from './number'

// IsoDate — полночь UTC, поэтому и форматируем в UTC: иначе к западу от Гринвича дата съедет на день.
const formatter = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('ru-RU', { ...options, timeZone: 'UTC' })

const long = formatter({ weekday: 'short', day: 'numeric', month: 'long' })
const weekday = formatter({ weekday: 'long' })
const dayMonth = formatter({ day: 'numeric', month: 'long' })
const short = formatter({ day: 'numeric', month: 'short' })
const dayMonthYear = formatter({ day: 'numeric', month: 'long', year: 'numeric' })
const month = formatter({ month: 'long', year: 'numeric' })

/** «чт, 22 октября», для другого года — «пт, 22 октября 2027» */
export function formatDate(date: IsoDate, today = todayUtc()): string {
  return long.format(Date.parse(date)) + otherYear(date, today)
}

/** «22 октября» */
export function formatDayMonth(date: IsoDate, today = todayUtc()): string {
  return dayMonth.format(Date.parse(date)) + otherYear(date, today)
}

/** «22 окт» — для тесных мест */
export const formatShort = (date: IsoDate): string =>
  short.format(Date.parse(date)).replace('.', '')

/** «Октябрь 2026» */
export function formatMonth(date: IsoDate): string {
  const name = month.format(Date.parse(date)).replace(/\sг\./, '')
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/** «19–25 октября», если год не текущий — «28 декабря 2026 – 3 января 2027» */
export function formatPeriod({ from, to }: Period, today = todayUtc()): string {
  const isThisYear = [from, to].every((date) => otherYear(date, today) === '')
  return (isThisYear ? dayMonth : dayMonthYear)
    .formatRange(Date.parse(from), Date.parse(to))
    .replaceAll(/\sг\./g, '')
}

/** Заголовок дня в ленте: «Сегодня, 22 октября», «Вчера, 21 октября», «Вторник, 20 октября» */
export function formatDayHeading(date: IsoDate, today: IsoDate): string {
  const name = ['сегодня', 'вчера'][daysBetween(date, today)] ?? weekday.format(Date.parse(date))
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}, ${formatDayMonth(date, today)}`
}

/** «сегодня», «завтра», «до 31 окт», «просрочено на 2 дня» */
export function formatDeadline(deadline: IsoDate, today = todayUtc()): string {
  const days = daysBetween(today, deadline)
  if (days === 0) return 'сегодня'
  if (days === 1) return 'завтра'
  if (days < 0) return `просрочено на ${countOf(-days, ['день', 'дня', 'дней'])}`
  return formatUntil(deadline, today)
}

/** «до 31 окт», даже если дата прошла */
export function formatUntil(date: IsoDate, today = todayUtc()): string {
  return `до ${formatShort(date)}${otherYear(date, today)}`
}

/** Момент в прошлом: «сегодня, 09:10» или «пн, 19 октября» */
export function formatMoment(instant: string, now = new Date()): string {
  const { date, time } = toLocalTime(instant)
  const today = toLocalTime(now).date
  return date === today ? `сегодня, ${time}` : formatDate(date, today)
}

/** «сегодня, 17:00» или «пн, 19 октября, 17:00» */
export function formatDateTime(instant: string, now = new Date()): string {
  const { date, time } = toLocalTime(instant)
  const today = toLocalTime(now).date
  return `${date === today ? 'сегодня' : formatDate(date, today)}, ${time}`
}

function otherYear(date: IsoDate, today: IsoDate): string {
  const year = date.slice(0, 4)
  return year === today.slice(0, 4) ? '' : ` ${year}`
}
