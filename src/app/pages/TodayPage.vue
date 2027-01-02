<script setup lang="ts">
import { useNow } from '@vueuse/core'
import { computed } from 'vue'
import IconPlus from '~icons/lucide/plus'
import IconSun from '~icons/lucide/sun'

import { TodayPlans, useTodayPlans } from '@/contexts/planning'
import { TodayProjects, TodayTasks, useTodayWork, useWork } from '@/contexts/work'
import { todayUtc } from '@/shared/kernel/iso-date'
import { formatDate } from '@/shared/text/dates'
import { AppButton, AppEmptyState, AppPage } from '@/shared/ui'

/** Главный экран. Сам ничего не загружает: расставляет то, что дают контексты. */
const now = useNow({ interval: 60_000 })
/** В полночь страница, оставленная открытой, переходит на новый день. */
const today = computed(() => todayUtc(now.value))

const work = useTodayWork(() => today.value)
const plans = useTodayPlans(() => today.value)
const isFree = computed(() => work.isFree.value && plans.isFree.value)

const { editors } = useWork()
</script>

<template>
  <AppPage title="Сегодня" :subtitle="formatDate(today, today)" wide>
    <AppEmptyState
      v-if="isFree"
      title="На сегодня ничего не запланировано"
      text="Здесь появятся задачи со сроком на сегодня, планы по времени и просроченное."
    >
      <template #icon><IconSun /></template>
      <AppButton @click="editors.tasks.create({ deadline: today })">
        <IconPlus />Создать задачу на сегодня
      </AppButton>
    </AppEmptyState>
    <div v-else class="mv-today">
      <TodayPlans class="mv-today__plans" :state="plans" />
      <TodayTasks class="mv-today__tasks" :state="work" />
      <TodayProjects class="mv-today__projects" :state="work" />
    </div>
  </AppPage>
</template>

<style>
.mv-today {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-8);
}

/* На широком экране задачи слева, а планы и проекты — колонкой справа. */
@media (width >= 1024px) {
  .mv-today {
    grid-template-areas:
      'tasks plans'
      'tasks projects';
    grid-template-columns: minmax(0, 1fr) 336px;
    grid-template-rows: auto 1fr;
    align-items: start;
  }

  .mv-today__plans {
    grid-area: plans;
  }

  .mv-today__tasks {
    grid-area: tasks;
  }

  .mv-today__projects {
    grid-area: projects;
  }
}
</style>
