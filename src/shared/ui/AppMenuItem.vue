<script setup lang="ts">
import { DropdownMenuItem, DropdownMenuSeparator } from 'reka-ui'

defineProps<{
  /** Необратимое действие: красный цвет и черта сверху. Должно вести к AppConfirm. */
  danger?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{ select: [] }>()

defineSlots<{
  default(): unknown
  icon?(): unknown
}>()
</script>

<template>
  <DropdownMenuSeparator v-if="danger" class="mv-menu__sep" />
  <DropdownMenuItem
    class="mv-menu__item"
    :class="{ 'mv-menu__item--danger': danger }"
    :disabled
    @select="emit('select')"
  >
    <slot name="icon" />
    <span class="mv-menu__text"><slot /></span>
  </DropdownMenuItem>
</template>

<style>
.mv-menu__item--danger,
.mv-menu__item--danger .mv-icon {
  color: var(--color-danger);
}

.mv-menu__sep {
  height: 1px;
  margin: 4px 6px;
  background: var(--color-border);
}
</style>
