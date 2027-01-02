<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import IconChevronRight from '~icons/lucide/chevron-right'

/** Страница раздела: заголовок и содержимое в колонке одной ширины. */
defineProps<{
  title: string
  subtitle?: string
  /** Раздел, которому принадлежит страница. На телефоне вместо него кнопка «Назад» в шапке. */
  parent?: { readonly title: string; readonly to: RouteLocationRaw }
  /** Широкая колонка: сетка карточек или содержимое со сводкой сбоку. */
  wide?: boolean
  /** На десктопе кнопки под заголовком: их слишком много, чтобы стоять справа. */
  actionsBelow?: boolean
}>()

defineSlots<{
  default(): unknown
  /** Кнопки справа от заголовка. */
  actions?(): unknown
  /** Строки под заголовком. */
  details?(): unknown
}>()
</script>

<template>
  <div class="mv-page" :class="{ 'mv-page--wide': wide }">
    <header class="mv-page__head" :class="{ 'mv-page__head--actions-below': actionsBelow }">
      <nav v-if="parent" class="mv-page__path" aria-label="Путь к странице">
        <RouterLink :to="parent.to">{{ parent.title }}</RouterLink>
        <IconChevronRight />
        <span aria-current="page">{{ title }}</span>
      </nav>
      <div class="mv-page__name">
        <h1 class="mv-page__title">{{ title }}</h1>
        <p v-if="subtitle" class="mv-page__subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.actions" class="mv-page__actions"><slot name="actions" /></div>
      <div v-if="$slots.details" class="mv-page__details"><slot name="details" /></div>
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

.mv-page--wide {
  max-width: 1128px;
}

.mv-page__head {
  display: grid;
  grid-template-areas:
    'path path'
    'name actions'
    'details details';
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: var(--space-3);
}

.mv-page__path {
  display: none;
  grid-area: path;
}

.mv-page__name {
  grid-area: name;
}

.mv-page__actions {
  grid-area: actions;
}

.mv-page__details {
  display: flex;
  flex-direction: column;
  grid-area: details;
  gap: var(--space-3);
  margin-top: var(--space-3);
}

.mv-page__title {
  font: var(--font-h1);
  letter-spacing: -0.015em;
  overflow-wrap: anywhere;
}

.mv-page__subtitle {
  color: var(--color-text-muted);
  font: var(--font-small);
}

@media (width >= 1024px) {
  .mv-page {
    gap: var(--space-8);
  }

  .mv-page__head--actions-below {
    grid-template-areas: 'path' 'name' 'details' 'actions';
    grid-template-columns: minmax(0, 1fr);
  }

  .mv-page__head--actions-below .mv-page__actions {
    margin-top: var(--space-5);
  }

  .mv-page__path {
    --mv-icon-size: 16px;

    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: var(--space-3);
    color: var(--color-text-muted);
    font: var(--font-small);
  }

  .mv-page__path > :last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
