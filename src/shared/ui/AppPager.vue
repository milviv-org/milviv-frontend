<script setup lang="ts">
import IconLeft from '~icons/lucide/chevron-left'
import IconRight from '~icons/lucide/chevron-right'

import AppIconButton from './AppIconButton.vue'

/** Страницы списка. Общего числа API не сообщает, поэтому только «назад» и «вперёд». */
defineProps<{ hasNext: boolean }>()

const page = defineModel<number>({ required: true })
</script>

<template>
  <nav v-if="page > 1 || hasNext" class="mv-pager" aria-label="Страницы списка">
    <AppIconButton
      label="Предыдущая страница"
      :tooltip="false"
      :disabled="page === 1"
      @click="page--"
    >
      <IconLeft />
    </AppIconButton>
    <span class="mv-pager__page" aria-live="polite">Страница {{ page }}</span>
    <AppIconButton label="Следующая страница" :tooltip="false" :disabled="!hasNext" @click="page++">
      <IconRight />
    </AppIconButton>
  </nav>
</template>

<style>
.mv-pager {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

.mv-pager__page {
  color: var(--color-text-muted);
  font: var(--font-small);
  font-variant-numeric: tabular-nums;
}
</style>
