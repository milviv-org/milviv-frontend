/** Прогресс проекта или цели. Считает сервер по текущим задачам. */
export interface Progress {
  readonly active: number
  readonly completed: number
  readonly cancelled: number
  /** Сколько из активных просрочено. */
  readonly overdue: number
  /** Начислено на самом деле, даже если баллы задачи потом изменили. */
  readonly pointsEarned: number
  /** Округлён вниз: 100 — только когда выполнено всё. */
  readonly percent: number
}

export interface GoalProgress extends Progress {
  readonly projects: number
}

/** Отменённые задачи в прогресс не входят. */
export const countedTasks = ({ active, completed }: Progress): number => active + completed

export const noProgress: GoalProgress = {
  active: 0,
  completed: 0,
  cancelled: 0,
  overdue: 0,
  pointsEarned: 0,
  percent: 0,
  projects: 0,
}
