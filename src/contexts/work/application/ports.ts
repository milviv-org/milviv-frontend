import type { GoalRef, ProjectRef } from '../domain/parents'
import type { Task, TaskStatus } from '../domain/task'
import type { TaskDraft } from '../domain/task-draft'

/** Длиннее сервер не принимает. */
export const SEARCH_MAX = 100

export interface TaskFilter {
  /** `null` — любой. */
  readonly status: TaskStatus | null
  readonly projectId: string | null
  readonly goalId: string | null
  /** Часть названия или описания, не длиннее `SEARCH_MAX`. */
  readonly text: string | null
}

export interface TaskPage {
  readonly tasks: readonly Task[]
  readonly hasNext: boolean
}

export interface TaskRepository {
  /** Страницы нумеруются с 1. */
  list(filter: TaskFilter, page: number, signal?: AbortSignal): Promise<TaskPage>
  get(id: string): Promise<Task>
  create(draft: TaskDraft): Promise<Task>
  /** Бросает `CONFLICT`, если `version` устарела. */
  update(id: string, draft: TaskDraft, version: number): Promise<Task>
  remove(id: string): Promise<void>
  complete(id: string): Promise<{ task: Task; pointsAwarded: number }>
  cancel(id: string): Promise<Task>
}

/** Проекты и цели, к которым можно привязать задачу. */
export interface ParentCatalog {
  projects(signal?: AbortSignal): Promise<readonly ProjectRef[]>
  goals(signal?: AbortSignal): Promise<readonly GoalRef[]>
}
