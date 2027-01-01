import { computed } from 'vue'

import { useLoad } from '@/shared/vue/use-load'

import { useWork } from './work-injection'

/** Проекты и цели для выбора и для подписей в карточках. */
export function useParents() {
  const { parents } = useWork()
  const { data, error } = useLoad(
    () => null,
    async (_params, signal) => {
      const [projects, goals] = await Promise.all([parents.projects(signal), parents.goals(signal)])
      return { projects, goals }
    },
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
