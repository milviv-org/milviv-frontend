<script setup lang="ts" generic="Value extends string">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'

import { findValue, type ChoiceOption } from './choice-option'

/** Выбор из 2–4 вариантов, которые видны сразу: «День», «Неделя», «Месяц». */
const { options } = defineProps<{
  options: readonly ChoiceOption<Value>[]
  /** Имя группы для скринридера: «Период». */
  label: string
}>()

const model = defineModel<Value>({ required: true })

function onSelect(value: unknown) {
  model.value = findValue(options, value) ?? model.value
}
</script>

<template>
  <RadioGroupRoot
    class="mv-segmented"
    orientation="horizontal"
    :model-value="model"
    :aria-label="label"
    @update:model-value="onSelect"
  >
    <RadioGroupItem
      v-for="option in options"
      :key="option.value"
      class="mv-segmented__item"
      :value="option.value"
      :disabled="option.disabled"
    >
      {{ option.label }}
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

<style>
.mv-segmented {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-md);
  background: var(--color-surface-hover);
}

.mv-segmented__item {
  height: 30px;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--color-text-muted);
  font: var(--font-label);
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard);
}

.mv-segmented__item:hover:enabled {
  color: var(--color-text);
}

.mv-segmented__item[data-state='checked'] {
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
  color: var(--color-text);
}

[data-theme='dark'] .mv-segmented__item[data-state='checked'] {
  background: var(--color-surface-active);
}

.mv-segmented__item:disabled {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}
</style>
