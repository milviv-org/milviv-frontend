import { computed } from 'vue'

import type { IsoDate } from '@/shared/kernel/iso-date'

import type { TaskOption } from '../../application/ports'
import type { Plan } from '../../domain/plan'
import { usePlanning } from '../planning-injection'
import { usePlanningLoad } from '../use-planning-load'

export interface PlanWithTask {
  readonly plan: Plan
  /** `null` — связанной задачи нет или узнать её название не удалось. */
  readonly task: TaskOption | null
}

/** Планы на сегодня по времени начала. */
export function useTodayPlans(today: () => IsoDate) {
  const { calendar, tasks } = usePlanning()

  async function load(date: IsoDate, signal: AbortSignal): Promise<readonly PlanWithTask[]> {
    const plans = (await calendar.days({ from: date, to: date }, signal)).flatMap(
      (day) => day.plans,
    )
    const ids = new Set(plans.flatMap(({ taskId }) => taskId ?? []))
    // В плане только номер задачи. Без её названия план всё равно полезен.
    const linked = await Promise.all([...ids].map((id) => tasks.get(id, signal).catch(() => null)))
    return plans.map((plan) => ({
      plan,
      task: linked.find((task) => task?.id === plan.taskId) ?? null,
    }))
  }

  const { data, error, reload } = usePlanningLoad(today, load, ['plansChanged', 'workChanged'])
  /** Точно известно, что планов нет. */
  const isFree = computed(() => !error.value && data.value?.length === 0)

  return { data, error, reload, isFree }
}

export type TodayPlansState = ReturnType<typeof useTodayPlans>
