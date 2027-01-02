import type { HttpClient } from '@/shared/http/http-client'

import type { TodayReader } from '../application/ports'
import { createToday } from '../domain/today'
import { toProject, type ProjectDto } from './project-dto'
import { readActiveTasks } from './read-active-tasks'
import { toTask, type TaskDto } from './task-dto'

interface CalendarDto {
  days: { completedTasks: TaskDto[]; projectDeadlines: ProjectDto[] }[]
}

export function createHttpTodayReader(http: HttpClient): TodayReader {
  return {
    async read(today, signal) {
      const day = { query: { from: today, to: today }, signal }
      // Просрочка бывает старше, чем отдаёт календарь.
      const [active, { days }] = await Promise.all([
        readActiveTasks(http, signal),
        http.request<CalendarDto>('GET', '/calendar', day),
      ])
      return createToday(
        {
          active,
          completed: days.flatMap(({ completedTasks }) => completedTasks.map(toTask)),
          projects: days.flatMap(({ projectDeadlines }) => projectDeadlines.map(toProject)),
        },
        today,
      )
    },
  }
}
