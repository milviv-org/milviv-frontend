<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import IconEllipsis from '~icons/lucide/ellipsis'

import { ALL_SECTIONS } from '../sections'

/** Нижняя панель телефона и планшета. */
const isMoreOpen = defineModel<boolean>('moreOpen', { required: true })

const TABS = ALL_SECTIONS.filter((section) => section.inTabBar)

const route = useRoute()
const isMoreCurrent = computed(() =>
  ALL_SECTIONS.some((section) => !section.inTabBar && section.name === route.meta.section),
)
</script>

<template>
  <nav class="mv-tabbar" aria-label="Основные разделы">
    <RouterLink
      v-for="tab in TABS"
      :key="tab.name"
      class="mv-tabbar__item"
      :to="tab.path"
      :aria-current="route.meta.section === tab.name ? 'page' : undefined"
    >
      <span class="mv-tabbar__icon"><component :is="tab.icon" /></span>
      <span>{{ tab.title }}</span>
    </RouterLink>
    <button
      type="button"
      class="mv-tabbar__item"
      aria-haspopup="dialog"
      :aria-expanded="isMoreOpen"
      :aria-current="isMoreCurrent || undefined"
      @click="isMoreOpen = true"
    >
      <span class="mv-tabbar__icon"><IconEllipsis /></span>
      <span>Ещё</span>
    </button>
  </nav>
</template>

<style>
.mv-tabbar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: var(--z-nav);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  height: calc(var(--tabbar-height) + env(safe-area-inset-bottom));
  padding: 0 var(--space-2) env(safe-area-inset-bottom);
  border-top: 1px solid var(--color-border);
  background: var(--color-glass);
  backdrop-filter: blur(var(--blur-glass));
}

.mv-tabbar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font: 600 11px/14px var(--font-sans);
  text-decoration: none;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-standard),
    transform var(--duration-fast) var(--ease-standard);
}

.mv-tabbar__item:hover {
  color: var(--color-text);
  text-decoration: none;
}

.mv-tabbar__item:active {
  transform: scale(calc(1 - 0.06 * var(--mv-motion)));
}

.mv-tabbar__item:focus-visible {
  outline-offset: -4px;
  border-radius: var(--radius-md);
}

.mv-tabbar__icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 30px;
  border-radius: var(--radius-full);
  transition: background-color var(--duration-base) var(--ease-standard);
}

.mv-tabbar__item[aria-current] {
  color: var(--color-text);
}

.mv-tabbar__item[aria-current] .mv-tabbar__icon {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
</style>
