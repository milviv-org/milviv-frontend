<script setup lang="ts">
import { computed } from 'vue'
import IconLeft from '~icons/lucide/chevron-left'
import IconRight from '~icons/lucide/chevron-right'

import { AppButton, AppIconButton, AppSegmented, AppSpinner } from '@/shared/ui'

import type { CalendarView } from '../domain/period'
import type { Period } from '@/shared/kernel/period'
import { periodTitle } from './calendar-text'

const { view, period } = defineProps<{ view: CalendarView; period: Period; isLoading: boolean }>()
const emit = defineEmits<{ view: [view: CalendarView]; step: [step: 1 | -1]; today: [] }>()

const VIEWS = [
  { value: 'month', label: 'Месяц' },
  { value: 'week', label: 'Неделя' },
] as const

const names = computed(() =>
  view === 'month'
    ? { previous: 'Предыдущий месяц', next: 'Следующий месяц' }
    : { previous: 'Предыдущая неделя', next: 'Следующая неделя' },
)
</script>

<template>
  <div class="mv-calendar-bar">
    <AppSegmented
      class="mv-calendar-bar__view"
      label="Вид календаря"
      :options="VIEWS"
      :model-value="view"
      @update:model-value="emit('view', $event)"
    />
    <div class="mv-calendar-bar__nav">
      <AppIconButton :label="names.previous" @click="emit('step', -1)"><IconLeft /></AppIconButton>
      <AppIconButton :label="names.next" class="mv-calendar-bar__next" @click="emit('step', 1)">
        <IconRight />
      </AppIconButton>
      <h2 class="mv-calendar-bar__title" aria-live="polite">{{ periodTitle(view, period) }}</h2>
      <AppButton class="mv-calendar-bar__today" size="sm" @click="emit('today')">Сегодня</AppButton>
      <AppSpinner v-if="isLoading" class="mv-calendar-bar__busy" size="sm" />
    </div>
  </div>
</template>

<style>
.mv-calendar-bar {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.mv-calendar-bar__nav {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.mv-calendar-bar__title {
  font: var(--font-h3);
  text-wrap: balance;
}

@media (width < 768px) {
  .mv-calendar-bar__view {
    display: flex;
  }

  .mv-calendar-bar__view .mv-segmented__item {
    flex: 1;
    height: 38px;
  }

  .mv-calendar-bar__nav .mv-btn {
    height: var(--touch-target);
  }

  .mv-calendar-bar__title {
    flex: 1;
    order: 1;
    text-align: center;
  }

  .mv-calendar-bar__next {
    order: 2;
  }

  .mv-calendar-bar__today {
    order: 3;
  }

  .mv-calendar-bar__busy {
    position: absolute;
    left: 48px;
  }
}

@media (width >= 768px) {
  .mv-calendar-bar {
    flex-direction: row-reverse;
    align-items: center;
    justify-content: space-between;
  }

  .mv-calendar-bar__title {
    margin: 0 var(--space-2) 0 var(--space-1);
    font: var(--font-h2);
  }

  .mv-calendar-bar__busy {
    margin-left: var(--space-2);
  }
}
</style>
