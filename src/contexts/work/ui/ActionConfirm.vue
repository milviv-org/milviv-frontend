<script setup lang="ts">
import type { Component } from 'vue'
import IconBan from '~icons/lucide/ban'
import IconCheck from '~icons/lucide/circle-check'
import IconTrash from '~icons/lucide/trash-2'

import { AppConfirm, type ItemActions } from '@/shared/ui'

import type { Question } from './question'

/** Вопрос, который задали через `useItemActions().ask`. */
const props = defineProps<{ actions: ItemActions<Question> }>()

// Действия создаются один раз вместе с родителем и не подменяются.

const { busyId, pending, isAsking } = props.actions

interface Look {
  readonly icon: Component
  readonly tone: 'success' | 'neutral' | 'danger'
  readonly cancel: string
}

const LOOKS: Readonly<Record<Question['kind'], Look>> = {
  complete: { icon: IconCheck, tone: 'success', cancel: 'Не сейчас' },
  cancel: { icon: IconBan, tone: 'neutral', cancel: 'Оставить' },
  remove: { icon: IconTrash, tone: 'danger', cancel: 'Оставить' },
}
</script>

<template>
  <AppConfirm
    v-if="pending"
    v-model:open="isAsking"
    :title="pending.question.title"
    :text="pending.question.text"
    :action="pending.question.action"
    :cancel="LOOKS[pending.question.kind].cancel"
    :tone="LOOKS[pending.question.kind].tone"
    :loading="busyId !== undefined"
    @confirm="pending.confirm"
  >
    <template #icon><component :is="LOOKS[pending.question.kind].icon" /></template>
  </AppConfirm>
</template>
