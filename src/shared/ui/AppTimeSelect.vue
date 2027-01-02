<script setup lang="ts">
import { computed } from 'vue'

import AppSelect from './AppSelect.vue'

/** Выбор времени `HH:MM` с шагом 15 минут. */
defineProps<{ label: string; hint?: string; error?: string; hideLabel?: boolean }>()

const model = defineModel<string>({ required: true })

const pad = (value: number) => String(value).padStart(2, '0')
const QUARTERS = Array.from(
  { length: 96 },
  (_, index) => `${pad(Math.floor(index / 4))}:${pad((index % 4) * 15)}`,
)

/** Время могли задать не здесь, поэтому «09:10» тоже должно быть в списке. */
const options = computed(() =>
  [...new Set([...QUARTERS, model.value])].sort().map((value) => ({ value, label: value })),
)

function onSelect(value: string | null) {
  model.value = value ?? model.value
}
</script>

<template>
  <AppSelect
    :model-value="model"
    :label
    :hint
    :error
    :hide-label
    :options
    @update:model-value="onSelect"
  />
</template>
