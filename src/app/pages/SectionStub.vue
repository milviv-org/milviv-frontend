<script setup lang="ts">
import IconHammer from '~icons/lucide/hammer'

import { AppEmptyState, AppPage } from '@/shared/ui'

/** Временная страница раздела, который ещё не сделан: docs/projects/2027-01-02-stages.md. */
</script>

<template>
  <AppPage :title="$route.meta.title">
    <AppEmptyState title="Раздел ещё не готов" text="Мы над ним работаем.">
      <template #icon><IconHammer /></template>
    </AppEmptyState>
  </AppPage>
</template>
