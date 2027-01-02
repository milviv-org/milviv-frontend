import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { WorkStatus } from './status'

export interface Task {
  readonly id: string
  readonly title: string
  readonly description: string | null
  readonly difficulty: Difficulty
  readonly points: number
  readonly status: WorkStatus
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
