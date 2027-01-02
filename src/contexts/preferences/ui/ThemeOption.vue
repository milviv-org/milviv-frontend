<script setup lang="ts">
import IconCircle from '~icons/lucide/circle'
import IconCheck from '~icons/lucide/circle-check'

import { AppIconTile } from '@/shared/ui'
import type { Theme } from '@/shared/vue/theme'

/** Тема с уменьшенным видом приложения. На телефоне вместо него иконка. */
const { value } = defineProps<{ value: Theme; title: string; hint: string }>()
defineSlots<{ default(): unknown }>()

const model = defineModel<Theme>({ required: true })

const previews = value === 'auto' ? ['light', 'dark'] : [value]
</script>

<template>
  <label class="mv-theme">
    <input v-model="model" class="mv-sr-only" type="radio" name="theme" :value />
    <span class="mv-theme__preview" aria-hidden="true">
      <span v-for="preview in previews" :key="preview" :data-theme="preview">
        <i class="mv-theme__menu" />
        <span>
          <i class="mv-theme__line mv-theme__line--accent" />
          <i class="mv-theme__line" />
          <i class="mv-theme__card" />
        </span>
      </span>
    </span>
    <AppIconTile><slot /></AppIconTile>
    <span class="mv-theme__text">
      {{ title }}
      <small>{{ hint }}</small>
    </span>
    <component :is="model === value ? IconCheck : IconCircle" class="mv-theme__mark" />
  </label>
</template>

<style>
.mv-theme {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 56px;
  padding: var(--space-2) var(--space-4);
  cursor: pointer;
}

.mv-theme + .mv-theme {
  border-top: 1px solid var(--color-border);
}

.mv-theme:hover {
  background: var(--color-surface-hover);
}

.mv-theme:has(:focus-visible) {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: -2px;
}

.mv-theme__preview {
  display: none;
}

.mv-theme__text {
  flex: 1;
  min-width: 0;
  font: var(--font-body-strong);
}

.mv-theme__text small {
  display: block;
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-theme__mark {
  color: var(--color-text-muted);
}

.mv-theme:has(:checked) .mv-theme__mark {
  color: var(--color-accent);
}

@media (width >= 768px) {
  .mv-theme {
    display: grid;
    grid-template-areas: 'preview preview' 'mark text';
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 10px var(--space-2);
    padding: 10px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
  }

  .mv-theme:hover {
    border-color: var(--color-border-strong);
    background: none;
  }

  .mv-theme:has(:checked) {
    border-color: var(--color-accent);
    box-shadow: inset 0 0 0 1px var(--color-accent);
  }

  .mv-theme .mv-icon-tile {
    display: none;
  }

  .mv-theme__mark {
    --mv-icon-size: 16px;

    grid-area: mark;
    margin-top: 4px;
  }

  .mv-theme__text {
    grid-area: text;
  }

  .mv-theme__preview {
    display: flex;
    grid-area: preview;
    height: 96px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .mv-theme__preview > span {
    display: flex;
    flex: 1;
    gap: 6px;
    padding: var(--space-2);
    background: var(--color-bg);
  }

  .mv-theme__preview > span > span {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 6px;
  }

  .mv-theme__menu,
  .mv-theme__card {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
  }

  .mv-theme__menu {
    width: 26%;
  }

  .mv-theme__card {
    flex: 1;
  }

  .mv-theme__line {
    height: 8px;
    border-radius: var(--radius-full);
    background: var(--color-border-strong);
  }

  .mv-theme__line--accent {
    width: 40%;
    background: var(--color-accent);
  }
}
</style>
