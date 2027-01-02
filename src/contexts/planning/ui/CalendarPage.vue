<script setup lang="ts">
import { useMediaQuery, useNow } from '@vueuse/core'
import { computed } from 'vue'
import IconPlan from '~icons/lucide/calendar-plus'

import { todayUtc } from '@/shared/kernel/iso-date'
import { AppCreateButton, AppLoadError, AppPage } from '@/shared/ui'

import { useCalendarAddress } from './calendar-address'
import CalendarLegend from './CalendarLegend.vue'
import CalendarToolbar from './CalendarToolbar.vue'
import DayPanel from './day/DayPanel.vue'
import MonthGrid from './month/MonthGrid.vue'
import { usePlanning } from './planning-injection'
import { useCalendar } from './use-calendar'
import WeekByDay from './week/WeekByDay.vue'
import WeekGrid from './week/WeekGrid.vue'

const { editor } = usePlanning()

const now = useNow({ interval: 60_000 })
const today = computed(() => todayUtc(now.value))

const address = useCalendarAddress(today)
const { view, date, period, day } = address
const { days, isUnknown, error, isLoading, reload } = useCalendar(() => period.value)

/** Семь колонок на телефоне не прочитать: там неделя — это один день и переключатель. */
const hasWeekGrid = useMediaQuery('(width >= 768px)')
/** Рядом с сеткой месяца панель помещается только на широком экране. */
const isWide = useMediaQuery('(width >= 1280px)')
const isPanelBeside = computed(() => view.value === 'month' && isWide.value)

const openedDay = computed(() => days.value.find((item) => item.date === day.value) ?? null)

/** Форма сразу предлагает день, на который пользователь смотрит. */
function plan() {
  const isOneDay = view.value === 'week' && !hasWeekGrid.value
  editor.create({ date: day.value ?? (isOneDay ? date.value : today.value) })
}
</script>

<template>
  <AppPage title="Календарь" wide>
    <template #actions>
      <AppCreateButton label="Запланировать" @click="plan"><IconPlan /></AppCreateButton>
    </template>
    <div class="mv-calendar">
      <CalendarToolbar
        :view
        :period
        :is-loading="isLoading"
        @view="address.showView"
        @step="address.step"
        @today="address.showDate(today)"
      />
      <AppLoadError v-if="error" :error @retry="reload" />
      <div v-else class="mv-calendar__body" :data-beside="(isPanelBeside && !!day) || undefined">
        <div class="mv-calendar__main">
          <MonthGrid v-if="view === 'month'" :days :today :opened="day" @open="address.openDay" />
          <WeekGrid
            v-else-if="hasWeekGrid"
            :days
            :now
            :today
            @open="address.openDay"
            @edit="editor.edit"
          />
          <WeekByDay
            v-else
            :days
            :date
            :now
            :today
            @select="address.showDate"
            @open="address.openDay"
            @edit="editor.edit"
          />
          <CalendarLegend :view />
        </div>
        <DayPanel
          :day="openedDay"
          :today
          :beside="isPanelBeside"
          :is-loading="day !== null && isUnknown(day)"
          @close="address.closeDay"
        />
      </div>
    </div>
  </AppPage>
</template>

<style src="./calendar-marks.css"></style>

<style>
.mv-calendar,
.mv-calendar__main {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.mv-calendar__body[data-beside] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  align-items: start;
  gap: var(--space-6);
}

@media (width >= 1024px) {
  .mv-calendar {
    gap: var(--space-5);
  }
}
</style>
