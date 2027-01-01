<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

import AppSpinner from './AppSpinner.vue'

const {
  variant = 'secondary',
  size = 'md',
  loading,
  to,
} = defineProps<{
  /** `primary` — одно главное действие на экране, `danger` — только внутри AppConfirm. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  /** Ширина не меняется, нажатия не проходят, фокус остаётся на кнопке. */
  loading?: boolean
  block?: boolean
  /** Квадратная кнопка для одной иконки. Обычно нужна AppIconButton. */
  square?: boolean
  /** Адрес внутри приложения: кнопка становится ссылкой. */
  to?: RouteLocationRaw
}>()

const emit = defineEmits<{ click: [event: MouseEvent] }>()

function onClick(event: MouseEvent) {
  if (loading) event.preventDefault()
  else emit('click', event)
}
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    v-bind="to ? { to } : { type: 'button' }"
    class="mv-btn"
    :class="[
      `mv-btn--${variant}`,
      `mv-btn--${size}`,
      { 'mv-btn--block': block, 'mv-btn--icon': square },
    ]"
    :aria-busy="loading || undefined"
    @click="onClick"
  >
    <AppSpinner v-if="loading" class="mv-btn__spinner" :size />
    <span class="mv-btn__content"><slot /></span>
  </component>
</template>

<style>
.mv-btn {
  --mv-btn-h: var(--control-md);

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--mv-btn-h);
  height: var(--mv-btn-h);
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-md);
  font: var(--font-body-strong);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    transform var(--duration-fast) var(--ease-standard);
}

.mv-btn__content {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.mv-btn--sm {
  --mv-btn-h: var(--control-sm);
  --mv-icon-size: 16px;

  padding: 0 var(--space-3);
  border-radius: var(--radius-sm);
  font: var(--font-label);
}

.mv-btn--sm .mv-btn__content {
  gap: 6px;
}

.mv-btn--icon {
  width: var(--mv-btn-h);
  padding: 0;
}

.mv-btn--block {
  width: 100%;
}

.mv-btn--primary {
  background: var(--color-accent);
  color: var(--color-accent-contrast);
}

.mv-btn--primary:hover:not(:disabled) {
  background: var(--color-accent-hover);
}

.mv-btn--secondary {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.mv-btn--secondary:hover:not(:disabled) {
  background: var(--color-surface-active);
}

.mv-btn--ghost {
  background: transparent;
  color: var(--color-text);
}

.mv-btn--ghost:hover:not(:disabled),
.mv-btn--ghost[aria-expanded='true'] {
  background: var(--color-surface-hover);
}

.mv-btn--ghost:active:not(:disabled) {
  background: var(--color-surface-active);
}

.mv-btn--danger {
  background: var(--color-danger);
  color: var(--color-danger-contrast);
}

.mv-btn--danger:hover:not(:disabled) {
  background: var(--color-danger-hover);
}

.mv-btn:active:not(:disabled):not([aria-busy='true']) {
  transform: scale(calc(1 - 0.03 * var(--mv-motion)));
}

.mv-btn:disabled {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}

.mv-btn[aria-busy='true'] {
  cursor: progress;
}

/* Содержимое скрыто, но держит ширину. */
.mv-btn[aria-busy='true'] .mv-btn__content {
  visibility: hidden;
}

.mv-btn__spinner {
  position: absolute;
  inset: 0;
  margin: auto;
}

@media (width < 768px) {
  .mv-btn--md {
    --mv-btn-h: var(--touch-target);
  }
}
</style>
