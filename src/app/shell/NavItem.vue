<script setup lang="ts">
import type { Section } from '../sections'

defineProps<{ section: Section }>()
</script>

<template>
  <RouterLink
    class="mv-nav-item"
    :to="section.path"
    :aria-current="$route.meta.section === section.name ? 'page' : undefined"
  >
    <component :is="section.icon" />{{ section.title }}
  </RouterLink>
</template>

<style>
.mv-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mv-nav-item {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-3);
  height: var(--touch-target);
  padding: 0 var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font: var(--font-body);
  font-weight: 500;
  text-decoration: none;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard),
    transform var(--duration-fast) var(--ease-standard);
}

.mv-nav-item:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
  text-decoration: none;
}

.mv-nav-item:active {
  transform: scale(calc(1 - 0.02 * var(--mv-motion)));
}

.mv-nav-item:focus-visible {
  outline-offset: -2px;
}

.mv-nav-item[aria-current='page'] {
  background: var(--color-surface-active);
  color: var(--color-text);
  font-weight: 600;
}

.mv-nav-item[aria-current='page'] .mv-icon {
  color: var(--color-accent);
}

@media (width >= 1024px) {
  .mv-nav-item {
    height: 36px;
  }
}
</style>
