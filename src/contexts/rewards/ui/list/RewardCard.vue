<script setup lang="ts">
import { computed } from 'vue'
import IconEllipsis from '~icons/lucide/ellipsis'
import IconGem from '~icons/lucide/gem'
import IconGift from '~icons/lucide/gift'
import IconLock from '~icons/lucide/lock'
import IconPencil from '~icons/lucide/pencil'
import IconTrash from '~icons/lucide/trash-2'

import { formatNumber } from '@/shared/text/number'
import { AppButton, AppIconButton, AppMenu, AppMenuItem, AppProgress } from '@/shared/ui'

import { canAfford, type Reward } from '../../domain/reward'
import { pointsText } from '../reward-text'
import { anchorOf } from '../rewards-address'

const { reward, balance } = defineProps<{
  reward: Reward
  /** `null` — ещё не известен. */
  balance: number | null
  /** Награду только что получили. */
  redeemed: boolean
}>()

const emit = defineEmits<{ redeem: []; edit: []; remove: [] }>()

const isAffordable = computed(() => canAfford(reward, balance))
</script>

<template>
  <li
    :id="anchorOf(reward.id)"
    class="mv-reward"
    :data-redeemed="redeemed || undefined"
    :data-target="$route.hash === `#${anchorOf(reward.id)}` || undefined"
  >
    <span class="mv-reward__icon" :data-hidden="reward.isHidden || undefined" aria-hidden="true">
      <component :is="reward.isHidden ? IconLock : IconGift" />
    </span>
    <div class="mv-reward__text">
      <h3 class="mv-reward__title">{{ reward.title }}</h3>
      <p v-if="reward.description" class="mv-reward__note">{{ reward.description }}</p>
      <p v-if="reward.isHidden" class="mv-reward__note">Скрытая награда</p>
    </div>
    <div class="mv-reward__side">
      <span class="mv-reward__cost" :aria-label="pointsText(reward.cost)">
        <IconGem />{{ formatNumber(reward.cost) }}
      </span>
      <AppMenu>
        <template #trigger>
          <AppIconButton :label="`Действия: ${reward.title}`" size="sm" :tooltip="false">
            <IconEllipsis />
          </AppIconButton>
        </template>
        <AppMenuItem @select="emit('edit')">
          <template #icon><IconPencil /></template>Изменить
        </AppMenuItem>
        <AppMenuItem danger @select="emit('remove')">
          <template #icon><IconTrash /></template>Удалить
        </AppMenuItem>
      </AppMenu>
    </div>
    <div class="mv-reward__foot">
      <div v-if="balance !== null" class="mv-reward__progress">
        <span
          >{{ formatNumber(Math.min(balance, reward.cost)) }} /
          {{ formatNumber(reward.cost) }}</span
        >
        <span :data-enough="isAffordable || undefined">
          {{ isAffordable ? 'Хватает баллов' : `Осталось ${pointsText(reward.cost - balance)}` }}
        </span>
        <AppProgress :done="balance" :total="reward.cost" label="Накоплено баллов" />
      </div>
      <AppButton
        :disabled="!isAffordable"
        :aria-label="`Получить «${reward.title}» за ${pointsText(reward.cost)}`"
        @click="emit('redeem')"
      >
        <IconGift />Получить
      </AppButton>
    </div>
  </li>
</template>

<style src="./reward-card.css"></style>
