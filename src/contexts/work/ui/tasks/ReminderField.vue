<script setup lang="ts">
import { computed } from 'vue'

import { toInstant, toLocalTime } from '@/shared/kernel/local-time'
import { AppDatePicker, AppTimeSelect } from '@/shared/ui'

defineProps<{ error?: string }>()

/** Момент в UTC. На экране — день и время пользователя. */
const model = defineModel<string | null>({ required: true })

const DEFAULT_TIME = '09:00'

const local = computed(() => (model.value ? toLocalTime(model.value) : null))

const date = computed({
  get: () => local.value?.date ?? null,
  set(next) {
    model.value = next && toInstant({ date: next, time: local.value?.time ?? DEFAULT_TIME })
  },
})

const time = computed({
  get: () => local.value?.time ?? DEFAULT_TIME,
  set(next) {
    if (local.value) model.value = toInstant({ date: local.value.date, time: next })
  },
})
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
    <AppTimeSelect
      v-if="date"
      v-model="time"
      class="mv-reminder__time"
      label="Время напоминания"
      hide-label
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
