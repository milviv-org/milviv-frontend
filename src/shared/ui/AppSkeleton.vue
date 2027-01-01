<script setup lang="ts">
/** Форма и размер — как у будущего содержимого, чтобы экран не прыгал. */
const { shape = 'rect' } = defineProps<{
  shape?: 'text' | 'rect' | 'circle'
  /** CSS-размеры: `72px`, `60%`. */
  width?: string
  height?: string
}>()
</script>

<template>
  <span
    class="mv-skeleton"
    :class="`mv-skeleton--${shape}`"
    :style="{ width, height }"
    aria-hidden="true"
  />
</template>

<style>
.mv-skeleton {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: var(--radius-sm);
  background: var(--color-skeleton);
}

.mv-skeleton::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--color-surface-hover), transparent);
  content: '';
  opacity: 0.8;
  transform: translateX(-100%);
  animation: mv-shimmer 1.4s var(--ease-standard) infinite;
}

.mv-skeleton--text {
  height: 12px;
  margin: 6px 0;
}

.mv-skeleton--circle {
  border-radius: 50%;
}

@keyframes mv-shimmer {
  to {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mv-skeleton::after {
    content: none;
  }
}
</style>
