<script setup lang="ts">
import { AppCheckbox } from '@/shared/ui'

import type { Question } from '../domain/question'

defineProps<{ title: string; questions: readonly Question[]; disabled: boolean }>()

/** Идентификаторы выбранных вопросов — общий набор для всех групп. */
const chosen = defineModel<readonly string[]>({ required: true })

function choose(id: string, isChosen: boolean) {
  const others = chosen.value.filter((other) => other !== id)
  chosen.value = isChosen ? [...others, id] : others
}
</script>

<template>
  <fieldset class="mv-choices" :disabled>
    <legend class="mv-choices__title">{{ title }}</legend>
    <AppCheckbox
      v-for="question in questions"
      :key="question.id"
      :model-value="chosen.includes(question.id)"
      :label="question.text"
      :disabled
      @update:model-value="choose(question.id, $event)"
    />
  </fieldset>
</template>

<style>
.mv-choices {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  overflow-wrap: anywhere;
}

.mv-choices__title {
  margin-bottom: 10px;
  padding: 0;
  color: var(--color-text-muted);
  font: var(--font-label);
}
</style>
