/** Прогресс по текущим задачам. Отменённые не считаются. */
export interface Progress {
  readonly done: number
  readonly total: number
  /** Округлён вниз: 100 — только когда выполнено всё. `null` — задач нет. */
  readonly percent: number | null
}

export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

export interface ProjectProgress {
  readonly id: string
  readonly title: string
  readonly status: ProjectStatus
  readonly progress: Progress
}

export interface GoalProgress {
  readonly id: string
  readonly title: string
  readonly projects: number
  readonly progress: Progress
}
