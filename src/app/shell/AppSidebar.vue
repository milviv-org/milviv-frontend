<script setup lang="ts">
import IconLogOut from '~icons/lucide/log-out'

import type { User } from '@/contexts/identity'
import { PointsBadge } from '@/contexts/rewards'
import { AppIconButton } from '@/shared/ui'

import { MAIN_SECTIONS, SETTINGS } from '../sections'
import CreateTaskButton from './CreateTaskButton.vue'
import NavItem from './NavItem.vue'
import { useSignOut } from './use-sign-out'
import UserName from './UserName.vue'

/** Меню на экранах от 1024 px. */
defineProps<{ user: User }>()

const { signOut, isSigningOut } = useSignOut()
</script>

<template>
  <div class="mv-sidebar">
    <div class="mv-sidebar__brand">
      <span class="mv-wordmark">MILVIV</span>
      <PointsBadge />
    </div>
    <CreateTaskButton class="mv-sidebar__create" block />
    <nav class="mv-sidebar__nav mv-nav" aria-label="Разделы">
      <NavItem v-for="section in MAIN_SECTIONS" :key="section.name" :section />
      <NavItem class="mv-sidebar__settings" :section="SETTINGS" />
    </nav>
    <div class="mv-sidebar__user">
      <UserName :user />
      <AppIconButton label="Выйти" size="sm" :loading="isSigningOut" @click="signOut">
        <IconLogOut />
      </AppIconButton>
    </div>
  </div>
</template>

<style>
.mv-sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex: none;
  flex-direction: column;
  width: var(--sidebar-width);
  height: 100dvh;
  padding: var(--space-4) var(--space-3);
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
}

.mv-sidebar__brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 0 var(--space-2) var(--space-5);
}

.mv-sidebar__create {
  flex: none;
  margin-bottom: var(--space-4);
}

.mv-sidebar__nav {
  flex: 1;
}

.mv-sidebar__settings {
  margin-top: auto;
}

.mv-sidebar__user {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-1) 0 var(--space-3);
}
</style>
