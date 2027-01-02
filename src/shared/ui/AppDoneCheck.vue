<script setup lang="ts">
import AppSpinner from './AppSpinner.vue'

/** Круглая отметка «Выполнить». Снять её нельзя. Цвет берёт из `data-level` родителя. */
const { done, busy } = defineProps<{ label: string; done: boolean; busy: boolean }>()
const emit = defineEmits<{ complete: [] }>()

/** Кнопка не отключается и не исчезает, чтобы после выполнения фокус остался на ней. */
function onClick() {
  if (!done && !busy) emit('complete')
}
</script>

<template>
  <button
    type="button"
    role="checkbox"
    class="mv-done-check"
    :aria-checked="done"
    :aria-disabled="done"
    :aria-busy="busy || undefined"
    :aria-label="label"
    @click="onClick"
  >
    <AppSpinner v-if="busy" size="sm" />
    <svg v-else viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" /></svg>
  </button>
</template>

<style>
.mv-done-check {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 2px solid var(--mv-level);
  border-radius: 50%;
  background: transparent;
  color: var(--mv-level);
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard);
}

/* Область нажатия больше кружка: 44 px. */
.mv-done-check::after {
  position: absolute;
  inset: -12px;
  content: '';
}

.mv-done-check path {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 22;
  stroke-dashoffset: 22;
  transition: stroke-dashoffset var(--duration-base) var(--ease-standard);
}

@media (hover: hover) {
  .mv-done-check:hover path {
    opacity: 0.6;
    stroke-dashoffset: 0;
  }
}

.mv-done-check[aria-checked='true'] {
  border-color: var(--color-success);
  background: var(--color-success);
  color: var(--color-surface);
  cursor: default;
}

.mv-done-check[aria-checked='true'] path {
  opacity: 1;
  stroke-dashoffset: 0;
}
</style>
