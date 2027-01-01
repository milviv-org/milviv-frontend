<script setup lang="ts">
import { useTitle } from '@vueuse/core'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useSession } from '@/contexts/identity'
import { AppSpinner, AppUiProvider } from '@/shared/ui'
import { useTheme } from '@/shared/vue/theme'

import ErrorPage from './pages/ErrorPage.vue'
import AppShell from './shell/AppShell.vue'
import OfflineBar from './shell/OfflineBar.vue'
import { useNavigationFailure } from './use-navigation-failure'

useTheme()

const session = useSession()
const route = useRoute()
const failedAddress = useNavigationFailure()

useTitle(computed(() => (route.meta.title ? `${route.meta.title} — MILVIV` : 'MILVIV')))

/** Без пользователя личный экран исчезает сразу, не дожидаясь перехода на страницу входа. */
const user = computed(() => (route.meta.guest ? null : session.user.value))
</script>

<template>
  <AppUiProvider>
    <AppShell v-if="user" :user>
      <ErrorPage v-if="failedAddress" :address="failedAddress" />
      <RouterView v-else />
    </AppShell>
    <div v-else class="mv-app">
      <OfflineBar />
      <ErrorPage v-if="failedAddress" :address="failedAddress" />
      <RouterView v-else-if="route.meta.guest" />
      <AppSpinner v-else class="mv-app__spinner" size="lg" label="Загрузка" />
    </div>
  </AppUiProvider>
</template>

<style>
.mv-app {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

/* Обычно ответ приходит быстрее, и индикатор не успевает мигнуть. */
.mv-app__spinner {
  margin: auto;
  color: var(--color-text-muted);
  animation:
    mv-spin 0.8s linear infinite,
    mv-fade-in var(--duration-base) 400ms backwards;
}
</style>
