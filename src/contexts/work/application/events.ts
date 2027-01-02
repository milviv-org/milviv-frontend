import type { Goal } from '../domain/goal'
import type { Project } from '../domain/project'
import type { Task } from '../domain/task'

/** Что произошло. По этим событиям обновляются и свои экраны, и другие контексты. */
export interface WorkEvents {
  taskCreated: { readonly task: Task }
  /** Изменили поля или отменили. */
  taskUpdated: { readonly task: Task }
  /** Приходит следом за `taskUpdated`, а тот — и после правки уже отменённой задачи. */
  taskCancelled: { readonly taskId: string }
  taskCompleted: { readonly task: Task; readonly pointsAwarded: number }
  taskRemoved: { readonly taskId: string }

  projectCreated: { readonly project: Project }
  /** Изменили поля, завершили или отменили. */
  projectUpdated: { readonly project: Project }
  projectRemoved: { readonly projectId: string }

  goalCreated: { readonly goal: Goal }
  goalUpdated: { readonly goal: Goal }
  goalRemoved: { readonly goalId: string }
}
