/** Календарная дата `YYYY-MM-DD`. Строки этого вида сравниваются операторами `<` и `>`. */
export type IsoDate = string

const DAY_MS = 86_400_000

/** Сегодня по UTC: сервер считает сроки и просрочку по UTC. */
export function todayUtc(now: Date = new Date()): IsoDate {
  return now.toISOString().slice(0, 10)
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return todayUtc(new Date(Date.parse(date) + days * DAY_MS))
}

/** На сколько дней `to` позже `from`; отрицательное — раньше. */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS)
}
