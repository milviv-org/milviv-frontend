<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { AppPage } from '@/shared/ui'

import { SETTINGS_SECTIONS } from './settings-sections'

/** На десктопе список разделов всегда слева. На телефоне он — отдельный экран. */
const isDesktop = useMediaQuery('(width >= 1024px)')
const route = useRoute()
const router = useRouter()

watchEffect(() => {
  if (isDesktop.value && route.name === 'settings') {
    void router.replace({ name: 'settings-appearance' })
  }
})
</script>

<template>
  <AppPage v-if="isDesktop" class="mv-settings" title="Настройки">
    <div class="mv-settings__columns">
      <nav class="mv-nav mv-settings__nav" aria-label="Разделы настроек">
        <RouterLink
          v-for="{ name, title, icon } in SETTINGS_SECTIONS"
          :key="name"
          class="mv-nav-item"
          :to="{ name }"
        >
          <component :is="icon" />{{ title }}
        </RouterLink>
      </nav>
      <!-- Пока открывается первый раздел, список для телефона не показываем. -->
      <RouterView v-if="route.name !== 'settings'" />
    </div>
  </AppPage>
  <RouterView v-else />
</template>

<style>
.mv-page.mv-settings {
  max-width: 1000px;
}

.mv-settings__columns {
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  align-items: start;
  gap: var(--space-8);
}

.mv-settings__nav {
  position: sticky;
  top: var(--space-6);
}
</style>
