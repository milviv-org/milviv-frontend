<script setup lang="ts" generic="Value extends string">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'

import AppField from './AppField.vue'

/** Выбор нескольких коротких вариантов, которые видны сразу: дни недели. */
const { options } = defineProps<{
  /** `name` — полное название для скринридера: «понедельник». */
  options: readonly { readonly value: Value; readonly label: string; readonly name: string }[]
  label: string
  hint?: string
  error?: string
}>()

const model = defineModel<readonly Value[]>({ required: true })

/** Порядок всегда как в `options`, а не как нажимали. */
function onSelect(selected: unknown) {
  if (!Array.isArray(selected)) return
  model.value = options.map(({ value }) => value).filter((value) => selected.includes(value))
}
</script>

<template>
  <AppField v-slot="{ control }" :label :hint :error>
    <ToggleGroupRoot
      class="mv-toggles"
      type="multiple"
      :model-value="[...model]"
      :aria-label="label"
      v-bind="control"
      @update:model-value="onSelect"
    >
      <ToggleGroupItem
        v-for="option in options"
        :key="option.value"
        class="mv-chip"
        :value="option.value"
        :aria-label="option.name"
      >
        {{ option.label }}
      </ToggleGroupItem>
    </ToggleGroupRoot>
  </AppField>
</template>

<style src="./chip.css"></style>

<style>
.mv-toggles {
  display: flex;
  gap: 6px;
}

.mv-toggles .mv-chip {
  flex: 1;
  height: var(--control-md);
  max-width: 48px;
  padding: 0;
}

@media (width < 768px) {
  .mv-toggles .mv-chip {
    height: var(--touch-target);
  }
}
</style>
