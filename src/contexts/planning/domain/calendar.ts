import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { Plan } from './plan'

/** Задача глазами календаря. */
export interface CalendarTask {
  readonly id: string
  readonly title: string
  readonly difficulty: Difficulty
  readonly points: number
}

export interface CalendarProject {
  readonly id: string
  readonly title: string
}

export interface CalendarDay {
  readonly date: IsoDate
  /** По времени начала. */
  readonly plans: readonly Plan[]
  /** Сроки только активных задач и проектов: в прошедшем дне это просрочка. */
  readonly taskDeadlines: readonly CalendarTask[]
  readonly projectDeadlines: readonly CalendarProject[]
  readonly completedTasks: readonly CalendarTask[]
}

export const emptyDay = (date: IsoDate): CalendarDay => ({
  date,
  plans: [],
  taskDeadlines: [],
  projectDeadlines: [],
  completedTasks: [],
})

export function isEmptyDay(day: CalendarDay): boolean {
  const { plans, taskDeadlines, projectDeadlines, completedTasks } = day
  return !(plans.length + taskDeadlines.length + projectDeadlines.length + completedTasks.length)
}
