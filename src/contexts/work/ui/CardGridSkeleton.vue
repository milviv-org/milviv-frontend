<script setup lang="ts">
import { AppSkeleton } from '@/shared/ui'

defineProps<{ label: string; columns: 2 | 3 }>()
</script>

<template>
  <div class="mv-card-grid" :data-columns="columns" role="status" :aria-label="label">
    <div v-for="index in columns * 2" :key="index" class="mv-work-card">
      <AppSkeleton shape="text" width="62%" />
      <AppSkeleton shape="text" width="40%" />
      <AppSkeleton height="6px" />
      <AppSkeleton shape="text" width="80%" />
    </div>
  </div>
</template>

<style src="./card-grid.css"></style>
