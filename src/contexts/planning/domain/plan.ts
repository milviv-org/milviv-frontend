import type { IsoDate } from '@/shared/kernel/iso-date'

import type { ClockTime } from './clock'
import type { Weekday } from '@/shared/kernel/weekday'

/** Либо одна дата, либо дни недели. */
export type PlanSchedule =
  | { readonly kind: 'once'; readonly date: IsoDate }
  | { readonly kind: 'weekly'; readonly days: readonly Weekday[] }

export interface Plan {
  readonly id: string
  readonly taskId: string | null
  readonly title: string
  readonly description: string | null
  readonly schedule: PlanSchedule
  readonly timeFrom: ClockTime
  /** Всегда позже `timeFrom`: план не переходит через полночь. */
  readonly timeTo: ClockTime
  /** С этого дня действует повторяющийся план. */
  readonly createdOn: IsoDate
}
