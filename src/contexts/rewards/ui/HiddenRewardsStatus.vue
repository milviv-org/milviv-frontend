<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import IconLock from '~icons/lucide/lock'
import IconLockOpen from '~icons/lucide/lock-open'

import { AppButton } from '@/shared/ui'

/** Признак того, что скрытые награды сейчас видны всем, кто смотрит на экран. */
const emit = defineEmits<{ close: [] }>()

const isPhone = useMediaQuery('(width < 768px)')
</script>

<template>
  <div class="mv-hidden-status" role="status">
    <IconLockOpen />
    <span>
      Скрытые награды открыты{{ isPhone ? '' : ' · закроются через 5 минут без действий' }}
    </span>
    <AppButton
      variant="ghost"
      size="sm"
      aria-label="Закрыть скрытые награды"
      @click="emit('close')"
    >
      <IconLock />Закрыть
    </AppButton>
  </div>
</template>

<style>
.mv-hidden-status {
  --mv-icon-size: 16px;

  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  padding-left: var(--space-1);
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-hidden-status > span {
  flex: 1;
}

.mv-hidden-status > .mv-icon {
  color: var(--color-text);
}
</style>
