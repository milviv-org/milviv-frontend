<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'

import AppDialog from './AppDialog.vue'
import AppDrawer from './AppDrawer.vue'

/** Форма поверх страницы: окно на десктопе, панель снизу на телефоне и планшете. */
defineProps<{
  title: string
  /** Не даёт закрыть форму, пока данные сохраняются. */
  locked?: boolean
}>()

const open = defineModel<boolean>('open', { required: true })

defineSlots<{
  default(): unknown
  footer(): unknown
}>()

const isDesktop = useMediaQuery('(width >= 1024px)')
</script>

<template>
  <!-- При повороте экрана содержимое создаётся заново: введённое хранит родитель. -->
  <component :is="isDesktop ? AppDialog : AppDrawer" v-model:open="open" :title :locked>
    <slot />
    <template #footer><slot name="footer" /></template>
  </component>
</template>
