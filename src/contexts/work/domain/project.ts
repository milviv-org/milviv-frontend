import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { WorkStatus } from './status'

export interface Project {
  readonly id: string
  readonly title: string
  readonly description: string | null
  readonly goalId: string | null
  /** Средняя по неотменённым задачам, считает сервер. `null` — таких задач нет. */
  readonly difficulty: Difficulty | null
  readonly status: WorkStatus
  readonly deadline: IsoDate | null
  /** Момент времени, ISO-8601 в UTC. У отменённого проекта пусто. */
  readonly completedAt: string | null
  /** Меняется от правок проекта, но не его задач. */
  readonly version: number
}
