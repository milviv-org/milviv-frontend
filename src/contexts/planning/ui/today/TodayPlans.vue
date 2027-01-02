<script setup lang="ts">
import { computed } from 'vue'
import IconTask from '~icons/lucide/list-checks'

import { AppLoadError, AppSection, AppSkeleton } from '@/shared/ui'

import type { Plan } from '../../domain/plan'
import { daysText } from '../plan-text'
import PlanCard from '../PlanCard.vue'
import type { TodayPlansState } from './use-today-plans'

const { state } = defineProps<{ state: TodayPlansState }>()

const error = computed(() => state.error.value)
const plans = computed(() => state.data.value)

const repeatText = ({ schedule }: Plan) =>
  schedule.kind === 'weekly' ? daysText(schedule.days) : undefined
</script>

<template>
  <AppSection title="Планы на сегодня">
    <AppLoadError v-if="error" :error @retry="state.reload" />
    <div v-else-if="!plans" class="mv-plan-list" role="status" aria-label="Загрузка планов">
      <AppSkeleton v-for="index in 3" :key="index" height="68px" />
    </div>
    <p v-else-if="!plans.length" class="mv-muted">Время ни под что не запланировано.</p>
    <ul v-else class="mv-plan-list">
      <PlanCard
        v-for="{ plan, task } in plans"
        :key="plan.id"
        :plan
        :when="repeatText(plan)"
        editable
      >
        <RouterLink
          v-if="task"
          class="mv-plan-card__note mv-plan-card__link"
          :to="{ name: 'task', params: { id: task.id } }"
        >
          <IconTask /><span class="mv-sr-only">Задача: </span>{{ task.title }}
        </RouterLink>
      </PlanCard>
    </ul>
  </AppSection>
</template>

<style>
/* Ссылка лежит поверх карточки, которая нажимается целиком. */
.mv-plan-card__link {
  position: relative;
  z-index: 1;
}

.mv-plan-card__link:hover {
  color: var(--color-accent);
}
</style>
