<script setup lang="ts">
/** Иконка на плашке: строка настроек, сведения об аккаунте. */
defineSlots<{ default(): unknown }>()
</script>

<template>
  <span class="mv-icon-tile" aria-hidden="true"><slot /></span>
</template>

<style>
.mv-icon-tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  background: var(--color-surface-hover);
  color: var(--color-text);
}
</style>
