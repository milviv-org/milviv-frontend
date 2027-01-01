<script setup lang="ts">
import IconRefresh from '~icons/lucide/refresh-cw'
import IconTriangleAlert from '~icons/lucide/triangle-alert'

import { errorText } from '../text/error-text'
import AppButton from './AppButton.vue'
import AppEmptyState from './AppEmptyState.vue'

/** Вместо содержимого, которое не загрузилось. */
defineProps<{ error: unknown }>()
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <AppEmptyState tone="danger" role="alert" title="Не удалось загрузить" :text="errorText(error)">
    <template #icon><IconTriangleAlert /></template>
    <AppButton @click="emit('retry')"><IconRefresh />Повторить</AppButton>
  </AppEmptyState>
</template>
