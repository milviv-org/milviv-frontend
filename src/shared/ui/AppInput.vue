<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'

import AppField from './AppField.vue'

/** `type`, `placeholder`, `disabled`, `autocomplete` и другие атрибуты уходят на сам `<input>`. */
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

/** Ссылка после текста ошибки: «Этот email уже зарегистрирован. Войти». */
defineSlots<{
  'error-action'?(): unknown
  /** Маленькая кнопка внутри поля справа. */
  trail?(): unknown
}>()

const counter = computed(() => maxLength && `${model.value.length} / ${maxLength}`)

const input = useTemplateRef('input')
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <AppField :label :hint :error :optional :counter="counter || undefined">
    <template #default="{ control }">
      <input
        ref="input"
        v-model="model"
        class="mv-input"
        :maxlength="maxLength"
        v-bind="{ ...$attrs, ...control }"
      />
      <span v-if="$slots.trail" class="mv-control__trail"><slot name="trail" /></span>
    </template>
    <template #error-action><slot name="error-action" /></template>
  </AppField>
</template>

<style>
.mv-control__trail {
  position: absolute;
  top: 50%;
  right: 4px;
  transform: translateY(-50%);
}

.mv-input:has(+ .mv-control__trail) {
  padding-right: 44px;
}
</style>
