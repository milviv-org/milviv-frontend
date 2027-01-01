import type { IsoDate } from './iso-date'

/** Момент в часовом поясе пользователя: день и время `HH:MM`. */
export interface LocalTime {
  readonly date: IsoDate
  readonly time: string
}

const pad = (value: number) => String(value).padStart(2, '0')

/** ISO-момент из API → то, что пользователь видит на часах. */
export function toLocalTime(instant: string | Date): LocalTime {
  const moment = new Date(instant)
  return {
    date: `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`,
    time: `${pad(moment.getHours())}:${pad(moment.getMinutes())}`,
  }
}

/** Обратное преобразование: ISO-момент в UTC. */
export function toInstant({ date, time }: LocalTime): string {
  return new Date(`${date}T${time}`).toISOString()
}
