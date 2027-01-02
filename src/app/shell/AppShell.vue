<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { ref } from 'vue'

import type { User } from '@/contexts/identity'
import { usePreferences } from '@/contexts/preferences'
import { useRewards } from '@/contexts/rewards'

import { PlanEditor } from '@/contexts/planning'
import { WorkEditors } from '@/contexts/work'

import AppSidebar from './AppSidebar.vue'
import AppTabBar from './AppTabBar.vue'
import CreateTaskButton from './CreateTaskButton.vue'
import MobileHeader from './MobileHeader.vue'
import MoreDrawer from './MoreDrawer.vue'
import OfflineBar from './OfflineBar.vue'

/** Каркас для вошедшего пользователя: меню, баланс и место для страницы. */
defineProps<{ user: User }>()

const isDesktop = useMediaQuery('(width >= 1024px)')
const isMoreOpen = ref(false)

// Каркас появляется один раз — после входа или восстановления сессии.
void useRewards().balance.refresh()
usePreferences().start()
</script>

<template>
  <div class="mv-shell">
    <AppSidebar v-if="isDesktop" :user />
    <div class="mv-shell__column">
      <div class="mv-shell__top">
        <OfflineBar />
        <MobileHeader v-if="!isDesktop" />
      </div>
      <main class="mv-shell__main"><slot /></main>
    </div>
    <template v-if="!isDesktop">
      <CreateTaskButton v-if="!$route.meta.parent" class="mv-shell__create" />
      <AppTabBar v-model:more-open="isMoreOpen" />
      <MoreDrawer v-model:open="isMoreOpen" :user />
    </template>
    <WorkEditors />
    <PlanEditor />
  </div>
</template>

<style>
.mv-shell {
  display: flex;
  min-height: 100dvh;
}

.mv-shell__column {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.mv-shell__top {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
}

.mv-shell__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: var(--space-1) var(--space-4)
    calc(var(--tabbar-height) + 84px + env(safe-area-inset-bottom));
}

/* Кнопка висит над содержимым, поэтому снизу у страницы запас под неё. */
.mv-shell__create {
  position: fixed;
  right: var(--space-4);
  bottom: calc(var(--tabbar-height) + var(--space-4) + env(safe-area-inset-bottom));
  z-index: var(--z-sticky);
  box-shadow: var(--shadow-2);
}

@media (width >= 1024px) {
  .mv-shell__main {
    padding: var(--space-12) var(--space-8);
  }
}
</style>
