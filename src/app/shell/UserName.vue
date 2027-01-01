<script setup lang="ts">
import type { User } from '@/contexts/identity'

defineProps<{ user: User }>()
</script>

<template>
  <div class="mv-user">
    <div class="mv-user__name">{{ user.name }}</div>
    <div class="mv-user__email">{{ user.email }}</div>
  </div>
</template>

<style>
.mv-user {
  flex: 1;
  min-width: 0;
}

.mv-user__name,
.mv-user__email {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mv-user__name {
  font: var(--font-label);
}

.mv-user__email {
  color: var(--color-text-muted);
  font: var(--font-small);
}
</style>
