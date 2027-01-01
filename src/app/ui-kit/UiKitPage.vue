<script setup lang="ts">
import { AppSegmented, AppUiProvider, type ChoiceOption } from '@/shared/ui'
import { useTheme, type Theme } from '@/shared/vue/theme'

import ActionsSection from './ActionsSection.vue'
import FormSection from './FormSection.vue'
import OverlaySection from './OverlaySection.vue'
import StatusSection from './StatusSection.vue'

const THEMES: readonly ChoiceOption<Theme>[] = [
  { value: 'auto', label: 'Как в системе' },
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
]

const theme = useTheme()
</script>

<template>
  <AppUiProvider>
    <main class="mv-kit">
      <header class="mv-kit__row">
        <h1 class="mv-display">UI-kit</h1>
        <AppSegmented v-model="theme" label="Тема" :options="THEMES" />
      </header>
      <ActionsSection />
      <FormSection />
      <StatusSection />
      <OverlaySection />
    </main>
  </AppUiProvider>
</template>

<style>
.mv-kit {
  display: grid;
  gap: var(--space-8);
  max-width: var(--content-max);
  margin: 0 auto;
  padding: var(--space-8) var(--space-4);
}

.mv-kit__section {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}

.mv-kit__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.mv-kit__form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  align-items: start;
  gap: var(--space-5);
}
</style>
