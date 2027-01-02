<script setup lang="ts">
import { computed } from 'vue'
import IconChevron from '~icons/lucide/chevron-right'

import { useSession } from '@/contexts/identity'
import { themeName, usePreferences } from '@/contexts/preferences'
import { AppIconTile, AppPage } from '@/shared/ui'
import { useTheme } from '@/shared/vue/theme'

import { SETTINGS_SECTIONS } from './settings-sections'

/** Список разделов на телефоне. Под названием — что выбрано сейчас. */
const theme = useTheme()
const { sounds, reminders } = usePreferences()
const session = useSession()

const hints = computed<Record<(typeof SETTINGS_SECTIONS)[number]['name'], string>>(() => ({
  'settings-appearance': themeName(theme.value),
  'settings-sounds': sounds.isOn.value ? 'Включены' : 'Выключены',
  'settings-notifications': reminders.status() === 'on' ? 'Включены' : 'Выключены',
  'reflection-questions': 'Вопросы после выполнения задачи',
  'hidden-rewards': 'Пароль, который их прячет',
  'settings-account': session.user.value?.email ?? '',
}))
</script>

<template>
  <AppPage title="Настройки">
    <nav class="mv-settings-list" aria-label="Разделы настроек">
      <RouterLink v-for="{ name, title, icon } in SETTINGS_SECTIONS" :key="name" :to="{ name }">
        <AppIconTile><component :is="icon" /></AppIconTile>
        <span>
          {{ title }}
          <small>{{ hints[name] }}</small>
        </span>
        <IconChevron />
      </RouterLink>
    </nav>
  </AppPage>
</template>

<style>
.mv-settings-list {
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  overflow: hidden;
}

.mv-settings-list > a {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 56px;
  padding: var(--space-2) var(--space-4);
  color: var(--color-text);
  text-decoration: none;
}

.mv-settings-list > a + a {
  border-top: 1px solid var(--color-border);
}

.mv-settings-list > a:hover {
  background: var(--color-surface-hover);
}

.mv-settings-list > a:focus-visible {
  outline-offset: -2px;
}

.mv-settings-list > a > span:nth-child(2) {
  flex: 1;
  min-width: 0;
}

.mv-settings-list > a > .mv-icon {
  color: var(--color-text-muted);
}

.mv-settings-list small {
  display: block;
  overflow: hidden;
  color: var(--color-text-muted);
  font: var(--font-small);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
