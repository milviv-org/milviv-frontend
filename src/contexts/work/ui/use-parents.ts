import { computed } from 'vue'

import { useLiveLoad } from './use-live-load'
import { useWork } from './work-injection'

const PARENT_EVENTS = [
  'projectCreated',
  'projectUpdated',
  'projectRemoved',
  'goalCreated',
  'goalUpdated',
  'goalRemoved',
] as const

/** Проекты и цели для выбора и для подписей в карточках. */
export function useParents() {
  const { parents } = useWork()
  const { data, error } = useLiveLoad(
    () => null,
    async (_params, signal) => {
      const [projects, goals] = await Promise.all([parents.projects(signal), parents.goals(signal)])
      return { projects, goals }
    },
    PARENT_EVENTS,
  )

  const projects = computed(() => data.value?.projects ?? [])
  const goals = computed(() => data.value?.goals ?? [])

  return {
    projects,
    goals,
    error,
    findProject: (id: string | null) => projects.value.find((project) => project.id === id) ?? null,
    findGoal: (id: string | null) => goals.value.find((goal) => goal.id === id) ?? null,
  }
}

export type Parents = ReturnType<typeof useParents>
