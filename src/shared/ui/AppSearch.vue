<script setup lang="ts">
import { useTimeoutFn } from '@vueuse/core'
import { ref, useTemplateRef, watch } from 'vue'
import IconSearch from '~icons/lucide/search'

import AppClearButton from './AppClearButton.vue'
import AppField from './AppField.vue'

/** Поиск по списку. Запрос уходит, когда пользователь перестал печатать, или сразу по Enter. */
const { label } = defineProps<{ label: string; placeholder?: string; maxLength?: number }>()

/** Запрос без пробелов по краям; `null` — не ищем. */
const model = defineModel<string | null>({ required: true })

const TYPING_PAUSE_MS = 300

const text = ref(model.value ?? '')
const input = useTemplateRef('input')
let sent = model.value

function send() {
  pause.stop()
  sent = text.value.trim() || null
  if (sent !== model.value) model.value = sent
}
const pause = useTimeoutFn(send, TYPING_PAUSE_MS, { immediate: false })

// Своё же значение пропускаем: пока оно возвращалось, пользователь мог допечатать.
watch(model, (value) => {
  if (value === sent) return
  pause.stop()
  sent = value
  text.value = value ?? ''
})

function clear() {
  text.value = ''
  send()
  input.value?.focus()
}
</script>

<template>
  <AppField class="mv-search" :label hide-label>
    <template #default="{ control }">
      <IconSearch class="mv-search__icon" />
      <input
        ref="input"
        v-model="text"
        class="mv-input"
        type="search"
        enterkeyhint="search"
        autocomplete="off"
        :placeholder
        :maxlength="maxLength"
        v-bind="control"
        @input="pause.start()"
        @keydown.enter.prevent="send"
      />
      <AppClearButton v-if="text" :label @click="clear" />
    </template>
  </AppField>
</template>

<style>
.mv-search__icon {
  position: absolute;
  top: 50%;
  left: var(--space-3);
  color: var(--color-text-muted);
  pointer-events: none;
  transform: translateY(-50%);
}

.mv-search .mv-input {
  padding-right: 40px;
  padding-left: 36px;
}

/* Крестик браузера: у нас свой. */
.mv-search .mv-input::-webkit-search-cancel-button {
  display: none;
}
</style>
