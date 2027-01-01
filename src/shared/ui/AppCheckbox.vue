<script setup lang="ts">
import { CheckboxRoot } from 'reka-ui'

/** Выбор, который подтверждают кнопкой. Если он действует сразу, нужен AppSwitch. */
defineProps<{
  label: string
  description?: string
  disabled?: boolean
  invalid?: boolean
}>()

const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="mv-check">
    <CheckboxRoot
      v-model="model"
      class="mv-check__box"
      :disabled
      :aria-invalid="invalid || undefined"
    >
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 10.5l3 3 6-6.5" /></svg>
    </CheckboxRoot>
    <span class="mv-check__text">
      {{ label }}
      <small v-if="description">{{ description }}</small>
    </span>
  </label>
</template>

<style>
.mv-check {
  display: inline-flex;
  align-items: flex-start;
  gap: var(--space-3);
  cursor: pointer;
}

.mv-check:has(:disabled) {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}

.mv-check__box {
  flex: none;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  padding: 0;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-accent-contrast);
  cursor: inherit;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    border-color var(--duration-fast) var(--ease-standard),
    transform var(--duration-fast) var(--ease-standard);
}

.mv-check:hover .mv-check__box:enabled {
  border-color: var(--color-text-muted);
}

.mv-check:active .mv-check__box:enabled {
  transform: scale(calc(1 - 0.08 * var(--mv-motion)));
}

.mv-check__box[aria-invalid='true'] {
  border-color: var(--color-danger);
}

.mv-check .mv-check__box[data-state='checked'] {
  border-color: var(--color-accent);
  background: var(--color-accent);
}

.mv-check__box svg {
  display: block;
  width: 20px;
  height: 20px;
  margin: -1.5px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Галочка рисуется линией. */
.mv-check__box path {
  stroke-dasharray: 22;
  stroke-dashoffset: 22;
  transition: stroke-dashoffset var(--duration-base) var(--ease-standard);
}

.mv-check__box[data-state='checked'] path {
  stroke-dashoffset: 0;
}

.mv-check__text small {
  display: block;
  color: var(--color-text-muted);
  font: var(--font-small);
}
</style>
