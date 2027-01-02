import { noProgress } from '../../domain/progress'
import { useLiveLoad } from '../use-live-load'
import { useWork } from '../work-injection'
import { PROJECT_EVENTS, type ProjectWithProgress } from './use-project-list'

/** После удаления перечитывать нечего: страница закрывается. */
const EVENTS = PROJECT_EVENTS.filter((name) => name !== 'projectRemoved')

/** Проект для своей страницы вместе с прогрессом. */
export function useProject(id: () => string) {
  const { projects, progress } = useWork()

  return useLiveLoad(
    id,
    async (id, signal): Promise<ProjectWithProgress> => {
      const [project, progressById] = await Promise.all([
        projects.get(id, signal),
        progress.projects(signal),
      ])
      return { project, progress: progressById.get(id) ?? noProgress }
    },
    EVENTS,
  )
}
