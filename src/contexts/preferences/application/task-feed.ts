import type { WatchedTask } from '../domain/watched-task'
import type { ReadActiveTasks } from './ports'

/** Задачу могли изменить на другом устройстве, а сервер об этом не сообщает. */
const REREAD_MS = 5 * 60_000
const RETRY_MS = 60_000

export interface TaskFeed {
  /** Последний прочитанный список. */
  current(): readonly WatchedTask[]
  isStale(now: Date): boolean
  /** Сейчас читать незачем: прошлое чтение ещё идёт или недавно не удалось. */
  isWaiting(now: Date): boolean
  /** Возвращает, удалось ли прочитать. */
  read(now: Date, signal: AbortSignal): Promise<boolean>
  /** Задачи изменились. */
  refresh(): void
}

/** Список активных задач и то, когда его пора перечитать. */
export function createTaskFeed(readTasks: ReadActiveTasks): TaskFeed {
  let tasks: readonly WatchedTask[] = []
  let isReading = false
  let readAgainAt = 0
  let retryAt = 0

  return {
    current: () => tasks,
    isStale: (now) => now.getTime() >= readAgainAt,
    isWaiting: (now) => isReading || now.getTime() < retryAt,
    async read(now, signal) {
      isReading = true
      // До ответа, чтобы не потерять `refresh`, который случится во время чтения.
      readAgainAt = now.getTime() + REREAD_MS
      try {
        const loaded = await readTasks(signal)
        if (signal.aborted) return false
        tasks = loaded
        return true
      } catch {
        // Нет связи. Сообщать не о чем: пользователь ничего не делал.
        readAgainAt = 0
        retryAt = now.getTime() + RETRY_MS
        return false
      } finally {
        isReading = false
      }
    },
    refresh() {
      readAgainAt = 0
    },
  }
}
