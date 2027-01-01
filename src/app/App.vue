<script setup lang="ts">
import { AppUiProvider } from '@/shared/ui'
import { useTheme } from '@/shared/vue/theme'

useTheme()
</script>

<template>
  <AppUiProvider>
    <h1 class="mv-h1">MILVIV</h1>
  </AppUiProvider>
</template>
