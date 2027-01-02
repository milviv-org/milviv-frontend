<script setup lang="ts">
import { AppSkeleton } from '@/shared/ui'
</script>

<template>
  <div class="mv-task-list" role="status" aria-label="Загрузка задач">
    <div v-for="index in 4" :key="index" class="mv-task">
      <AppSkeleton shape="circle" width="24px" height="24px" />
      <div class="mv-task__body">
        <AppSkeleton shape="text" width="58%" />
        <AppSkeleton shape="text" width="34%" />
      </div>
      <AppSkeleton width="28px" height="16px" />
    </div>
  </div>
</template>
