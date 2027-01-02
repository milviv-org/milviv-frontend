import type { Goal } from '../../domain/goal'
import { noProgress, type GoalProgress } from '../../domain/progress'
import { useLiveLoad } from '../use-live-load'
import { useWork } from '../work-injection'

export interface GoalWithProgress {
  readonly goal: Goal
  readonly progress: GoalProgress
}

/** Прогресс цели зависит от всех задач и проектов: своих и тех, что перенесли в неё или из неё. */
const PROGRESS_EVENTS = [
  'taskCreated',
  'taskUpdated',
  'taskCompleted',
  'taskRemoved',
  'projectCreated',
  'projectUpdated',
  'projectRemoved',
  'goalUpdated',
] as const

export function useGoalList(page: () => number) {
  const { goals, progress } = useWork()

  return useLiveLoad(
    page,
    async (page, signal) => {
      const [{ items, hasNext }, progressById] = await Promise.all([
        goals.list(page, signal),
        progress.goals(signal),
      ])
      const withProgress = (goal: Goal): GoalWithProgress => ({
        goal,
        progress: progressById.get(goal.id) ?? noProgress,
      })
      return { items: items.map(withProgress), hasNext }
    },
    [...PROGRESS_EVENTS, 'goalCreated', 'goalRemoved'],
  )
}

/** Цель для своей страницы. После удаления перечитывать нечего: страница закрывается. */
export function useGoal(id: () => string) {
  const { goals, progress } = useWork()

  return useLiveLoad(
    id,
    async (id, signal): Promise<GoalWithProgress> => {
      const [goal, progressById] = await Promise.all([
        goals.get(id, signal),
        progress.goals(signal),
      ])
      return { goal, progress: progressById.get(id) ?? noProgress }
    },
    PROGRESS_EVENTS,
  )
}
