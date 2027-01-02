<script setup lang="ts">
import { useId } from 'vue'

/** Карточка с одним показателем. */
defineProps<{ title: string; note?: string | undefined }>()
defineSlots<{ default(): unknown; aside?(): unknown }>()

const titleId = useId()
</script>

<template>
  <section class="mv-stat" :aria-labelledby="titleId">
    <header class="mv-stat__head">
      <h2 :id="titleId" class="mv-stat__title">{{ title }}</h2>
      <slot name="aside" />
    </header>
    <slot />
    <p v-if="note" class="mv-stat__note">{{ note }}</p>
  </section>
</template>

<style>
.mv-stat {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-stat__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-1) var(--space-3);
}

.mv-stat__title {
  font: var(--font-body-strong);
}

.mv-stat__note {
  color: var(--color-text-muted);
  font: var(--font-small);
}

@media (width >= 768px) {
  .mv-stat {
    padding: var(--space-5);
  }
}
</style>
