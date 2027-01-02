import type { IsoDate } from '@/shared/kernel/iso-date'
import type { Page } from '@/shared/kernel/page'

import type { Goal } from '../domain/goal'
import type { GoalDraft } from '../domain/goal-draft'
import type { GoalRef, ProjectRef } from '../domain/parents'
import type { GoalProgress, Progress } from '../domain/progress'
import type { Project } from '../domain/project'
import type { ProjectDraft } from '../domain/project-draft'
import type { WorkStatus } from '../domain/status'
import type { Task } from '../domain/task'
import type { TaskDraft } from '../domain/task-draft'
import type { TodayWork } from '../domain/today'

/** Длиннее сервер не принимает. */
export const SEARCH_MAX = 100

/** Здесь и в `ProjectFilter` `null` — любой. */
export interface TaskFilter {
  readonly status: WorkStatus | null
  readonly projectId: string | null
  readonly goalId: string | null
  /** Часть названия или описания, не длиннее `SEARCH_MAX`. */
  readonly text: string | null
}

export type ProjectFilter = Pick<TaskFilter, 'status' | 'goalId'>

/** Общее для задач, проектов и целей. Страницы нумеруются с 1. */
interface Repository<Item, Draft> {
  get(id: string, signal?: AbortSignal): Promise<Item>
  create(draft: Draft): Promise<Item>
  /** Бросает `CONFLICT`, если `version` устарела. */
  update(id: string, draft: Draft, version: number): Promise<Item>
  remove(id: string): Promise<void>
}

export interface TaskRepository extends Repository<Task, TaskDraft> {
  list(filter: TaskFilter, page: number, signal?: AbortSignal): Promise<Page<Task>>
  complete(id: string): Promise<{ task: Task; pointsAwarded: number }>
  cancel(id: string): Promise<Task>
}

export interface ProjectRepository extends Repository<Project, ProjectDraft> {
  list(filter: ProjectFilter, page: number, signal?: AbortSignal): Promise<Page<Project>>
  complete(id: string): Promise<Project>
  cancel(id: string): Promise<Project>
}

export interface GoalRepository extends Repository<Goal, GoalDraft> {
  list(page: number, signal?: AbortSignal): Promise<Page<Goal>>
}

/** Проекты и цели, к которым можно привязать задачу. */
export interface ParentCatalog {
  projects(signal?: AbortSignal): Promise<readonly ProjectRef[]>
  goals(signal?: AbortSignal): Promise<readonly GoalRef[]>
}

/** Прогресс сразу всех проектов или целей по `id`: для одного API его не отдаёт. */
export interface ProgressCatalog {
  projects(signal?: AbortSignal): Promise<ReadonlyMap<string, Progress>>
  goals(signal?: AbortSignal): Promise<ReadonlyMap<string, GoalProgress>>
}

export interface TodayReader {
  read(today: IsoDate, signal?: AbortSignal): Promise<TodayWork>
}
