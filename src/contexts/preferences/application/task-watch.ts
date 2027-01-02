import { todayUtc } from '@/shared/kernel/iso-date'

import { becameOverdue, dueReminders, type WatchedTask } from '../domain/watched-task'
import type { ReadActiveTasks, TaskAlerts } from './ports'
import { createTaskFeed } from './task-feed'

const TICK_MS = 10_000

interface TaskWatchOptions {
  readonly readTasks: ReadActiveTasks
  readonly areRemindersOn: () => boolean
  readonly alerts: TaskAlerts
}

export interface TaskWatch {
  /** Вызывается один раз. Следующему пользователю нужно новое наблюдение. */
  start(signal: AbortSignal): void
  /** Задачи изменились: список нужно прочитать заново. */
  refresh(): void
}

/**
 * Следит за временем: напоминает о задачах и замечает просроченные.
 * Перед напоминанием список читается заново, поэтому о выполненной задаче не напомнит.
 */
export function createTaskWatch(options: TaskWatchOptions): TaskWatch {
  const { readTasks, areRemindersOn, alerts } = options
  const feed = createTaskFeed(readTasks)
  let day = todayUtc()
  /** С какого момента напоминаем. `null` — напоминания выключены. */
  let since: Date | null = null
  /** О чём уже напомнили. Перенесённое напоминание сработает снова. */
  const told = new Set<string>()

  const findDue = (now: Date) =>
    since ? dueReminders(feed.current(), since, now).filter((task) => !told.has(keyOf(task))) : []

  function needsReading(now: Date): boolean {
    if (feed.isWaiting(now)) return false
    if (todayUtc(now) !== day) return true
    return since !== null && (feed.isStale(now) || findDue(now).length > 0)
  }

  function tell(now: Date): void {
    const today = todayUtc(now)
    const overdue = becameOverdue(feed.current(), day, today)
    day = today
    if (overdue.length) alerts.overdue(overdue)

    for (const task of findDue(now)) {
      told.add(keyOf(task))
      alerts.remind(task)
    }
  }

  async function tick(signal: AbortSignal): Promise<void> {
    const now = new Date()
    since = areRemindersOn() ? (since ?? now) : null
    if (needsReading(now) && (await feed.read(now, signal))) tell(now)
  }

  return {
    start(signal) {
      // Вкладка могла ждать своей очереди несколько дней.
      day = todayUtc()
      void tick(signal)
      const timer = setInterval(() => void tick(signal), TICK_MS)
      signal.addEventListener('abort', () => clearInterval(timer), { once: true })
    },
    refresh: feed.refresh,
  }
}

const keyOf = ({ id, reminderAt }: WatchedTask) => `${id} ${reminderAt}`
