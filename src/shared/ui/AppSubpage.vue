<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { useId } from 'vue'

/**
 * Страница внутри раздела. На десктопе стоит рядом с меню раздела под его заголовком,
 * на телефоне открывается отдельно, поэтому главный заголовок — её.
 */
defineProps<{ title: string; hint?: string }>()
defineSlots<{ default(): unknown; action?(): unknown }>()

const isDesktop = useMediaQuery('(width >= 1024px)')
const titleId = useId()
</script>

<template>
  <section class="mv-subpage" :aria-labelledby="titleId">
    <header class="mv-subpage__head">
      <div>
        <component :is="isDesktop ? 'h2' : 'h1'" :id="titleId" class="mv-subpage__title">
          {{ title }}
        </component>
        <p v-if="hint" class="mv-small mv-muted">{{ hint }}</p>
      </div>
      <slot name="action" />
    </header>
    <slot />
  </section>
</template>

<style>
.mv-subpage {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  min-width: 0;
}

.mv-subpage__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.mv-subpage__head .mv-btn {
  flex: none;
}

.mv-subpage__title {
  font: var(--font-h1);
  letter-spacing: -0.015em;
}

@media (width >= 1024px) {
  .mv-subpage__title {
    margin-bottom: var(--space-1);
    font: var(--font-h2);
    letter-spacing: normal;
  }
}
</style>
