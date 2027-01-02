import type { IsoDate } from '@/shared/kernel/iso-date'

import type { Plan } from '../domain/plan'
import type { PlanFields } from '../domain/plan-draft'
import type { Weekday } from '@/shared/kernel/weekday'

export interface PlanDto {
  id: string
  taskId: string | null
  title: string
  description: string | null
  planDate: IsoDate | null
  daysOfWeek: Weekday[] | null
  /** `HH:MM:SS` */
  timeFrom: string
  timeTo: string
  createdAt: string
}

const withoutSeconds = (time: string) => time.slice(0, 5)

export function toPlan(dto: PlanDto): Plan {
  return {
    id: dto.id,
    taskId: dto.taskId,
    title: dto.title,
    description: dto.description,
    schedule: dto.planDate
      ? { kind: 'once', date: dto.planDate }
      : { kind: 'weekly', days: dto.daysOfWeek ?? [] },
    timeFrom: withoutSeconds(dto.timeFrom),
    timeTo: withoutSeconds(dto.timeTo),
    createdOn: dto.createdAt.slice(0, 10),
  }
}

/** PUT заменяет план целиком, поэтому всегда отправляем все поля. */
export function toPlanBody(fields: PlanFields) {
  const { schedule } = fields
  return {
    title: fields.title,
    description: fields.description || null,
    taskId: fields.taskId,
    planDate: schedule.kind === 'once' ? schedule.date : null,
    daysOfWeek: schedule.kind === 'weekly' ? schedule.days : null,
    timeFrom: fields.timeFrom,
    timeTo: fields.timeTo,
  }
}
