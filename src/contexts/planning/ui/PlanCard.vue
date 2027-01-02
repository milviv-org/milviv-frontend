<script setup lang="ts">
import IconRepeat from '~icons/lucide/repeat'

import type { Plan } from '../domain/plan'
import { timeText } from './plan-text'
import { usePlanning } from './planning-injection'

/** План в списке. Нажатие на карточку открывает форму, если план ещё можно изменить. */
const { plan } = defineProps<{
  plan: Plan
  /** Когда проходит. Пусто — ясно из страницы. */
  when?: string | undefined
  editable?: boolean
}>()

defineSlots<{
  /** Ещё одна строка под названием. */
  default?(): unknown
  /** Справа: значок или кнопка. */
  end?(): unknown
}>()

const { editor } = usePlanning()
</script>

<template>
  <li class="mv-plan-card">
    <span class="mv-plan-card__time">{{ timeText(plan) }}</span>
    <div class="mv-plan-card__body">
      <button
        v-if="editable"
        type="button"
        class="mv-plan-card__open"
        :aria-label="`Изменить план: ${plan.title}`"
        @click="editor.edit(plan)"
      >
        {{ plan.title }}
      </button>
      <template v-else>{{ plan.title }}</template>
      <span v-if="when" class="mv-plan-card__note">
        <template v-if="plan.schedule.kind === 'weekly'">
          <IconRepeat /><span class="mv-sr-only">Повторяется: </span>
        </template>
        {{ when }}
      </span>
      <slot />
    </div>
    <slot name="end" />
  </li>
</template>

<style>
.mv-plan-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.mv-plan-card {
  --mv-icon-size: 16px;

  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-plan-card:has(.mv-plan-card__open:hover) {
  background: var(--color-surface-hover);
}

.mv-plan-card__time {
  flex: none;
  font: var(--font-body-strong);
  font-variant-numeric: tabular-nums;
}

.mv-plan-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
}

.mv-plan-card__open {
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

/* Нажимается вся карточка. */
.mv-plan-card__open::after {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-lg);
  content: '';
}

.mv-plan-card__open:focus-visible {
  outline: none;
}

.mv-plan-card__open:focus-visible::after {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.mv-plan-card__note {
  --mv-icon-size: 14px;

  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text-muted);
  font: var(--font-small);
}
</style>
