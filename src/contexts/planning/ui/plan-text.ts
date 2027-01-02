import type { IsoDate } from '@/shared/kernel/iso-date'
import { formatDate, formatDayMonth } from '@/shared/text/dates'

import { minutesOf } from '../domain/clock'
import type { Plan } from '../domain/plan'
import { WEEKDAYS, type Weekday } from '../domain/weekday'

const WEEKDAY_NAMES: Readonly<Record<Weekday, { readonly short: string; readonly full: string }>> =
  {
    MONDAY: { short: 'Пн', full: 'понедельник' },
    TUESDAY: { short: 'Вт', full: 'вторник' },
    WEDNESDAY: { short: 'Ср', full: 'среда' },
    THURSDAY: { short: 'Чт', full: 'четверг' },
    FRIDAY: { short: 'Пт', full: 'пятница' },
    SATURDAY: { short: 'Сб', full: 'суббота' },
    SUNDAY: { short: 'Вс', full: 'воскресенье' },
  }

export const WEEKDAY_OPTIONS = WEEKDAYS.map((value) => ({
  value,
  label: WEEKDAY_NAMES[value].short,
  name: WEEKDAY_NAMES[value].full,
}))

/** «вт, чт» */
export const daysText = (days: readonly Weekday[]) =>
  days.map((day) => WEEKDAY_NAMES[day].short.toLowerCase()).join(', ')

/** «19:00–20:00» */
export const timeText = ({ timeFrom, timeTo }: Pick<Plan, 'timeFrom' | 'timeTo'>) =>
  `${timeFrom}–${timeTo}`

/** «1 ч 30 мин». Пусто, пока конец не позже начала. */
export function durationText({ timeFrom, timeTo }: Pick<Plan, 'timeFrom' | 'timeTo'>) {
  const length = minutesOf(timeTo) - minutesOf(timeFrom)
  if (length <= 0) return undefined
  const hours = Math.floor(length / 60)
  const minutes = length % 60
  return [hours && `${hours} ч`, minutes && `${minutes} мин`].filter(Boolean).join(' ')
}

/** Когда проходит план: «сегодня, чт, 22 октября» или «ср, пт». */
export function scheduleText({ schedule }: Plan, today: IsoDate): string {
  if (schedule.kind === 'weekly') return daysText(schedule.days)
  const date = formatDate(schedule.date, today)
  return schedule.date === today ? `сегодня, ${date}` : date
}

/** Подсказка под днями недели. `createdOn === null` — план новый. */
export function repeatHint(
  { days, createdOn }: { days: readonly Weekday[]; createdOn: IsoDate | null },
  today: IsoDate,
): string {
  const since = createdOn ? formatDayMonth(createdOn, today) : 'сегодняшнего дня'
  const repeat = days.length ? ` Каждую неделю: ${daysText(days)}.` : ''
  return `Действует с ${since}.${repeat}`
}

/** Вопрос перед удалением. Повторяющийся план нельзя убрать из одного дня. */
export function removalText({ title, schedule }: Plan, today: IsoDate) {
  if (schedule.kind === 'weekly') {
    return {
      title: `Удалить план «${title}»?`,
      text: 'Он перестанет повторяться во все дни. Удалить только один день нельзя.',
    }
  }
  return {
    title: `Удалить план «${title}» на ${formatDayMonth(schedule.date, today)}?`,
    text: 'Он исчезнет из календаря.',
  }
}
