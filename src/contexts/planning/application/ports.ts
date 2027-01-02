import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'
import type { Period } from '@/shared/kernel/period'

import type { CalendarDay } from '../domain/calendar'
import type { Plan } from '../domain/plan'
import type { PlanFields } from '../domain/plan-draft'

export interface PlanRepository {
  /** Разовые по дате, затем повторяющиеся. */
  ofTask(taskId: string, signal?: AbortSignal): Promise<readonly Plan[]>
  create(fields: PlanFields): Promise<void>
  /** Версии у плана нет: побеждает последнее сохранение. */
  update(id: string, fields: PlanFields): Promise<void>
  remove(id: string): Promise<void>
}

export interface CalendarReader {
  /** Каждый день периода, даже пустой. Период — не длиннее 62 дней. */
  days(period: Period, signal?: AbortSignal): Promise<readonly CalendarDay[]>
}

/** Задача для выбора в форме плана. */
export interface TaskOption {
  readonly id: string
  readonly title: string
  readonly difficulty: Difficulty
  readonly points: number
  readonly deadline: IsoDate | null
}

export interface TaskCatalog {
  active(signal?: AbortSignal): Promise<readonly TaskOption[]>
  get(id: string, signal?: AbortSignal): Promise<TaskOption>
}
