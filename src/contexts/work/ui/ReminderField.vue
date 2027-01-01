<script setup lang="ts">
import { computed } from 'vue'

import { toInstant, toLocalTime } from '@/shared/kernel/local-time'
import { AppDatePicker, AppSelect } from '@/shared/ui'

defineProps<{ error?: string }>()

/** Момент в UTC. На экране — день и время пользователя. */
const model = defineModel<string | null>({ required: true })

const DEFAULT_TIME = '09:00'
const HALF_HOURS = Array.from({ length: 48 }, (_, index) => {
  const hours = String(Math.floor(index / 2)).padStart(2, '0')
  return `${hours}:${index % 2 ? '30' : '00'}`
})

const local = computed(() => (model.value ? toLocalTime(model.value) : null))

const date = computed({
  get: () => local.value?.date ?? null,
  set(next) {
    model.value = next && toInstant({ date: next, time: local.value?.time ?? DEFAULT_TIME })
  },
})

const time = computed({
  get: () => local.value?.time ?? null,
  set(next) {
    if (local.value && next) model.value = toInstant({ date: local.value.date, time: next })
  },
})

/** Время могли задать не через эту форму, поэтому «09:10» тоже должно быть в списке. */
const times = computed(() =>
  [...new Set([...HALF_HOURS, ...(time.value ? [time.value] : [])])]
    .sort()
    .map((value) => ({ value, label: value })),
)
</script>

<template>
  <div class="mv-reminder">
    <AppDatePicker
      v-model="date"
      label="Напоминание"
      placeholder="Без напоминания"
      :error
      :today="toLocalTime(new Date()).date"
      optional
    />
    <AppSelect
      v-if="date"
      v-model="time"
      class="mv-reminder__time"
      label="Время напоминания"
      hide-label
      :options="times"
    />
  </div>
</template>

<style>
.mv-reminder {
  display: flex;
  gap: var(--space-2);
}

.mv-reminder > :first-child {
  flex: 1;
}

/* Подпись скрыта, поэтому отступ сверху ставит это поле вровень с соседним. */
.mv-reminder__time {
  width: 104px;
  padding-top: 26px;
}
</style>
