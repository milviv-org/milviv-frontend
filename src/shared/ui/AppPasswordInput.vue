<script setup lang="ts">
import { ref } from 'vue'
import IconEye from '~icons/lucide/eye'
import IconEyeOff from '~icons/lucide/eye-off'

import AppIconButton from './AppIconButton.vue'
import AppInput from './AppInput.vue'

/** Новый пароль, который вводят один раз: его можно показать и проверить. Остальное — как у AppInput. */
defineProps<{ label: string }>()
const model = defineModel<string>({ required: true })

const isVisible = ref(false)
</script>

<template>
  <AppInput v-model="model" :label :type="isVisible ? 'text' : 'password'">
    <template #trail>
      <AppIconButton
        :label="isVisible ? 'Скрыть пароль' : 'Показать пароль'"
        size="sm"
        :tooltip="false"
        @click="isVisible = !isVisible"
      >
        <component :is="isVisible ? IconEyeOff : IconEye" />
      </AppIconButton>
    </template>
  </AppInput>
</template>
