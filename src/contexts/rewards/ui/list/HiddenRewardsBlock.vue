<script setup lang="ts">
import IconLock from '~icons/lucide/lock'
import IconLockOpen from '~icons/lucide/lock-open'
import IconSettings from '~icons/lucide/settings'

import { AppButton } from '@/shared/ui'

/** Скрытые награды закрыты. Сколько их и есть ли они вообще, не говорим: этого не знает и клиент. */
defineProps<{ isPasswordSet: boolean }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <section class="mv-hidden-rewards" aria-labelledby="hidden-rewards-title">
    <span class="mv-reward__icon" data-hidden aria-hidden="true"><IconLock /></span>
    <div>
      <h3 id="hidden-rewards-title">Скрытые награды</h3>
      <p class="mv-small mv-muted">
        {{
          isPasswordSet
            ? 'Откройте паролем, чтобы увидеть.'
            : 'Задайте пароль, чтобы прятать награды от чужих глаз.'
        }}
      </p>
    </div>
    <AppButton v-if="isPasswordSet" @click="emit('open')"><IconLockOpen />Открыть</AppButton>
    <AppButton v-else :to="{ name: 'hidden-rewards' }">
      <IconSettings />Задать пароль в Настройках
    </AppButton>
  </section>
</template>

<style src="./reward-card.css"></style>

<style>
.mv-hidden-rewards {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) 14px;
  padding: var(--space-4);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
}

.mv-hidden-rewards > div {
  flex: 1;
}

.mv-hidden-rewards h3 {
  font: var(--font-body-strong);
}

@media (width < 768px) {
  .mv-hidden-rewards > .mv-btn {
    width: 100%;
  }
}
</style>
