<script setup lang="ts">
import { AppSkeleton } from '@/shared/ui'
</script>

<template>
  <div class="mv-summary" role="status" aria-label="Загрузка статистики">
    <div class="mv-summary__row">
      <AppSkeleton v-for="index in 2" :key="index" height="96px" />
    </div>
    <AppSkeleton height="280px" />
    <div class="mv-summary__row">
      <AppSkeleton v-for="index in 2" :key="index" height="240px" />
    </div>
  </div>
</template>
