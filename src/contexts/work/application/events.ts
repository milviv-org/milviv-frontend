import type { Task } from '../domain/task'

/** Что произошло с задачами. По этим событиям обновляются и свои списки, и другие контексты. */
export interface WorkEvents {
  taskCreated: { readonly task: Task }
  /** Изменили поля или отменили. */
  taskUpdated: { readonly task: Task }
  taskCompleted: { readonly task: Task; readonly pointsAwarded: number }
  taskRemoved: { readonly taskId: string }
}
