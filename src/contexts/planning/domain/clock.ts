/** Время на часах `HH:MM`, без часового пояса. Строки этого вида сравниваются операторами. */
export type ClockTime = string

export const DAY_MINUTES = 24 * 60

/** Сколько минут прошло с полуночи. */
export function minutesOf(time: ClockTime): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function clockOf(minutes: number): ClockTime {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}
