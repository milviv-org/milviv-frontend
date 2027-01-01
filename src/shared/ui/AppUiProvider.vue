<script setup lang="ts">
import { TooltipProvider } from 'reka-ui'

import AppToaster from './AppToaster.vue'

/** Оборачивает приложение один раз: общие задержки подсказок и место для уведомлений. */
</script>

<template>
  <TooltipProvider :delay-duration="400" ignore-non-keyboard-focus>
    <slot />
    <AppToaster />
  </TooltipProvider>
</template>
