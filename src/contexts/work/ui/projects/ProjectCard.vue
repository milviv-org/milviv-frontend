<script setup lang="ts">
import { computed } from 'vue'
import IconTarget from '~icons/lucide/target'

import { AppBadge } from '@/shared/ui'

import type { GoalRef } from '../../domain/parents'
import { countedTasks, type Progress } from '../../domain/progress'
import type { Project } from '../../domain/project'
import { isOpen } from '../../domain/status'
import DifficultyBadge from '../DifficultyBadge.vue'
import WorkProgress from '../WorkProgress.vue'
import { PROJECT_STATUS } from './project-status'
import ProjectCounts from './ProjectCounts.vue'
import ProjectDue from './ProjectDue.vue'

const { project, progress } = defineProps<{
  project: Project
  progress: Progress
  goal: GoalRef | null
}>()

const status = computed(() => PROJECT_STATUS[project.status])
const hasTasks = computed(() => countedTasks(progress) > 0)
</script>

<template>
  <li>
    <RouterLink
      class="mv-work-card mv-project-card"
      :data-status="project.status"
      :to="{ name: 'project', params: { id: project.id } }"
    >
      <div v-if="goal || !isOpen(project)" class="mv-project-card__top">
        <span v-if="goal" class="mv-project-card__goal"><IconTarget />{{ goal.title }}</span>
        <AppBadge v-if="!isOpen(project)" :tone="status.tone">{{ status.name }}</AppBadge>
      </div>
      <h3 class="mv-work-card__title">{{ project.title }}</h3>
      <div class="mv-project-card__meta">
        <ProjectDue :project />
        <DifficultyBadge v-if="project.difficulty" :difficulty="project.difficulty" />
        <AppBadge v-if="!hasTasks">Нет задач</AppBadge>
      </div>
      <template v-if="hasTasks">
        <WorkProgress :progress />
        <ProjectCounts :progress />
      </template>
      <p v-else class="mv-work-card__note">Сложность и прогресс появятся с первой задачей.</p>
    </RouterLink>
  </li>
</template>

<style src="../card-grid.css"></style>

<style>
.mv-project-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-height: 22px;
}

.mv-project-card__goal {
  --mv-icon-size: 14px;

  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-muted);
  font: var(--font-caption);
  overflow-wrap: anywhere;
}

.mv-project-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
}

.mv-project-card[data-status='CANCELLED'] :is(.mv-work-card__title, strong) {
  color: var(--color-text-muted);
}

.mv-project-card[data-status='CANCELLED'] .mv-progress__fill {
  background: var(--color-border-strong);
}
</style>
