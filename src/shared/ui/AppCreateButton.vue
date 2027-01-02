<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'

import AppButton from './AppButton.vue'
import AppIconButton from './AppIconButton.vue'

/** Создание из заголовка страницы. На телефоне — только значок: рядом висит «Создать задачу». */
defineProps<{ label: string }>()
const emit = defineEmits<{ click: [] }>()
defineSlots<{ default(): unknown }>()

const isDesktop = useMediaQuery('(width >= 1024px)')
</script>

<template>
  <AppButton v-if="isDesktop" variant="primary" @click="emit('click')">
    <slot />{{ label }}
  </AppButton>
  <AppIconButton v-else :label variant="secondary" :tooltip="false" @click="emit('click')">
    <slot />
  </AppIconButton>
</template>
