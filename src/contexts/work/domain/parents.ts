import type { IsoDate } from '@/shared/kernel/iso-date'

/** Проект глазами задачи: только то, что нужно, чтобы её привязать. */
export interface ProjectRef {
  readonly id: string
  readonly title: string
  readonly status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
  readonly deadline: IsoDate | null
  readonly goalId: string | null
}

export interface GoalRef {
  readonly id: string
  readonly title: string
}
