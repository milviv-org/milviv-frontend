import type { HttpClient } from '@/shared/http/http-client'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { CalendarReader } from '../application/ports'
import type { CalendarDay, CalendarProject, CalendarTask } from '../domain/calendar'
import { toPlan, type PlanDto } from './plan-dto'

interface CalendarDayDto {
  date: IsoDate
  plans: PlanDto[]
  taskDeadlines: CalendarTask[]
  completedTasks: CalendarTask[]
  projectDeadlines: CalendarProject[]
}

export function createHttpCalendarReader(http: HttpClient): CalendarReader {
  return {
    async days({ from, to }, signal) {
      const { days } = await http.request<{ days: CalendarDayDto[] }>('GET', '/calendar', {
        query: { from, to },
        signal,
      })
      return days.map(toDay)
    },
  }
}

const toDay = (dto: CalendarDayDto): CalendarDay => ({
  date: dto.date,
  plans: dto.plans.map(toPlan),
  taskDeadlines: dto.taskDeadlines.map(toTask),
  completedTasks: dto.completedTasks.map(toTask),
  projectDeadlines: dto.projectDeadlines.map(({ id, title }) => ({ id, title })),
})

const toTask = ({ id, title, difficulty, points }: CalendarTask): CalendarTask => ({
  id,
  title,
  difficulty,
  points,
})
