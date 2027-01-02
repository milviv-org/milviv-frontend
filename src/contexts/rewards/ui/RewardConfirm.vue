<script setup lang="ts">
import { computed } from 'vue'
import IconGift from '~icons/lucide/gift'
import IconTrash from '~icons/lucide/trash-2'

import { AppConfirm, type ItemActions } from '@/shared/ui'

import { pointsText } from './reward-text'
import { useRewards } from './rewards-injection'
import type { RewardQuestion } from './use-reward-actions'

const props = defineProps<{ actions: ItemActions<RewardQuestion> }>()

// Действия создаются один раз вместе с родителем и не подменяются.

const { busyId, pending, isAsking } = props.actions
const { points } = useRewards().balance

const view = computed(() => {
  if (!pending.value) return undefined
  const { kind, reward } = pending.value.question
  if (kind === 'remove') {
    return {
      title: `Удалить награду «${reward.title}»?`,
      text: 'Награда исчезнет из списка. Уже полученные награды и потраченные баллы не изменятся.',
      action: 'Удалить награду',
      cancel: 'Оставить',
      tone: 'danger',
      icon: IconTrash,
    } as const
  }
  const left = (points.value ?? 0) - reward.cost
  return {
    title: `Получить «${reward.title}»?`,
    text: `Спишется ${pointsText(reward.cost)}. Останется ${pointsText(Math.max(left, 0))}.`,
    action: 'Получить',
    cancel: 'Не сейчас',
    tone: 'accent',
    icon: IconGift,
  } as const
})
</script>

<template>
  <AppConfirm
    v-if="pending && view"
    v-model:open="isAsking"
    :title="view.title"
    :text="view.text"
    :action="view.action"
    :cancel="view.cancel"
    :tone="view.tone"
    :loading="busyId !== undefined"
    @confirm="pending.confirm"
  >
    <template #icon><component :is="view.icon" /></template>
  </AppConfirm>
</template>
