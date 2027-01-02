import type { HttpClient } from '@/shared/http/http-client'
import { readAll } from '@/shared/http/read-pages'

import type { TodayReader } from '../application/ports'
import { createToday } from '../domain/today'
import { toProject, type ProjectDto } from './project-dto'
import { toTask, type TaskDto } from './task-dto'

interface CalendarDto {
  days: { completedTasks: TaskDto[]; projectDeadlines: ProjectDto[] }[]
}

export function createHttpTodayReader(http: HttpClient): TodayReader {
  return {
    async read(today, signal) {
      const day = { query: { from: today, to: today }, signal }
      // Отбора по сроку у API нет, а просрочка бывает старше, чем отдаёт календарь.
      const [active, { days }] = await Promise.all([
        readAll<TaskDto>(http, '/tasks', { query: { status: 'ACTIVE' }, signal }),
        http.request<CalendarDto>('GET', '/calendar', day),
      ])
      return createToday(
        {
          active: active.map(toTask),
          completed: days.flatMap(({ completedTasks }) => completedTasks.map(toTask)),
          projects: days.flatMap(({ projectDeadlines }) => projectDeadlines.map(toProject)),
        },
        today,
      )
    },
  }
}
