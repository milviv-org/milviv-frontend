<script setup lang="ts">
import { computed } from 'vue'
import IconFolder from '~icons/lucide/folder-kanban'

import { AppBadge } from '@/shared/ui'

import { countedTasks, type GoalProgress } from '../../domain/progress'
import EarnedPoints from '../EarnedPoints.vue'
import { projectCount } from '../progress-text'
import WorkProgress from '../WorkProgress.vue'

/** Прогресс, число проектов и баллы: одинаково в карточке и на странице цели. */
const { progress } = defineProps<{ progress: GoalProgress }>()
const hasTasks = computed(() => countedTasks(progress) > 0)
</script>

<template>
  <WorkProgress v-if="hasTasks" :progress />
  <div v-else class="mv-goal-empty">
    <AppBadge>Нет задач</AppBadge>
    <span class="mv-work-card__note">Прогресс появится с первой задачей.</span>
  </div>
  <div class="mv-work-counts">
    <span><IconFolder />{{ projectCount(progress.projects) }}</span>
    <EarnedPoints :points="progress.pointsEarned" />
  </div>
</template>

<style src="../card-grid.css"></style>

<style>
.mv-goal-empty {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
</style>
