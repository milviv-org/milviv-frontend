<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import type { Component } from 'vue'
import IconEllipsis from '~icons/lucide/ellipsis'

import AppButton from './AppButton.vue'
import AppIconButton from './AppIconButton.vue'
import AppMenu from './AppMenu.vue'
import AppMenuItem from './AppMenuItem.vue'

export interface PageAction {
  readonly title: string
  readonly icon: Component
  readonly run: () => void
  /** `primary` — главное на странице, `quiet` — редкое действие, `danger` — удаление, ставится последним. */
  readonly tone?: 'primary' | 'quiet' | 'danger'
}

/** Действия с объектом, которому посвящена страница: кнопки на десктопе, меню «⋯» на телефоне. */
defineProps<{
  /** Имя меню для скринридера: «Действия с проектом». */
  label: string
  actions: readonly PageAction[]
}>()

const VARIANTS = { primary: 'primary', quiet: 'ghost' } as const

const isDesktop = useMediaQuery('(width >= 1024px)')
</script>

<template>
  <div v-if="isDesktop" class="mv-actions">
    <template v-for="{ title, icon, tone, run } in actions" :key="title">
      <AppIconButton
        v-if="tone === 'danger'"
        class="mv-actions__danger"
        :label="title"
        @click="run"
      >
        <component :is="icon" />
      </AppIconButton>
      <AppButton v-else :variant="tone ? VARIANTS[tone] : 'secondary'" @click="run">
        <component :is="icon" />{{ title }}
      </AppButton>
    </template>
  </div>
  <AppMenu v-else>
    <template #trigger>
      <AppIconButton :label variant="secondary" :tooltip="false"><IconEllipsis /></AppIconButton>
    </template>
    <AppMenuItem
      v-for="{ title, icon, tone, run } in actions"
      :key="title"
      :danger="tone === 'danger'"
      @select="run"
    >
      <template #icon><component :is="icon" /></template>{{ title }}
    </AppMenuItem>
  </AppMenu>
</template>

<style>
.mv-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.mv-actions__danger {
  color: var(--color-danger);
}
</style>
