<script setup lang="ts">
import AppField from './AppField.vue'

/** `type`, `placeholder`, `disabled`, `autocomplete` и другие атрибуты уходят на сам `<input>`. */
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
    <input v-model="model" class="mv-input" v-bind="{ ...$attrs, ...control }" />
  </AppField>
</template>
