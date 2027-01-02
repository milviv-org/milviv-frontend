import { defineAsyncComponent } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'
import type { EventBus } from '@/shared/kernel/event-bus'

import type { WorkEvents } from './application/events'
import { createGoalCommands } from './application/goal-commands'
import { createProjectCommands } from './application/project-commands'
import { createTaskCommands } from './application/task-commands'
import { createHttpGoalRepository } from './infrastructure/http-goal-repository'
import { createHttpParentCatalog } from './infrastructure/http-parent-catalog'
import { createHttpProgressCatalog } from './infrastructure/http-progress-catalog'
import { createHttpProjectRepository } from './infrastructure/http-project-repository'
import { createHttpTaskRepository } from './infrastructure/http-task-repository'
import { createHttpTodayReader } from './infrastructure/http-today-reader'
import { readActiveTasks } from './infrastructure/read-active-tasks'
import { createEditors } from './ui/editors'
import type { TaskPanels } from './ui/task-panels'
import type { Work } from './ui/work-injection'

export type { Work, WorkEvents }
export { provideWork, useWork } from './ui/work-injection'
/** Части экрана «Сегодня». */
export { default as TodayProjects } from './ui/today/TodayProjects.vue'
export { default as TodayTasks } from './ui/today/TodayTasks.vue'
export { useTodayWork } from './ui/today/use-today-work'

interface WorkOptions {
  readonly http: HttpClient
  readonly events: EventBus<WorkEvents>
  readonly panels: TaskPanels
}

export function createWork({ http, events, panels }: WorkOptions): Work {
  const tasks = createHttpTaskRepository(http)
  const projects = createHttpProjectRepository(http)
  const goals = createHttpGoalRepository(http)
  return {
    tasks,
    projects,
    goals,
    commands: {
      tasks: createTaskCommands(tasks, events),
      projects: createProjectCommands(projects, events),
      goals: createGoalCommands(goals, events),
    },
    progress: createHttpProgressCatalog(http),
    parents: createHttpParentCatalog(http),
    today: createHttpTodayReader(http),
    readActiveTasks: (signal) => readActiveTasks(http, signal),
    events,
    editors: createEditors(),
    panels,
  }
}

export const loadTasksPage = () => import('./ui/tasks/TasksPage.vue')
export const loadTaskPage = () => import('./ui/tasks/TaskPage.vue')
export const loadProjectsPage = () => import('./ui/projects/ProjectsPage.vue')
export const loadProjectPage = () => import('./ui/projects/ProjectPage.vue')
export const loadGoalsPage = () => import('./ui/goals/GoalsPage.vue')
export const loadGoalPage = () => import('./ui/goals/GoalPage.vue')
/** Формы с календарём тяжёлые, а нужны не сразу. */
export const WorkEditors = defineAsyncComponent(() => import('./ui/WorkEditors.vue'))
