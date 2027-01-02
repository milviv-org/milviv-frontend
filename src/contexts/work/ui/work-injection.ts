import { createInjection } from '@/shared/vue/injection'
import type { EventBus } from '@/shared/kernel/event-bus'

import type { WorkEvents } from '../application/events'
import type { GoalCommands } from '../application/goal-commands'
import type {
  GoalRepository,
  ParentCatalog,
  ProgressCatalog,
  ProjectRepository,
  TaskRepository,
  TodayReader,
} from '../application/ports'
import type { ProjectCommands } from '../application/project-commands'
import type { TaskCommands } from '../application/task-commands'
import type { Task } from '../domain/task'
import type { Editors } from './editors'
import type { TaskPanels } from './task-panels'

/** Всё, что нужно экранам контекста. Менять данные можно только через `commands`. */
export interface Work {
  readonly tasks: Pick<TaskRepository, 'list' | 'get'>
  readonly projects: Pick<ProjectRepository, 'list' | 'get'>
  readonly goals: Pick<GoalRepository, 'list' | 'get'>
  readonly commands: {
    readonly tasks: TaskCommands
    readonly projects: ProjectCommands
    readonly goals: GoalCommands
  }
  readonly progress: ProgressCatalog
  readonly parents: ParentCatalog
  readonly today: TodayReader
  /** Для напоминаний: следить нужно за всеми задачами сразу. */
  readActiveTasks(signal: AbortSignal): Promise<readonly Task[]>
  readonly events: Pick<EventBus<WorkEvents>, 'subscribe'>
  readonly editors: Editors
  readonly panels: TaskPanels
}

export const { provide: provideWork, use: useWork } = createInjection<Work>('Work')
