<script setup lang="ts">
import IconX from '~icons/lucide/x'

import AppIconButton from './AppIconButton.vue'

/** Крестик очистки внутри поля. Деталь AppSelect и AppDatePicker; место задаёт `.mv-control` из AppField. */
defineProps<{ label: string }>()
</script>

<template>
  <AppIconButton class="mv-control__clear" size="sm" :label="`Очистить: ${label}`" :tooltip="false">
    <IconX />
  </AppIconButton>
</template>

<style>
.mv-control .mv-control__clear {
  position: absolute;
  top: 50%;
  right: 4px;
  margin-top: -16px;
}
</style>
