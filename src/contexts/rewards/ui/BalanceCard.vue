<script setup lang="ts">
import PointsBadge from './PointsBadge.vue'
</script>

<template>
  <section class="mv-balance" aria-labelledby="balance-title">
    <div>
      <h2 id="balance-title">Баланс</h2>
      <PointsBadge large />
    </div>
    <p class="mv-small mv-muted">Баллы за выполненные задачи. Тратятся на награды.</p>
  </section>
</template>

<style>
.mv-balance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-balance h2 {
  color: var(--color-text-muted);
  font: var(--font-label);
}

.mv-balance p {
  max-width: 320px;
  text-align: right;
}

@media (width < 768px) {
  .mv-balance p {
    max-width: 150px;
  }
}

@media (width >= 768px) {
  .mv-balance {
    padding: var(--space-5) var(--space-6);
  }
}
</style>
