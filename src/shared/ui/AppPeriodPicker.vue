<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { ref, useId } from 'vue'
import IconCalendar from '~icons/lucide/calendar'
import IconCircleAlert from '~icons/lucide/circle-alert'

import type { IsoDate } from '../kernel/iso-date'
import type { Period } from '../kernel/period'
import { formatPeriod } from '../text/dates'
import AppButton from './AppButton.vue'
import AppRangeCalendar from './AppRangeCalendar.vue'
import './calendar.css'

/** Выбор периода из прошлого: первый и последний день. */
defineProps<{
  /** Для скринридера: «Период». */
  label: string
  /** Последний доступный день, обычно сегодня. */
  max: IsoDate
  error?: string
}>()

const model = defineModel<Period>({ required: true })

const isOpen = ref(false)
const errorId = useId()

function pick(period: Period) {
  model.value = period
  isOpen.value = false
}
</script>

<template>
  <div class="mv-period">
    <PopoverRoot v-model:open="isOpen">
      <PopoverTrigger as-child>
        <AppButton
          :aria-label="`${label}: ${formatPeriod(model)}`"
          :aria-describedby="error ? errorId : undefined"
        >
          <IconCalendar />{{ formatPeriod(model) }}
        </AppButton>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          class="mv-popover"
          align="end"
          :side-offset="4"
          :collision-padding="8"
          :aria-label="label"
        >
          <AppRangeCalendar :model-value="model" :max @update:model-value="pick" />
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
    <p v-if="error" :id="errorId" class="mv-field__error" role="alert">
      <IconCircleAlert />{{ error }}
    </p>
  </div>
</template>

<style>
.mv-period {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

@media (width >= 768px) {
  .mv-period {
    align-items: flex-end;
  }
}
</style>
