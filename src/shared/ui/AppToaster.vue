<script setup lang="ts">
import {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
} from 'reka-ui'
import IconCircleAlert from '~icons/lucide/circle-alert'
import IconCircleCheck from '~icons/lucide/circle-check'
import IconInfo from '~icons/lucide/info'
import IconX from '~icons/lucide/x'

import AppButton from './AppButton.vue'
import AppIconButton from './AppIconButton.vue'
import { toast, toastDuration } from './toast'

const ICONS = { success: IconCircleCheck, error: IconCircleAlert, info: IconInfo }

function onOpenChange(id: number, open: boolean) {
  if (!open) toast.close(id)
}
</script>

<template>
  <ToastProvider label="Уведомление">
    <!-- foreground: скринридер объявляет ошибку сразу, остальное — когда договорит. -->
    <ToastRoot
      v-for="item in toast.items.value"
      :key="item.id"
      class="mv-toast"
      :class="`mv-toast--${item.kind}`"
      :open="item.isOpen"
      :duration="toastDuration(item)"
      :type="item.kind === 'error' ? 'foreground' : 'background'"
      @update:open="onOpenChange(item.id, $event)"
    >
      <component :is="ICONS[item.kind]" />
      <div>
        <ToastTitle class="mv-toast__title">{{ item.title }}</ToastTitle>
        <ToastDescription v-if="item.text" class="mv-toast__text">{{ item.text }}</ToastDescription>
        <ToastAction v-if="item.action" :alt-text="item.action.label" as-child>
          <AppButton class="mv-toast__action" size="sm" @click="item.action.onSelect">
            {{ item.action.label }}
          </AppButton>
        </ToastAction>
      </div>
      <ToastClose as-child>
        <AppIconButton class="mv-toast__close" label="Закрыть" size="sm" :tooltip="false">
          <IconX />
        </AppIconButton>
      </ToastClose>
    </ToastRoot>
    <ToastViewport class="mv-toasts" label="Уведомления ({hotkey})" />
  </ToastProvider>
</template>

<style>
.mv-toasts {
  position: fixed;
  right: var(--space-4);
  bottom: calc(var(--tabbar-height) + var(--space-3) + env(safe-area-inset-bottom));
  left: var(--space-4);
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.mv-toast {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: start;
  gap: var(--space-3);
  width: min(380px, 100%);
  padding: var(--space-3) var(--space-3) var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface-raised);
  box-shadow:
    var(--shadow-2),
    0 0 0 1px var(--color-border);
  animation: mv-toast-in var(--duration-base) var(--ease-enter);
}

.mv-toast[data-state='closed'] {
  animation: mv-fade-out var(--duration-fast) var(--ease-exit) forwards;
}

.mv-toast[data-swipe='move'] {
  transform: translateX(var(--reka-toast-swipe-move-x));
}

.mv-toast > .mv-icon {
  margin-top: 2px;
}

.mv-toast--success > .mv-icon {
  color: var(--color-success);
}

.mv-toast--error > .mv-icon {
  color: var(--color-danger);
}

.mv-toast--info > .mv-icon {
  color: var(--color-accent);
}

.mv-toast__title {
  font: var(--font-body-strong);
}

.mv-toast__text {
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-toast__action {
  margin-top: 6px;
}

.mv-toast__close {
  margin: -4px -4px 0 0;
}

@keyframes mv-toast-in {
  from {
    opacity: 0;
    transform: translateY(calc(8px * var(--mv-motion))) scale(calc(1 - 0.02 * var(--mv-motion)));
  }
}

@media (width >= 1024px) {
  .mv-toasts {
    right: var(--space-6);
    bottom: var(--space-6);
    left: auto;
    width: 380px;
  }
}
</style>
