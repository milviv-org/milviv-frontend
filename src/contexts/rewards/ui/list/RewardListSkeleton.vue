<script setup lang="ts">
import { AppSkeleton } from '@/shared/ui'
</script>

<template>
  <div class="mv-reward-list" role="status" aria-label="Загрузка наград">
    <div v-for="index in 4" :key="index" class="mv-reward">
      <AppSkeleton class="mv-reward__icon" width="40px" height="40px" />
      <div class="mv-reward__text">
        <AppSkeleton shape="text" width="42%" />
        <AppSkeleton shape="text" width="64%" />
      </div>
      <div class="mv-reward__foot"><AppSkeleton height="40px" /></div>
    </div>
  </div>
</template>

<style src="./reward-card.css"></style>
