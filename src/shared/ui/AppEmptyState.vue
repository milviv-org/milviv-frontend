<script setup lang="ts">
const { page } = defineProps<{
  title: string
  text?: string
  /** Сообщение занимает всю страницу: название становится её заголовком. */
  page?: boolean
  tone?: 'danger'
}>()

defineSlots<{
  icon(): unknown
  /** Одна кнопка: следующий шаг. */
  default?(): unknown
}>()
</script>

<template>
  <div class="mv-empty" :class="{ 'mv-empty--page': page }" :data-tone="tone">
    <span class="mv-empty__icon" aria-hidden="true"><slot name="icon" /></span>
    <component :is="page ? 'h1' : 'h3'" class="mv-empty__title">{{ title }}</component>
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

.mv-empty[data-tone='danger'] .mv-empty__icon {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

/* Родитель — колонка flex: сообщение встаёт по центру свободного места. */
.mv-empty--page {
  margin: auto;
}

.mv-empty__title {
  font: var(--font-h3);
}

.mv-empty__text {
  margin-bottom: var(--space-3);
  color: var(--color-text-muted);
}
</style>
