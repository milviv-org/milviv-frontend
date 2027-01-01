<script setup lang="ts">
const { tone = 'neutral' } = defineProps<{
  /** Смысл виден не только по цвету: рядом с цветным бейджем нужна иконка или слово. */
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger'
}>()
</script>

<template>
  <span class="mv-badge" :class="`mv-badge--${tone}`"><slot /></span>
</template>

<style>
.mv-badge {
  --mv-icon-size: 14px;

  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  height: 22px;
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font: var(--font-caption);
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.mv-badge--accent {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.mv-badge--success {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.mv-badge--warning {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

.mv-badge--danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
</style>
