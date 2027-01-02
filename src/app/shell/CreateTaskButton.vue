<script setup lang="ts">
import IconPlus from '~icons/lucide/plus'

import { useWork } from '@/contexts/work'
import { AppButton } from '@/shared/ui'

const { editors } = useWork()
</script>

<template>
  <AppButton variant="primary" @click="editors.tasks.create()"
    ><IconPlus />Создать задачу</AppButton
  >
</template>
