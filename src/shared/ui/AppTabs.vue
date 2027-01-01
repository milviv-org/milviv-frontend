<script setup lang="ts" generic="Value extends string">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'

import { findValue, type ChoiceOption } from './choice-option'

/** Фильтр одного списка: «Активные», «Выполненные». Для перехода между разделами есть меню. */
const { tabs } = defineProps<{
  tabs: readonly (ChoiceOption<Value> & { readonly count?: number })[]
  /** Имя группы для скринридера: «Задачи по статусу». */
  label: string
}>()

const model = defineModel<Value>({ required: true })

function onSelect(value: unknown) {
  model.value = findValue(tabs, value) ?? model.value
}
</script>

<template>
  <TabsRoot class="mv-tabs-root" :model-value="model" @update:model-value="onSelect">
    <TabsList class="mv-tabs" :aria-label="label">
      <TabsTrigger
        v-for="tab in tabs"
        :key="tab.value"
        class="mv-tab"
        :value="tab.value"
        :disabled="tab.disabled"
      >
        {{ tab.label }}
        <span v-if="tab.count !== undefined" class="mv-tab__count">{{ tab.count }}</span>
      </TabsTrigger>
    </TabsList>
    <TabsContent :value="model"><slot /></TabsContent>
  </TabsRoot>
</template>

<style>
/* Длинный ряд вкладок прокручивается внутри, а не растягивает страницу. */
.mv-tabs-root {
  min-width: 0;
}

.mv-tabs {
  display: flex;
  gap: var(--space-1);
  overflow-x: auto;
  box-shadow: inset 0 -1px var(--color-border);
  scrollbar-width: none;
}

.mv-tab {
  position: relative;
  flex: none;
  height: 40px;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: transparent;
  color: var(--color-text-muted);
  font: var(--font-body-strong);
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-standard),
    background-color var(--duration-fast) var(--ease-standard);
}

.mv-tab::after {
  position: absolute;
  right: var(--space-3);
  bottom: 0;
  left: var(--space-3);
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: var(--color-text);
  content: '';
  transform: scaleX(0);
  transition: transform var(--duration-base) var(--ease-standard);
}

.mv-tab:hover:enabled {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

/* Внутрь: ряд вкладок прокручивается и обрезал бы кольцо. */
.mv-tab:focus-visible {
  outline-offset: -2px;
}

.mv-tab[aria-selected='true'] {
  color: var(--color-text);
}

.mv-tab[aria-selected='true']::after {
  transform: none;
}

.mv-tab:disabled {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}

.mv-tab__count {
  margin-left: 6px;
  color: var(--color-text-muted);
  font: var(--font-caption);
  font-variant-numeric: tabular-nums;
}
</style>
