<script setup lang="ts">
import { computed } from 'vue'
import IconGift from '~icons/lucide/gift'

import { AppButton, AppEmptyState } from '@/shared/ui'

import type { Reward } from '../../domain/reward'
import { useRewards } from '../rewards-injection'
import RewardCard from './RewardCard.vue'

defineProps<{ rewards: readonly Reward[]; redeemedId: string | undefined }>()
const emit = defineEmits<{
  create: []
  redeem: [reward: Reward]
  edit: [reward: Reward]
  remove: [reward: Reward]
}>()

const { points } = useRewards().balance
const balance = computed(() => points.value)
</script>

<template>
  <ul v-if="rewards.length" class="mv-reward-list" aria-label="Награды — от дешёвых к дорогим">
    <RewardCard
      v-for="reward in rewards"
      :key="reward.id"
      :reward
      :balance
      :redeemed="reward.id === redeemedId"
      @redeem="emit('redeem', reward)"
      @edit="emit('edit', reward)"
      @remove="emit('remove', reward)"
    />
  </ul>
  <AppEmptyState
    v-else
    title="Пока нет наград"
    text="Награда — то, ради чего приятно копить баллы: поход в кино, новая игра, выходные за городом."
  >
    <template #icon><IconGift /></template>
    <AppButton @click="emit('create')"><IconGift />Создать награду</AppButton>
  </AppEmptyState>
</template>

<style src="./reward-card.css"></style>
