<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'

defineSlots<{
  /** Кнопка, которая открывает меню. */
  trigger(): unknown
  /** Пункты: AppMenuItem. Опасный — последним. */
  default(): unknown
}>()
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child><slot name="trigger" /></DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="mv-menu" align="end" :side-offset="4" :collision-padding="8">
        <slot />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style src="./menu.css"></style>
