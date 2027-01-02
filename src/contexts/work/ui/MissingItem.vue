<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import IconSearchX from '~icons/lucide/search-x'

import { AppButton, AppEmptyState } from '@/shared/ui'

/** Вместо страницы проекта или цели, которых больше нет. */
defineProps<{ title: string; action: string; to: RouteLocationRaw }>()
</script>

<template>
  <AppEmptyState page :title text="Возможно, удалили в другом месте или в адресе ошибка.">
    <template #icon><IconSearchX /></template>
    <AppButton :to>{{ action }}</AppButton>
  </AppEmptyState>
</template>
