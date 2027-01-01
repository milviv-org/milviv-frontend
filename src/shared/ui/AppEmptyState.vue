<script setup lang="ts">
defineProps<{
  title: string
  text?: string
}>()

defineSlots<{
  icon(): unknown
  /** Одна кнопка: следующий шаг. */
  default?(): unknown
}>()
</script>

<template>
  <div class="mv-empty">
    <span class="mv-empty__icon" aria-hidden="true"><slot name="icon" /></span>
    <h3 class="mv-empty__title">{{ title }}</h3>
    <p v-if="text" class="mv-empty__text">{{ text }}</p>
    <slot />
  </div>
</template>

<style>
.mv-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  max-width: 360px;
  margin: 0 auto;
  padding: var(--space-10) var(--space-6);
  text-align: center;
}

.mv-empty__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: var(--space-2);
  border-radius: 50%;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
}

.mv-empty__title {
  font: var(--font-h3);
}

.mv-empty__text {
  margin-bottom: var(--space-3);
  color: var(--color-text-muted);
}
</style>
