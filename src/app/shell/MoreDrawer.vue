<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import IconLogOut from '~icons/lucide/log-out'

import type { User } from '@/contexts/identity'
import { AppButton, AppDrawer } from '@/shared/ui'

import { ALL_SECTIONS } from '../sections'
import NavItem from './NavItem.vue'
import { useSignOut } from './use-sign-out'
import UserName from './UserName.vue'

/** Разделы, которым не хватило места в нижней панели. */
defineProps<{ user: User }>()

const open = defineModel<boolean>('open', { required: true })

const SECTIONS = ALL_SECTIONS.filter((section) => !section.inTabBar)

const { signOut, isSigningOut } = useSignOut()
const route = useRoute()

watch(
  () => route.path,
  () => {
    open.value = false
  },
)
</script>

<template>
  <AppDrawer v-model:open="open" title="Ещё">
    <nav class="mv-nav" aria-label="Другие разделы">
      <NavItem v-for="section in SECTIONS" :key="section.name" :section />
    </nav>
    <div class="mv-more__user">
      <UserName :user />
      <AppButton block :loading="isSigningOut" @click="signOut"><IconLogOut />Выйти</AppButton>
    </div>
  </AppDrawer>
</template>

<style>
.mv-more__user {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: 0 var(--space-3);
}
</style>
