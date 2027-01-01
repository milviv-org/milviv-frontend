<script setup lang="ts">
import { useTemplateRef } from 'vue'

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

/** Ссылка после текста ошибки: «Этот email уже зарегистрирован. Войти». */
defineSlots<{ 'error-action'?(): unknown }>()

const input = useTemplateRef('input')
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <AppField :label :hint :error :optional>
    <template #default="{ control }">
      <input ref="input" v-model="model" class="mv-input" v-bind="{ ...$attrs, ...control }" />
    </template>
    <template #error-action><slot name="error-action" /></template>
  </AppField>
</template>
