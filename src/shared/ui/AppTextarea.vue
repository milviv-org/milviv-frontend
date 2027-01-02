<script setup lang="ts">
import { computed } from 'vue'

import AppField from './AppField.vue'

/** `rows`, `placeholder`, `disabled` и другие атрибуты уходят на сам `<textarea>`. */
defineOptions({ inheritAttrs: false })

const { maxLength } = defineProps<{
  label: string
  hint?: string
  error?: string
  optional?: boolean
  /** Не даёт ввести больше и показывает счётчик. */
  maxLength?: number
}>()

const model = defineModel<string>({ required: true })

const counter = computed(() => maxLength && `${model.value.length} / ${maxLength}`)
</script>

<template>
  <AppField v-slot="{ control }" :label :hint :error :optional :counter="counter || undefined">
    <textarea
      v-model="model"
      class="mv-input mv-input--multiline"
      :maxlength="maxLength"
      v-bind="{ ...$attrs, ...control }"
    />
  </AppField>
</template>

<style>
.mv-input.mv-input--multiline {
  height: auto;
  min-height: 96px;
  padding: var(--space-2) var(--space-3);
  resize: vertical;
}
</style>
