<script setup lang="ts" generic="Item extends { readonly id: string }">
import { useId } from 'vue'

/** Часть панели дня. Пустая не исчезает: так видно, что здесь ничего не пропущено. */
defineProps<{ title: string; empty: string; items: readonly Item[] }>()
defineSlots<{ icon(): unknown; default(props: { item: Item }): unknown }>()

const titleId = useId()
</script>

<template>
  <section class="mv-day-group" :aria-labelledby="titleId">
    <h3 :id="titleId" class="mv-day-group__title"><slot name="icon" />{{ title }}</h3>
    <ul v-if="items.length" class="mv-day-group__list">
      <li v-for="item in items" :key="item.id"><slot :item /></li>
    </ul>
    <p v-else class="mv-small mv-muted">{{ empty }}</p>
  </section>
</template>

<style>
.mv-day-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.mv-day-group__title {
  --mv-icon-size: 16px;

  display: flex;
  align-items: center;
  gap: 6px;
  font: var(--font-label);
}

.mv-day-group__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
