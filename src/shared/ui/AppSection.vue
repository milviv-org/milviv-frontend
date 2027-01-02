<script setup lang="ts">
import { useId } from 'vue'

/** Часть страницы с подзаголовком и, если нужно, одним действием справа. */
defineProps<{ title: string; hint?: string }>()
defineSlots<{ default(): unknown; action?(): unknown }>()

const titleId = useId()
</script>

<template>
  <section class="mv-section" :aria-labelledby="titleId">
    <div class="mv-section__head">
      <div>
        <h2 :id="titleId" class="mv-h2">{{ title }}</h2>
        <p v-if="hint" class="mv-section__hint">{{ hint }}</p>
      </div>
      <slot name="action" />
    </div>
    <slot />
  </section>
</template>

<style>
.mv-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.mv-section__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.mv-section__head .mv-btn {
  flex: none;
}

.mv-section__hint {
  color: var(--color-text-muted);
  font: var(--font-small);
}
</style>
