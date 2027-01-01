<script setup lang="ts">
import IconRefresh from '~icons/lucide/refresh-cw'
import IconTriangleAlert from '~icons/lucide/triangle-alert'

import { AppButton, AppEmptyState } from '@/shared/ui'

const { address } = defineProps<{ address: string }>()

/** Полная загрузка, а не переход: после выпуска новой версии старых файлов на сервере уже нет. */
function retry() {
  location.assign(address)
}
</script>

<template>
  <AppEmptyState
    page
    tone="danger"
    role="alert"
    title="Что-то пошло не так"
    text="Не удалось загрузить данные. Обновите страницу — ваши задачи и баллы на месте."
  >
    <template #icon><IconTriangleAlert /></template>
    <AppButton variant="primary" @click="retry"><IconRefresh />Обновить</AppButton>
  </AppEmptyState>
</template>
