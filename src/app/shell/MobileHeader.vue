<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import IconArrowLeft from '~icons/lucide/arrow-left'

import { PointsBadge } from '@/contexts/rewards'
import { AppButton } from '@/shared/ui'

import { ALL_SECTIONS } from '../sections'

/** Шапка телефона и планшета. У страницы объекта слева «Назад», у раздела — название: оно
 *  появляется, когда заголовок страницы уехал вверх. */
const TITLE_HEIGHT = 40

const { y } = useWindowScroll()
const isScrolled = computed(() => y.value > TITLE_HEIGHT)

const route = useRoute()
const parent = computed(() => ALL_SECTIONS.find(({ name }) => name === route.meta.parent))
</script>

<template>
  <header class="mv-header" :data-scrolled="isScrolled || undefined">
    <AppButton v-if="parent" class="mv-header__back" variant="ghost" :to="parent.path">
      <IconArrowLeft />{{ parent.title }}
    </AppButton>
    <span v-else class="mv-header__title" aria-hidden="true">{{ $route.meta.title }}</span>
    <PointsBadge />
  </header>
</template>

<style>
.mv-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: 56px;
  padding: 0 var(--space-4);
  border-bottom: 1px solid transparent;
  transition:
    background-color var(--duration-base) var(--ease-standard),
    border-color var(--duration-base) var(--ease-standard);
}

.mv-header__back {
  margin: 0 auto 0 calc(-1 * var(--space-3));
}

.mv-header__title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  opacity: 0;
  font: var(--font-h3);
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: opacity var(--duration-base) var(--ease-standard);
}

.mv-header[data-scrolled] {
  border-bottom-color: var(--color-border);
  background: var(--color-glass);
  backdrop-filter: blur(var(--blur-glass));
}

.mv-header[data-scrolled] .mv-header__title {
  opacity: 1;
}
</style>
