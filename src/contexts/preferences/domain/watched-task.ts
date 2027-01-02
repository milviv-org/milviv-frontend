import type { IsoDate } from '@/shared/kernel/iso-date'

/** Что нужно знать об активной задаче, чтобы вовремя о ней напомнить. */
export interface WatchedTask {
  readonly id: string
  readonly title: string
  readonly deadline: IsoDate | null
  /** Момент времени, ISO-8601 в UTC. */
  readonly reminderAt: string | null
}

/** Задачи, время напоминания которых наступило после `since`. */
export function dueReminders(
  tasks: readonly WatchedTask[],
  since: Date,
  now: Date,
): readonly WatchedTask[] {
  return tasks.filter(({ reminderAt }) => {
    if (!reminderAt) return false
    const time = Date.parse(reminderAt)
    return time > since.getTime() && time <= now.getTime()
  })
}

/** Задачи, которые просрочились между двумя днями. Просроченные раньше не считаются. */
export function becameOverdue(
  tasks: readonly WatchedTask[],
  previousDay: IsoDate,
  today: IsoDate,
): readonly WatchedTask[] {
  return tasks.filter(({ deadline }) => deadline && deadline >= previousDay && deadline < today)
}
