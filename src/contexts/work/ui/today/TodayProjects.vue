<script setup lang="ts">
import { computed } from 'vue'

import { AppLoadError, AppSection, AppSkeleton } from '@/shared/ui'

import { noProgress } from '../../domain/progress'
import ProjectCard from '../projects/ProjectCard.vue'
import { PROJECT_EVENTS } from '../projects/use-project-list'
import { useLiveLoad } from '../use-live-load'
import { useParents } from '../use-parents'
import { useWork } from '../work-injection'
import type { TodayWorkState } from './use-today-work'

/** Проекты со сроком сегодня. Без них раздела нет. */
const { state } = defineProps<{ state: TodayWorkState }>()

const { progress } = useWork()
const { findGoal } = useParents()

const projects = computed(() => (state.error.value ? [] : (state.data.value?.projects ?? [])))
const hasProjects = computed(() => projects.value.length > 0)

const { data, error, reload } = useLiveLoad(
  () => hasProjects.value,
  // Прогресс отдают только сразу по всем проектам — без нужды не просим.
  async (isNeeded, signal) => (isNeeded ? progress.projects(signal) : null),
  PROJECT_EVENTS,
)
</script>

<template>
  <AppSection v-if="hasProjects" title="Проекты со сроком сегодня">
    <AppLoadError v-if="error" :error @retry="reload" />
    <AppSkeleton v-else-if="!data" height="168px" />
    <ul v-else class="mv-today-projects">
      <ProjectCard
        v-for="project in projects"
        :key="project.id"
        :project
        :progress="data.get(project.id) ?? noProgress"
        :goal="findGoal(project.goalId)"
      />
    </ul>
  </AppSection>
</template>

<style>
.mv-today-projects {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
