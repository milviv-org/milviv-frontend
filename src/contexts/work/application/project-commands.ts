import type { EventBus } from '@/shared/kernel/event-bus'

import type { Project } from '../domain/project'
import { parseProjectDraft, type ProjectDraft } from '../domain/project-draft'
import { assertOpen } from './assert-open'
import type { WorkEvents } from './events'
import type { ProjectRepository } from './ports'

/** Задачи проекта ни одна из команд не меняет. */
export interface ProjectCommands {
  create(draft: ProjectDraft): Promise<void>
  /** Бросает `CONFLICT`, если проект успели изменить в другом месте. */
  update(project: Project, draft: ProjectDraft): Promise<void>
  complete(project: Project): Promise<void>
  cancel(project: Project): Promise<void>
  remove(project: Project): Promise<void>
}

export function createProjectCommands(
  repository: ProjectRepository,
  events: Pick<EventBus<WorkEvents>, 'publish'>,
): ProjectCommands {
  return {
    async create(draft) {
      const project = await repository.create(parseProjectDraft(draft))
      events.publish('projectCreated', { project })
    },
    async update({ id, version }, draft) {
      const project = await repository.update(id, parseProjectDraft(draft), version)
      events.publish('projectUpdated', { project })
    },
    async complete(project) {
      assertOpen(project)
      events.publish('projectUpdated', { project: await repository.complete(project.id) })
    },
    async cancel(project) {
      assertOpen(project)
      events.publish('projectUpdated', { project: await repository.cancel(project.id) })
    },
    async remove({ id }) {
      await repository.remove(id)
      events.publish('projectRemoved', { projectId: id })
    },
  }
}
