<script setup lang="ts">
import { usePreferredDark } from '@vueuse/core'
import { computed, useId } from 'vue'
import IconMonitor from '~icons/lucide/monitor'
import IconMoon from '~icons/lucide/moon'
import IconSun from '~icons/lucide/sun'

import { AppSubpage } from '@/shared/ui'
import { useTheme, type Theme } from '@/shared/vue/theme'

import { themeName } from './theme-text'
import ThemeOption from './ThemeOption.vue'

const theme = useTheme()
const isSystemDark = usePreferredDark()
const titleId = useId()

const options = computed<{ value: Theme; hint: string; icon: typeof IconSun }[]>(() => [
  { value: 'light', hint: 'Всегда светлый фон', icon: IconSun },
  { value: 'dark', hint: 'Бережёт глаза вечером', icon: IconMoon },
  {
    value: 'auto',
    hint: `Сейчас в системе: ${isSystemDark.value ? 'тёмная' : 'светлая'}`,
    icon: IconMonitor,
  },
])
</script>

<template>
  <AppSubpage title="Внешний вид" hint="Как выглядит MILVIV на этом устройстве.">
    <section class="mv-themes" role="radiogroup" :aria-labelledby="titleId">
      <h3 :id="titleId" class="mv-themes__title">Тема</h3>
      <div class="mv-themes__list">
        <ThemeOption
          v-for="{ value, hint, icon } in options"
          :key="value"
          v-model="theme"
          :value
          :title="themeName(value)"
          :hint
        >
          <component :is="icon" />
        </ThemeOption>
      </div>
    </section>
    <p class="mv-small mv-muted">
      Тема меняется сразу, сохранять её не нужно. На другом устройстве её выбирают отдельно.
    </p>
  </AppSubpage>
</template>

<style>
.mv-themes {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.mv-themes__title {
  color: var(--color-text-muted);
  font: var(--font-label);
}

.mv-themes__list {
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  overflow: hidden;
}

@media (width >= 768px) {
  .mv-themes {
    padding: var(--space-5);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  .mv-themes__title {
    color: var(--color-text);
  }

  .mv-themes__list {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-3);
    overflow: visible;
  }
}
</style>
