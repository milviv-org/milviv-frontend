import type { HttpClient } from '@/shared/http/http-client'
import { readAll } from '@/shared/http/read-pages'

import type { Task } from '../domain/task'
import { toTask, type TaskDto } from './task-dto'

/** Отбора по сроку и напоминанию у API нет, поэтому читаем все активные. */
export async function readActiveTasks(
  http: HttpClient,
  signal?: AbortSignal,
): Promise<readonly Task[]> {
  const tasks = await readAll<TaskDto>(http, '/tasks', { query: { status: 'ACTIVE' }, signal })
  return tasks.map(toTask)
}
