<script setup lang="ts">
import { parseDate, type DateValue } from '@internationalized/date'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
} from 'reka-ui'
import { computed } from 'vue'
import IconLeft from '~icons/lucide/chevron-left'
import IconRight from '~icons/lucide/chevron-right'

import type { IsoDate } from '../kernel/iso-date'
import AppIconButton from './AppIconButton.vue'

/** Сетка месяца. Деталь AppDatePicker. */
const { modelValue, today } = defineProps<{ modelValue: IsoDate | null; today: IsoDate }>()
const emit = defineEmits<{ 'update:modelValue': [date: IsoDate] }>()

const selected = computed(() => (modelValue ? parseDate(modelValue) : undefined))

/** Повторный выбор того же дня Reka UI считает отменой, а мы — подтверждением. */
function onSelect(date: DateValue | undefined) {
  emit('update:modelValue', date?.toString() ?? modelValue ?? today)
}
</script>

<template>
  <CalendarRoot
    v-slot="{ weekDays, grid }"
    class="mv-cal"
    locale="ru-RU"
    fixed-weeks
    initial-focus
    :week-starts-on="1"
    :model-value="selected"
    :default-placeholder="selected ?? parseDate(today)"
    @update:model-value="onSelect"
  >
    <CalendarHeader class="mv-cal__head">
      <CalendarPrev as-child>
        <AppIconButton label="Предыдущий месяц" size="sm" :tooltip="false">
          <IconLeft />
        </AppIconButton>
      </CalendarPrev>
      <CalendarHeading class="mv-cal__title" />
      <CalendarNext as-child>
        <AppIconButton label="Следующий месяц" size="sm" :tooltip="false">
          <IconRight />
        </AppIconButton>
      </CalendarNext>
    </CalendarHeader>
    <CalendarGrid v-for="month in grid" :key="month.value.toString()">
      <CalendarGridHead>
        <CalendarGridRow class="mv-cal__row">
          <CalendarHeadCell v-for="day in weekDays" :key="day" class="mv-cal__dow">
            {{ day }}
          </CalendarHeadCell>
        </CalendarGridRow>
      </CalendarGridHead>
      <CalendarGridBody>
        <CalendarGridRow v-for="(week, i) in month.rows" :key="i" class="mv-cal__row">
          <CalendarCell v-for="day in week" :key="day.toString()" :date="day">
            <CalendarCellTrigger
              class="mv-cal__day"
              :day
              :month="month.value"
              :data-current="day.toString() === today || undefined"
            />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>
  </CalendarRoot>
</template>
