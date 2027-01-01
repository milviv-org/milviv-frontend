<script setup lang="ts">
const { size = 'md' } = defineProps<{
  size?: 'sm' | 'md' | 'lg'
  /** Текст для скринридера. Внутри кнопки не нужен: там об ожидании сообщает сама кнопка. */
  label?: string
}>()
</script>

<template>
  <svg
    class="mv-spinner"
    :class="`mv-spinner--${size}`"
    viewBox="0 0 24 24"
    :role="label ? 'status' : undefined"
    :aria-label="label"
    :aria-hidden="!label"
  >
    <circle class="mv-spinner__track" cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="9" stroke-dasharray="15 100" />
  </svg>
</template>

<style>
.mv-spinner {
  flex: none;
  width: 20px;
  height: 20px;
  animation: mv-spin 0.8s linear infinite;
}

.mv-spinner--sm {
  width: 16px;
  height: 16px;
}

.mv-spinner--lg {
  width: 32px;
  height: 32px;
}

.mv-spinner circle {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
}

.mv-spinner .mv-spinner__track {
  opacity: 0.2;
}

@keyframes mv-spin {
  to {
    transform: rotate(360deg);
  }
}

/* Не останавливаем: вращение говорит, что работа идёт. */
@media (prefers-reduced-motion: reduce) {
  .mv-spinner {
    animation-duration: 1.6s;
  }
}
</style>
