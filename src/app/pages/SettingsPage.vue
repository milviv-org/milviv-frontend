<script setup lang="ts">
import IconChevron from '~icons/lucide/chevron-right'

import { AppPage } from '@/shared/ui'

/** Остальные разделы появятся на этапе настроек: docs/projects/2027-01-02-stages.md. */
const SECTIONS = [
  {
    route: 'reflection-questions',
    title: 'Вопросы рефлексии',
    text: 'Что MILVIV спрашивает после выполнения задачи',
  },
  {
    route: 'hidden-rewards',
    title: 'Скрытые награды',
    text: 'Пароль, который прячет их от чужих глаз',
  },
]
</script>

<template>
  <AppPage title="Настройки">
    <nav class="mv-settings" aria-label="Разделы настроек">
      <RouterLink v-for="{ route, title, text } in SECTIONS" :key="route" :to="{ name: route }">
        <span>
          {{ title }}
          <small>{{ text }}</small>
        </span>
        <IconChevron />
      </RouterLink>
    </nav>
  </AppPage>
</template>

<style>
.mv-settings {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.mv-settings > a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  min-height: 56px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  text-decoration: none;
}

.mv-settings > a:hover {
  background: var(--color-surface-hover);
}

.mv-settings small {
  display: block;
  color: var(--color-text-muted);
  font: var(--font-small);
}
</style>
