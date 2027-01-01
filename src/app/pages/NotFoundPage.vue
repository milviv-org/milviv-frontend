<script setup lang="ts">
import IconCompass from '~icons/lucide/compass'
import IconSun from '~icons/lucide/sun'

import { AppButton, AppEmptyState } from '@/shared/ui'
</script>

<template>
  <AppEmptyState
    page
    title="Страница не найдена"
    text="Возможно, ссылка устарела или в адресе опечатка."
  >
    <template #icon><IconCompass /></template>
    <AppButton variant="primary" :to="{ name: 'today' }"><IconSun />Перейти в «Сегодня»</AppButton>
  </AppEmptyState>
</template>
