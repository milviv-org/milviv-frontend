<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'

/** Настройка, которая действует сразу. Если её подтверждают кнопкой, нужен AppCheckbox. */
defineProps<{
  /** Называет включённое состояние: «Звук поощрений», а не «Выключить звук». */
  label: string
  disabled?: boolean
  /** Название уже написано рядом: его слышит только скринридер. */
  hideLabel?: boolean
  /** `id` пояснения рядом с выключателем. */
  describedBy?: string
}>()

const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="mv-switch">
    <SwitchRoot v-model="model" class="mv-switch__track" :aria-describedby="describedBy" :disabled>
      <SwitchThumb class="mv-switch__thumb" />
    </SwitchRoot>
    <span :class="{ 'mv-sr-only': hideLabel }">{{ label }}</span>
  </label>
</template>

<style>
.mv-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  cursor: pointer;
}

.mv-switch:has(:disabled) {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}

.mv-switch__track {
  flex: none;
  width: 40px;
  height: 24px;
  padding: 3px;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-border-strong);
  cursor: inherit;
  transition: background-color var(--duration-base) var(--ease-standard);
}

.mv-switch__track[data-state='checked'] {
  background: var(--color-accent);
}

.mv-switch__thumb {
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
  transition: transform var(--duration-base) var(--ease-standard);
}

.mv-switch__thumb[data-state='checked'] {
  transform: translateX(16px);
}

[data-theme='dark'] .mv-switch__thumb[data-state='checked'] {
  background: var(--color-accent-contrast);
}
</style>
