import { daysBetween, type IsoDate } from '@/shared/kernel/iso-date'
import type { Period } from '@/shared/kernel/period'
import { formatDayHeading, formatMonth } from '@/shared/text/dates'
import { countOf } from '@/shared/text/number'

import type { CalendarDay } from '../domain/calendar'
import type { CalendarView } from '../domain/period'

const range = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** «Октябрь 2026» или «19–25 октября 2026» */
export const periodTitle = (view: CalendarView, { from, to }: Period): string =>
  view === 'month'
    ? formatMonth(from)
    : range.formatRange(Date.parse(from), Date.parse(to)).replaceAll(/\sг\./g, '')

export const plansText = (count: number) => countOf(count, ['план', 'плана', 'планов'])

/** «3 плана · 2 срока · выполнено 1» */
export function dayCounts(day: CalendarDay): string {
  const { plans, completedTasks } = day
  const deadlines = day.taskDeadlines.length + day.projectDeadlines.length
  return [
    plans.length && plansText(plans.length),
    deadlines && countOf(deadlines, ['срок', 'срока', 'сроков']),
    completedTasks.length && `выполнено ${completedTasks.length}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** День целиком для скринридера: «Четверг, 22 октября: 3 плана · 2 срока». */
export function dayLabel(day: CalendarDay, today: IsoDate): string {
  const counts = dayCounts(day)
  const isLate = day.date < today && day.taskDeadlines.length + day.projectDeadlines.length > 0
  const heading = formatDayHeading(day.date, today)
  return [heading + (counts && `: ${counts}`), isLate && 'есть просроченное']
    .filter(Boolean)
    .join(', ')
}

/** Сколько прошло после срока: «просрочено на 2 дня». Пусто, пока срок не прошёл. */
export function overdueText(date: IsoDate, today: IsoDate): string | undefined {
  const days = daysBetween(date, today)
  return days > 0 ? `просрочено на ${countOf(days, ['день', 'дня', 'дней'])}` : undefined
}
