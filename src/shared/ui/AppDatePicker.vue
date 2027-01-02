<script setup lang="ts">
import { parseDate } from '@internationalized/date'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, ref } from 'vue'
import IconCalendar from '~icons/lucide/calendar'

import { todayUtc, type IsoDate } from '../kernel/iso-date'
import { formatDate } from '../text/dates'
import AppCalendar from './AppCalendar.vue'
import AppClearButton from './AppClearButton.vue'
import AppField from './AppField.vue'
// Второй <style src> с общим файлом Vue-плагин путает с первым, поэтому импорт.
import './chip.css'

/** Выбор дня. Дату всегда можно очистить, тогда модель — `null`. */
const { today = todayUtc() } = defineProps<{
  label: string
  /** Текст пустого поля: «Без срока». */
  placeholder: string
  hint?: string
  error?: string
  optional?: boolean
  /** По умолчанию — по UTC, как считает сроки сервер. Для времени на часах нужен местный день. */
  today?: IsoDate
}>()

const model = defineModel<IsoDate | null>({ required: true })

const isOpen = ref(false)

const quick = computed(() =>
  [
    { label: 'Сегодня', days: 0 },
    { label: 'Завтра', days: 1 },
    { label: 'Через неделю', days: 7 },
  ].map(({ label, days }) => ({ label, date: parseDate(today).add({ days }).toString() })),
)

function pick(date: IsoDate) {
  model.value = date
  isOpen.value = false
}
</script>

<template>
  <AppField v-slot="{ control }" :label :hint :error :optional>
    <PopoverRoot v-model:open="isOpen">
      <PopoverTrigger
        class="mv-input mv-date"
        :data-placeholder="model === null || undefined"
        v-bind="control"
      >
        <IconCalendar />
        <span class="mv-date__value">{{ model ? formatDate(model) : placeholder }}</span>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          class="mv-popover"
          align="start"
          :side-offset="4"
          :collision-padding="8"
          :aria-label="label"
        >
          <div class="mv-date__quick">
            <button
              v-for="item in quick"
              :key="item.date"
              type="button"
              class="mv-chip"
              :aria-pressed="item.date === model"
              @click="pick(item.date)"
            >
              {{ item.label }}
            </button>
          </div>
          <AppCalendar :model-value="model" :today @update:model-value="pick" />
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
    <AppClearButton v-if="model" :label @click="model = null" />
  </AppField>
</template>

<style src="./calendar.css"></style>
