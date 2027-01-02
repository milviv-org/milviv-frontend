<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed } from 'vue'

import { formatDate, formatMoment } from '@/shared/text/dates'
import { AppBadge } from '@/shared/ui'

import type { GoalRef } from '../../domain/parents'
import { countedTasks, type Progress } from '../../domain/progress'
import type { Project } from '../../domain/project'
import DifficultyBadge from '../DifficultyBadge.vue'
import EarnedPoints from '../EarnedPoints.vue'
import { activeTasks, cancelledTasks, completedTasks, overdueTasks } from '../progress-text'
import WorkProgress from '../WorkProgress.vue'
import { PROJECT_STATUS } from './project-status'
import ProjectCounts from './ProjectCounts.vue'

/** Сводка: на десктопе подробная и сбоку, на телефоне короткая — остальное есть под заголовком. */
const { project, progress } = defineProps<{
  project: Project
  progress: Progress
  goal: GoalRef | null
}>()

const isDesktop = useMediaQuery('(width >= 1024px)')
const status = computed(() => PROJECT_STATUS[project.status])
const hasTasks = computed(() => countedTasks(progress) > 0)
</script>

<template>
  <aside class="mv-summary" aria-label="Сводка проекта">
    <WorkProgress v-if="hasTasks" :progress />
    <p class="mv-work-card__note">
      {{
        hasTasks
          ? 'Сложность — средняя по задачам. Отменённые задачи не учитываются.'
          : 'Сложность и прогресс появятся с первой задачей.'
      }}
    </p>
    <dl v-if="isDesktop" class="mv-summary__list">
      <dt>Статус</dt>
      <dd>
        <AppBadge :tone="status.tone">{{ status.name }}</AppBadge>
        <span v-if="project.completedAt" class="mv-work-card__note">
          {{ formatMoment(project.completedAt) }}
        </span>
      </dd>
      <template v-if="project.difficulty">
        <dt>Сложность</dt>
        <dd><DifficultyBadge :difficulty="project.difficulty" /></dd>
      </template>
      <dt>Срок</dt>
      <dd>{{ project.deadline ? formatDate(project.deadline) : 'Без срока' }}</dd>
      <dt>Цель</dt>
      <dd>
        <RouterLink v-if="goal" :to="{ name: 'goal', params: { id: goal.id } }">
          {{ goal.title }}
        </RouterLink>
        <template v-else>Без цели</template>
      </dd>
      <dt>Задачи</dt>
      <dd class="mv-summary__tasks">
        <span>{{ activeTasks(progress.active) }}</span>
        <span>{{ completedTasks(progress.completed) }}</span>
        <span v-if="progress.overdue" data-overdue>{{ overdueTasks(progress.overdue) }}</span>
        <span v-if="progress.cancelled" class="mv-muted">
          {{ cancelledTasks(progress.cancelled) }} — не в счёт
        </span>
      </dd>
      <dt>Заработано</dt>
      <dd><EarnedPoints :points="progress.pointsEarned" /></dd>
    </dl>
    <ProjectCounts v-else :progress />
  </aside>
</template>

<style>
.mv-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-summary__list {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  align-items: baseline;
  gap: 14px var(--space-3);
  margin: var(--space-3) 0 0;
}

.mv-summary__list dt {
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-summary__list dd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  margin: 0;
  overflow-wrap: anywhere;
}

.mv-summary__list .mv-summary__tasks {
  flex-direction: column;
  align-items: flex-start;
}

.mv-summary__tasks [data-overdue] {
  color: var(--color-danger);
}

@media (width >= 1024px) {
  .mv-summary {
    padding: var(--space-5);
  }
}
</style>
