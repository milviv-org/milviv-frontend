<script setup lang="ts">
/** Страница раздела: заголовок и содержимое в колонке одной ширины. */
defineProps<{
  title: string
  subtitle?: string
}>()

defineSlots<{
  default(): unknown
  /** Кнопки справа от заголовка. */
  actions?(): unknown
}>()
</script>

<template>
  <div class="mv-page">
    <header class="mv-page__head">
      <div>
        <h1 class="mv-page__title">{{ title }}</h1>
        <p v-if="subtitle" class="mv-page__subtitle">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </header>
    <slot />
  </div>
</template>

<style>
.mv-page {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-6);
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
}

.mv-page__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.mv-page__title {
  font: var(--font-h1);
  letter-spacing: -0.015em;
}

.mv-page__subtitle {
  color: var(--color-text-muted);
  font: var(--font-small);
}

@media (width >= 1024px) {
  .mv-page {
    gap: var(--space-8);
  }

  .mv-page__title {
    font: var(--font-display);
    letter-spacing: -0.02em;
  }

  .mv-page__subtitle {
    margin-top: var(--space-1);
    font: var(--font-body);
  }
}
</style>
