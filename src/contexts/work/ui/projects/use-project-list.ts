import type { ProjectFilter } from '../../application/ports'
import { noProgress, type Progress } from '../../domain/progress'
import type { Project } from '../../domain/project'
import { useLiveLoad } from '../use-live-load'
import { useWork } from '../work-injection'

interface ProjectListParams {
  readonly filter: ProjectFilter
  readonly page: number
}

export interface ProjectWithProgress {
  readonly project: Project
  readonly progress: Progress
}

/** Карточка проекта зависит и от его задач: они меняют прогресс и сложность. */
export const PROJECT_EVENTS = [
  'taskCreated',
  'taskUpdated',
  'taskCompleted',
  'taskRemoved',
  'projectCreated',
  'projectUpdated',
  'projectRemoved',
  'goalRemoved',
] as const

export function useProjectList(params: () => ProjectListParams) {
  const { projects, progress } = useWork()

  return useLiveLoad(
    params,
    async ({ filter, page }, signal) => {
      const [{ items, hasNext }, progressById] = await Promise.all([
        projects.list(filter, page, signal),
        progress.projects(signal),
      ])
      const withProgress = (project: Project): ProjectWithProgress => ({
        project,
        progress: progressById.get(project.id) ?? noProgress,
      })
      return { items: items.map(withProgress), hasNext }
    },
    PROJECT_EVENTS,
  )
}
