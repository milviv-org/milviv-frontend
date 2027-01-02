import { defineAsyncComponent } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'
import type { EventBus } from '@/shared/kernel/event-bus'
import { createEditor } from '@/shared/vue/editor'

import type { PlanningEvents } from './application/events'
import { createPlanCommands } from './application/plan-commands'
import { emptyPlanDraft, planDraftOf } from './domain/plan-draft'
import { createHttpCalendarReader } from './infrastructure/http-calendar-reader'
import { createHttpPlanRepository } from './infrastructure/http-plan-repository'
import { createHttpTaskCatalog } from './infrastructure/http-task-catalog'
import type { Planning } from './ui/planning-injection'

export type { PlanningEvents }
export { providePlanning } from './ui/planning-injection'
/** Часть экрана «Сегодня». */
export { default as TodayPlans } from './ui/today/TodayPlans.vue'
export { useTodayPlans } from './ui/today/use-today-plans'

interface PlanningOptions {
  readonly http: HttpClient
  readonly events: EventBus<PlanningEvents>
  readonly completeTask: Planning['completeTask']
}

export function createPlanning({ http, events, completeTask }: PlanningOptions): Planning {
  const plans = createHttpPlanRepository(http)
  return {
    plans,
    calendar: createHttpCalendarReader(http),
    tasks: createHttpTaskCatalog(http),
    commands: createPlanCommands(plans, events),
    events,
    editor: createEditor(emptyPlanDraft, planDraftOf),
    completeTask,
  }
}

export const loadCalendarPage = () => import('./ui/CalendarPage.vue')
/** Раздел на странице задачи. */
export const TaskPlans = defineAsyncComponent(() => import('./ui/TaskPlans.vue'))
/** Форма с календарём тяжёлая, а нужна не сразу. */
export const PlanEditor = defineAsyncComponent(() => import('./ui/PlanEditor.vue'))
