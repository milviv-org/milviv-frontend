<script setup lang="ts">
import { formatMoment } from '@/shared/text/dates'

import type { Answer } from '../domain/task-reflection'

defineProps<{ answer: Answer }>()
</script>

<template>
  <article class="mv-answer">
    <h3 class="mv-answer__question">{{ answer.question }}</h3>
    <p class="mv-answer__text">{{ answer.text }}</p>
    <p class="mv-answer__date">Ответ от {{ formatMoment(answer.createdAt) }}</p>
  </article>
</template>

<style>
.mv-answer {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  overflow-wrap: anywhere;
}

.mv-answer__question {
  font: var(--font-label);
}

.mv-answer__text {
  white-space: pre-line;
}

.mv-answer__date {
  color: var(--color-text-muted);
  font: var(--font-small);
}
</style>
