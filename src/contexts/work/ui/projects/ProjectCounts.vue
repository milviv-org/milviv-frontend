<script setup lang="ts">
import IconCircle from '~icons/lucide/circle'
import IconCheck from '~icons/lucide/circle-check'
import IconClock from '~icons/lucide/clock'

import type { Progress } from '../../domain/progress'
import EarnedPoints from '../EarnedPoints.vue'
import { activeTasks, completedTasks, overdueTasks } from '../progress-text'

defineProps<{ progress: Progress }>()
</script>

<template>
  <div class="mv-work-counts">
    <span><IconCircle />{{ activeTasks(progress.active) }}</span>
    <span><IconCheck />{{ completedTasks(progress.completed) }}</span>
    <span v-if="progress.overdue" data-overdue
      ><IconClock />{{ overdueTasks(progress.overdue) }}</span
    >
    <EarnedPoints :points="progress.pointsEarned" />
  </div>
</template>

<style src="../card-grid.css"></style>
