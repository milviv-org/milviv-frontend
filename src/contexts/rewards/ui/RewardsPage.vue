<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import IconGift from '~icons/lucide/gift'

import { AppCreateButton, AppLoadError, AppPage, AppTabs } from '@/shared/ui'

import BalanceCard from './BalanceCard.vue'
import HiddenRewardsStatus from './HiddenRewardsStatus.vue'
import HiddenRewardsUnlock from './HiddenRewardsUnlock.vue'
import PointsHistory from './history/PointsHistory.vue'
import HiddenRewardsBlock from './list/HiddenRewardsBlock.vue'
import RewardList from './list/RewardList.vue'
import RewardListSkeleton from './list/RewardListSkeleton.vue'
import RewardConfirm from './RewardConfirm.vue'
import RewardForm from './RewardForm.vue'
import { useRewardsAddress } from './rewards-address'
import { useRewards } from './rewards-injection'
import { useAutoClose } from './use-auto-close'
import { useRewardActions } from './use-reward-actions'
import { useRewardEditor } from './use-reward-editor'
import { useRewardList } from './use-reward-list'

const TABS = [
  { value: 'list', label: 'Награды' },
  { value: 'history', label: 'История баллов' },
] as const

const { hidden } = useRewards()
const { tab } = useRewardsAddress()
const { items, isPasswordSet, error, reload } = useRewardList()
const { request, isOpen: isFormOpen, create, edit, interrupt } = useRewardEditor()
const { itemActions, redeemedId, askRedeem, askRemove } = useRewardActions(reload)
const { pending, isAsking } = itemActions

const isUnlockOpen = ref(false)
const isUnlocked = computed(() => hidden.isOpen.value)

useAutoClose(hidden, () => isFormOpen.value || isAsking.value)

// Вопрос о скрытой награде пропадает вместе с ней и сразу: анимация показала бы название.
watch(isUnlocked, (isOpen) => {
  if (isOpen || !pending.value?.question.reward.isHidden) return
  isAsking.value = false
  pending.value = undefined
})
</script>

<template>
  <AppPage title="Награды">
    <template #actions>
      <AppCreateButton label="Создать награду" @click="create()"><IconGift /></AppCreateButton>
    </template>
    <BalanceCard />
    <AppTabs v-model="tab" class="mv-rewards-tabs" :tabs="TABS" label="Разделы наград">
      <HiddenRewardsStatus v-if="isUnlocked" @close="hidden.close" />
      <!-- Новый ключ: вместе с закрытыми наградами стираются и записи, где видны их названия. -->
      <PointsHistory v-if="tab === 'history'" :key="String(isUnlocked)" :rewards="items ?? []" />
      <AppLoadError v-else-if="error" :error @retry="reload" />
      <RewardListSkeleton v-else-if="!items" />
      <div v-else class="mv-reward-list">
        <RewardList
          :rewards="items"
          :redeemed-id="redeemedId"
          @create="create()"
          @redeem="askRedeem"
          @edit="edit"
          @remove="askRemove"
        />
        <HiddenRewardsBlock
          v-if="!isUnlocked"
          :is-password-set="isPasswordSet"
          @open="isUnlockOpen = true"
        />
      </div>
    </AppTabs>
  </AppPage>
  <RewardForm
    v-if="request"
    :key="request.id"
    v-model:open="isFormOpen"
    :reward="request.item"
    :initial="request.draft"
    :is-password-set="isPasswordSet"
    @saved="reload"
    @outdated="edit"
    @interrupted="interrupt"
  />
  <RewardConfirm :actions="itemActions" />
  <HiddenRewardsUnlock v-model:open="isUnlockOpen" />
</template>

<style>
.mv-rewards-tabs > [role='tabpanel'] {
  margin-top: var(--space-4);
}
</style>
