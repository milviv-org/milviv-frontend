<script setup lang="ts">
import IconPlus from '~icons/lucide/plus'

import { useWork } from '@/contexts/work'
import { AppButton } from '@/shared/ui'

const { editor } = useWork()
</script>

<template>
  <AppButton variant="primary" @click="editor.create()"><IconPlus />Создать задачу</AppButton>
</template>
