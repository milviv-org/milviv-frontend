<script setup lang="ts">
import { useOnline } from '@vueuse/core'
import IconWifiOff from '~icons/lucide/wifi-off'

const isOnline = useOnline()
</script>

<template>
  <!-- Пустой role="status" остаётся в разметке: иначе скринридер пропустит появление текста. -->
  <div role="status">
    <p v-if="!isOnline" class="mv-offline"><IconWifiOff />Нет подключения. Проверяем связь…</p>
  </div>
</template>

<style>
.mv-offline {
  --mv-icon-size: 16px;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: 36px;
  padding: 0 var(--space-4);
  background: var(--color-warning-soft);
  color: var(--color-warning);
  font: var(--font-label);
}
</style>
