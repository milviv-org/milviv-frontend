<script setup lang="ts">
import IconQuestion from '~icons/lucide/message-circle-question-mark'

import { AppBadge } from '@/shared/ui'

import type { Question } from '../domain/question'

defineProps<{ questions: readonly Question[] }>()
</script>

<template>
  <ul class="mv-questions" aria-label="Вопросы задачи">
    <li v-for="question in questions" :key="question.id">
      <IconQuestion />
      <span class="mv-questions__text">{{ question.text }}</span>
      <AppBadge v-if="!question.isStandard">Мой вопрос</AppBadge>
    </li>
  </ul>
</template>

<style>
.mv-questions {
  --mv-icon-size: 20px;

  margin: 0;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}

.mv-questions > li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 10px 0;
}

.mv-questions .mv-icon {
  color: var(--color-text-muted);
}

.mv-questions__text {
  flex: 1;
  overflow-wrap: anywhere;
}
</style>
