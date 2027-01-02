<script setup lang="ts">
import { computed } from 'vue'

import { todayUtc } from '@/shared/kernel/iso-date'
import { AppConfirm, type ItemActions } from '@/shared/ui'

import { removalText } from './plan-text'
import type { RemovalQuestion } from './use-plan-removal'

const props = defineProps<{ actions: ItemActions<RemovalQuestion> }>()

// Действия создаются один раз вместе с родителем и не подменяются.

const { busyId, pending, isAsking } = props.actions

const view = computed(() => pending.value && removalText(pending.value.question.plan, todayUtc()))
</script>

<template>
  <AppConfirm
    v-if="pending && view"
    v-model:open="isAsking"
    :title="view.title"
    :text="view.text"
    action="Удалить план"
    cancel="Оставить"
    :loading="busyId !== undefined"
    @confirm="pending.confirm"
  />
</template>
