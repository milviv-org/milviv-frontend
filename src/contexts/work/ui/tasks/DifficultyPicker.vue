<script setup lang="ts">
import { AppDifficultyBadge } from '@/shared/ui'
import { useId } from 'vue'

import { countOf } from '@/shared/text/number'

import { DIFFICULTIES, type Difficulty } from '@/shared/kernel/difficulty'
import { defaultPoints } from '../../domain/difficulty'

const model = defineModel<Difficulty>({ required: true })

const name = useId()
const pointsText = (difficulty: Difficulty) =>
  countOf(defaultPoints(difficulty), ['балл', 'балла', 'баллов'])
</script>

<template>
  <fieldset class="mv-levels">
    <legend class="mv-field__label">Сложность</legend>
    <label v-for="level in DIFFICULTIES" :key="level" class="mv-levels__item" :data-level="level">
      <input v-model="model" type="radio" :name :value="level" class="mv-sr-only" />
      <AppDifficultyBadge :difficulty="level" />
      <span class="mv-small mv-muted">{{ pointsText(level) }}</span>
    </label>
  </fieldset>
</template>

<style>
.mv-levels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.mv-levels legend {
  margin-bottom: 6px;
  padding: 0;
}

.mv-levels__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard);
}

.mv-levels__item:hover {
  background: var(--color-surface-hover);
}

.mv-levels__item:has(:checked) {
  border-color: var(--mv-level);
  background: var(--mv-level-soft);
  box-shadow: inset 0 0 0 1px var(--mv-level);
}

.mv-levels__item:has(:focus-visible) {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

@media (width >= 768px) {
  .mv-levels {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
