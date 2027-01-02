<script setup lang="ts">
import { useId } from 'vue'

import { AppIconTile, AppSwitch } from '@/shared/ui'

/** Главный выключатель раздела: иконка, название и что сейчас происходит. */
defineProps<{ title: string; hint: string; disabled?: boolean }>()
defineSlots<{ icon(): unknown }>()

const model = defineModel<boolean>({ required: true })

const hintId = useId()
</script>

<template>
  <div class="mv-setting-switch">
    <AppIconTile><slot name="icon" /></AppIconTile>
    <div>
      <div class="mv-setting-switch__title" aria-hidden="true">{{ title }}</div>
      <p :id="hintId" class="mv-small mv-muted" aria-live="polite">{{ hint }}</p>
    </div>
    <AppSwitch v-model="model" :label="title" :described-by="hintId" :disabled hide-label />
  </div>
</template>

<style>
.mv-setting-switch {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
}

.mv-setting-switch > div {
  flex: 1;
  min-width: 0;
}

.mv-setting-switch__title {
  font: var(--font-body-strong);
}

@media (width < 768px) {
  .mv-setting-switch {
    padding: var(--space-3) var(--space-4);
  }
}
</style>
