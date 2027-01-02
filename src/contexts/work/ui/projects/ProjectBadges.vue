<script setup lang="ts">
import { computed } from 'vue'
import IconTarget from '~icons/lucide/target'

import { AppBadge } from '@/shared/ui'

import type { GoalRef } from '../../domain/parents'
import type { Project } from '../../domain/project'
import DifficultyBadge from '../DifficultyBadge.vue'
import { PROJECT_STATUS } from './project-status'
import ProjectDue from './ProjectDue.vue'

const { project } = defineProps<{ project: Project; goal: GoalRef | null }>()
const status = computed(() => PROJECT_STATUS[project.status])
</script>

<template>
  <div class="mv-project-badges">
    <AppBadge :tone="status.tone">{{ status.name }}</AppBadge>
    <DifficultyBadge v-if="project.difficulty" :difficulty="project.difficulty" />
    <ProjectDue :project />
    <span v-if="goal" class="mv-project-due">
      <IconTarget />
      <RouterLink :to="{ name: 'goal', params: { id: goal.id } }">{{ goal.title }}</RouterLink>
    </span>
  </div>
</template>

<style>
.mv-project-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
}
</style>
