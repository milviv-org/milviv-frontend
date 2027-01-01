import { defineAsyncComponent } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'
import type { EventBus } from '@/shared/kernel/event-bus'

import type { WorkEvents } from './application/events'
import { createTaskCommands } from './application/task-commands'
import { createHttpParentCatalog } from './infrastructure/http-parent-catalog'
import { createHttpTaskRepository } from './infrastructure/http-task-repository'
import { createTaskEditor } from './ui/task-editor'
import type { Work } from './ui/work-injection'

export type { Work, WorkEvents }
export { provideWork, useWork } from './ui/work-injection'

export function createWork(http: HttpClient, events: EventBus<WorkEvents>): Work {
  const tasks = createHttpTaskRepository(http)
  return {
    tasks,
    commands: createTaskCommands(tasks, events),
    parents: createHttpParentCatalog(http),
    events,
    editor: createTaskEditor(),
  }
}

export const loadTasksPage = () => import('./ui/TasksPage.vue')
/** Форма с календарём тяжёлая, а нужна не сразу. */
export const TaskEditor = defineAsyncComponent(() => import('./ui/TaskEditor.vue'))
