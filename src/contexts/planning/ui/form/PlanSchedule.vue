<script setup lang="ts">
import { computed, ref } from 'vue'

import { todayUtc, type IsoDate } from '@/shared/kernel/iso-date'
import { AppDatePicker, AppSegmented, AppToggleGroup } from '@/shared/ui'

import { withKind, type PlanDraft } from '../../domain/plan-draft'
import { repeatHint, WEEKDAY_OPTIONS } from '../plan-text'

/** Когда проходит план: одна дата или дни недели. */
const { createdOn } = defineProps<{
  errors: Partial<Record<keyof PlanDraft, string>>
  /** `null` — план новый. */
  createdOn: IsoDate | null
}>()

const draft = defineModel<PlanDraft>({ required: true })

const KINDS = [
  { value: 'once', label: 'Разово' },
  { value: 'weekly', label: 'Повторять' },
] as const

const today = todayUtc()
/** Дата, которую подставили мы, а не пользователь. */
const suggested = ref<IsoDate | null>(null)

const kind = computed({
  get: () => draft.value.kind,
  set(next) {
    const changed = withKind(draft.value, next, today)
    if (draft.value.date === null) suggested.value = changed.date
    draft.value = changed
  },
})
const date = computed({
  get: () => draft.value.date,
  set(next) {
    suggested.value = null
    draft.value = { ...draft.value, date: next }
  },
})
const days = computed({
  get: () => draft.value.days,
  set(next) {
    draft.value = { ...draft.value, days: next }
  },
})
</script>

<template>
  <div class="mv-field">
    <span class="mv-field__label" aria-hidden="true">Тип</span>
    <AppSegmented v-model="kind" class="mv-plan-kind" label="Тип" :options="KINDS" />
  </div>
  <AppDatePicker
    v-if="kind === 'once'"
    v-model="date"
    label="Дата"
    placeholder="Выберите дату"
    :hint="suggested && suggested === date ? 'Ближайший из выбранных дней недели' : undefined"
    :error="errors.date"
  />
  <AppToggleGroup
    v-else
    v-model="days"
    label="Дни недели"
    :options="WEEKDAY_OPTIONS"
    :hint="repeatHint({ days, createdOn }, today)"
    :error="errors.days"
  />
</template>

<style>
.mv-plan-kind {
  align-self: flex-start;
}
</style>
