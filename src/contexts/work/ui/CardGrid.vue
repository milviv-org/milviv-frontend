<script setup lang="ts">
/** Сетка карточек проектов или целей. На телефоне всегда одна колонка. */
defineProps<{ label: string; columns: 2 | 3 }>()
</script>

<template>
  <ul class="mv-card-grid" :data-columns="columns" :aria-label="label">
    <slot />
  </ul>
</template>

<style src="./card-grid.css"></style>
