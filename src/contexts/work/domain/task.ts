import type { IsoDate } from '@/shared/kernel/iso-date'

import type { Difficulty } from './difficulty'

export type TaskStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

export interface Task {
  readonly id: string
  readonly title: string
  readonly description: string | null
  readonly difficulty: Difficulty
  readonly points: number
  readonly status: TaskStatus
  readonly overdue: boolean
  readonly startDate: IsoDate | null
  readonly deadline: IsoDate | null
  /** Здесь и в `completedAt` — момент времени, ISO-8601 в UTC. */
  readonly reminderAt: string | null
  readonly completedAt: string | null
  readonly projectId: string | null
  readonly goalId: string | null
  /** Версия для защиты от одновременного изменения. */
  readonly version: number
}

/** Выполнить и отменить можно только активную задачу, и это необратимо. */
export const isOpen = (task: Task): boolean => task.status === 'ACTIVE'
