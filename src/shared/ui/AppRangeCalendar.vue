<script setup lang="ts">
import { parseDate } from '@internationalized/date'
import {
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeader,
  RangeCalendarHeading,
  RangeCalendarNext,
  RangeCalendarPrev,
  RangeCalendarRoot,
  type DateRange,
} from 'reka-ui'
import { computed } from 'vue'
import IconLeft from '~icons/lucide/chevron-left'
import IconRight from '~icons/lucide/chevron-right'

import type { IsoDate } from '../kernel/iso-date'
import type { Period } from '../kernel/period'
import AppIconButton from './AppIconButton.vue'

/** Сетка месяца, где выбирают первый и последний день. Деталь AppPeriodPicker. */
const { modelValue, max } = defineProps<{ modelValue: Period; max: IsoDate }>()
const emit = defineEmits<{ 'update:modelValue': [period: Period] }>()

const selected = computed(() => ({
  start: parseDate(modelValue.from),
  end: parseDate(modelValue.to),
}))

/** После первого нажатия конца ещё нет: ждём второго. */
function onSelect({ start, end }: DateRange) {
  if (start && end) emit('update:modelValue', { from: start.toString(), to: end.toString() })
}
</script>

<template>
  <RangeCalendarRoot
    v-slot="{ weekDays, grid }"
    class="mv-cal"
    locale="ru-RU"
    fixed-weeks
    initial-focus
    :week-starts-on="1"
    :default-value="selected"
    :default-placeholder="selected.end"
    :max-value="parseDate(max)"
    @update:model-value="onSelect"
  >
    <RangeCalendarHeader class="mv-cal__head">
      <RangeCalendarPrev as-child>
        <AppIconButton label="Предыдущий месяц" size="sm" :tooltip="false">
          <IconLeft />
        </AppIconButton>
      </RangeCalendarPrev>
      <RangeCalendarHeading class="mv-cal__title" />
      <RangeCalendarNext as-child>
        <AppIconButton label="Следующий месяц" size="sm" :tooltip="false">
          <IconRight />
        </AppIconButton>
      </RangeCalendarNext>
    </RangeCalendarHeader>
    <RangeCalendarGrid v-for="month in grid" :key="month.value.toString()">
      <RangeCalendarGridHead>
        <RangeCalendarGridRow class="mv-cal__row">
          <RangeCalendarHeadCell v-for="day in weekDays" :key="day" class="mv-cal__dow">
            {{ day }}
          </RangeCalendarHeadCell>
        </RangeCalendarGridRow>
      </RangeCalendarGridHead>
      <RangeCalendarGridBody>
        <RangeCalendarGridRow v-for="(week, i) in month.rows" :key="i" class="mv-cal__row">
          <RangeCalendarCell v-for="day in week" :key="day.toString()" :date="day">
            <RangeCalendarCellTrigger
              class="mv-cal__day mv-cal__day--range"
              :day
              :month="month.value"
              :data-current="day.toString() === max || undefined"
            />
          </RangeCalendarCell>
        </RangeCalendarGridRow>
      </RangeCalendarGridBody>
    </RangeCalendarGrid>
  </RangeCalendarRoot>
</template>

<style>
/* Дни между первым и последним, в том числе пока второй ещё выбирают. */
.mv-cal__day--range:is([data-selected], [data-highlighted]) {
  background: var(--color-accent-soft);
  box-shadow: none;
  color: var(--color-text);
  font-weight: 500;
}

.mv-cal__day--range:is([data-selection-start], [data-selection-end]) {
  background: var(--color-accent);
  color: var(--color-accent-contrast);
  font-weight: 700;
}

.mv-cal__day--range[data-disabled] {
  background: none;
  color: var(--color-text-muted);
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}
</style>
