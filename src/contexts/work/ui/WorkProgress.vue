<script setup lang="ts">
import { computed } from 'vue'
import IconCheck from '~icons/lucide/check'

import { AppProgress } from '@/shared/ui'

import { countedTasks, type Progress } from '../domain/progress'
import { outOfTasks } from './progress-text'

/** «6 из 9 задач», процент и полоса. Если задач нет, вместо этого показывают текст. */
const { progress } = defineProps<{ progress: Progress }>()

const total = computed(() => countedTasks(progress))
</script>

<template>
  <div class="mv-work-progress">
    <div class="mv-work-progress__row">
      <span
        ><strong>{{ progress.completed }}</strong> {{ outOfTasks(total) }}</span
      >
      <span v-if="progress.percent === 100" class="mv-work-progress__done"
        ><IconCheck />Готово</span
      >
      <span v-else>{{ progress.percent }}%</span>
    </div>
    <AppProgress :done="progress.completed" :total label="Выполнено задач" />
  </div>
</template>

<style>
.mv-work-progress {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mv-work-progress__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  color: var(--color-text-muted);
  font: var(--font-small);
  font-variant-numeric: tabular-nums;
}

.mv-work-progress__row strong {
  color: var(--color-text);
  font-weight: 700;
}

.mv-work-progress__done {
  --mv-icon-size: 16px;

  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-success);
  font-weight: 600;
}
</style>
