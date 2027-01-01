import { AppError } from '@/shared/kernel/app-error'
import type { EventBus } from '@/shared/kernel/event-bus'

import type { ProjectRef } from '../domain/parents'
import { isOpen, type Task } from '../domain/task'
import { parseDraft, type TaskDraft } from '../domain/task-draft'
import type { WorkEvents } from './events'
import type { TaskRepository } from './ports'

export interface TaskCommands {
  create(draft: TaskDraft, project: ProjectRef | null): Promise<void>
  /** Бросает `CONFLICT`, если задачу успели изменить в другом месте. */
  update(task: Task, draft: TaskDraft, project: ProjectRef | null): Promise<void>
  complete(task: Task): Promise<void>
  cancel(task: Task): Promise<void>
  remove(task: Task): Promise<void>
}

/** Всё, что пользователь может сделать с задачей. Результат приходит событием, чтение — в портах. */
export function createTaskCommands(
  repository: TaskRepository,
  events: Pick<EventBus<WorkEvents>, 'publish'>,
): TaskCommands {
  return {
    async create(draft, project) {
      const task = await repository.create(parseDraft(draft, project))
      events.publish('taskCreated', { task })
    },
    async update({ id, version }, draft, project) {
      const task = await repository.update(id, parseDraft(draft, project), version)
      events.publish('taskUpdated', { task })
    },
    async complete(task) {
      assertOpen(task)
      events.publish('taskCompleted', await repository.complete(task.id))
    },
    async cancel(task) {
      assertOpen(task)
      events.publish('taskUpdated', { task: await repository.cancel(task.id) })
    },
    async remove({ id }) {
      await repository.remove(id)
      events.publish('taskRemoved', { taskId: id })
    },
  }
}

function assertOpen(task: Task) {
  if (!isOpen(task)) throw new AppError('CONFLICT')
}
