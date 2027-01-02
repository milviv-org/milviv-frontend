import { createInjection } from '@/shared/vue/injection'
import type { EventBus } from '@/shared/kernel/event-bus'

import type { WorkEvents } from '../application/events'
import type { ParentCatalog, TaskRepository } from '../application/ports'
import type { TaskCommands } from '../application/task-commands'
import type { TaskEditor } from './task-editor'

/** Всё, что нужно экранам контекста. Менять задачи можно только через `commands`. */
export interface Work {
  readonly tasks: Pick<TaskRepository, 'list' | 'get'>
  readonly commands: TaskCommands
  readonly parents: ParentCatalog
  readonly events: Pick<EventBus<WorkEvents>, 'subscribe'>
  readonly editor: TaskEditor
}

export const { provide: provideWork, use: useWork } = createInjection<Work>('Work')
