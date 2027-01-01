<script setup lang="ts">
import AppField from './AppField.vue'

/** `rows`, `placeholder`, `disabled` и другие атрибуты уходят на сам `<textarea>`. */
defineOptions({ inheritAttrs: false })

defineProps<{
  label: string
  hint?: string
  error?: string
  optional?: boolean
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <AppField v-slot="{ control }" :label :hint :error :optional>
    <textarea
      v-model="model"
      class="mv-input mv-input--multiline"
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
