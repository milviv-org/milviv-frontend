<script setup lang="ts">
import { computed, reactive, watch } from 'vue'

import { AppCheckbox, AppEditorSheet, AppInput, AppTextarea, useEditorForm } from '@/shared/ui'

import type { Reward } from '../domain/reward'
import { TITLE_MAX, type RewardDraft } from '../domain/reward-draft'
import { costHint, hiddenHint } from './reward-text'
import { useRewards } from './rewards-injection'

const { reward, initial, isPasswordSet } = defineProps<{
  /** `null` — создаём новую. */
  reward: Reward | null
  initial: RewardDraft
  isPasswordSet: boolean
}>()

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{
  saved: []
  /** Награду изменили в другом месте: форму нужно открыть заново со свежими данными. */
  outdated: [fresh: Reward]
  /** Скрытые награды закрылись, пока форма одной из них была открыта. */
  interrupted: []
}>()

const { rewards, commands, hidden, balance } = useRewards()

const draft = reactive({ ...initial })
const form = useEditorForm({
  open,
  values: () => ({ ...draft }),
  async save() {
    await (reward ? commands.update(reward, draft) : commands.create(draft))
    emit('saved')
  },
  reload: reward && (async () => emit('outdated', await rewards.get(reward.id))),
})
const { errors, isSubmitting } = form

const isUnlocked = computed(() => hidden.isOpen.value)
const isSecret = computed(() => draft.isHidden || reward?.isHidden === true)

// Запрос, который уже ушёл, дожидаемся: иначе скажем «не сохранено», а награда сохранится.
watch([isUnlocked, isSubmitting], () => {
  if (open.value && isSecret.value && !isUnlocked.value && !isSubmitting.value) emit('interrupted')
})
</script>

<template>
  <AppEditorSheet
    :form
    :title="reward ? 'Изменить награду' : 'Новая награда'"
    :action="reward ? 'Сохранить' : 'Создать награду'"
    :subject="`Награду «${reward?.title}»`"
  >
    <AppInput
      v-model="draft.title"
      label="Название"
      placeholder="Например: поход в кино"
      autocomplete="off"
      :max-length="TITLE_MAX"
      :error="errors.title"
    />
    <AppTextarea
      v-model="draft.description"
      label="Описание"
      placeholder="Чем побалуете себя"
      rows="2"
      optional
      :error="errors.description"
    />
    <AppInput
      v-model="draft.cost"
      class="mv-reward-form__cost"
      label="Стоимость"
      inputmode="numeric"
      autocomplete="off"
      :hint="costHint(draft.cost, balance.points.value)"
      :error="errors.cost"
    />
    <div>
      <AppCheckbox
        v-model="draft.isHidden"
        label="Скрытая"
        :description="hiddenHint({ isOpen: isUnlocked, isPasswordSet })"
        :disabled="!isUnlocked"
      />
      <RouterLink
        v-if="!isPasswordSet"
        class="mv-small mv-reward-form__link"
        :to="{ name: 'hidden-rewards' }"
      >
        Задать пароль в Настройках
      </RouterLink>
    </div>
  </AppEditorSheet>
</template>

<style>
.mv-reward-form__cost {
  max-width: 220px;
}

/* Под текстом, а не под галочкой. */
.mv-reward-form__link {
  display: inline-block;
  margin: var(--space-1) 0 0 32px;
}
</style>
