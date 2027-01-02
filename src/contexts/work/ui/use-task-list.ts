import { onScopeDispose } from 'vue'

import { useLoad } from '@/shared/vue/use-load'

import type { TaskFilter, TaskPage } from '../application/ports'
import type { Task } from '../domain/task'
import { useWork } from './work-injection'

interface TaskListParams {
  readonly filter: TaskFilter
  readonly page: number
}

/** Список задач, который сам узнаёт об изменениях, откуда бы их ни сделали. */
export function useTaskList(params: () => TaskListParams) {
  const { tasks, events } = useWork()
  const list = useLoad(params, ({ filter, page }, signal) => tasks.list(filter, page, signal))

  /** Задача остаётся на месте, даже если больше не подходит под фильтр: так видно, что с ней стало. */
  function replace({ task }: { task: Task }) {
    const current: TaskPage | undefined = list.data.value
    if (!current) return
    list.data.value = {
      ...current,
      tasks: current.tasks.map((item) => (item.id === task.id ? task : item)),
    }
  }
  const reload = () => void list.reload()

  const subscriptions = [
    events.subscribe('taskUpdated', replace),
    events.subscribe('taskCompleted', replace),
    events.subscribe('taskCreated', reload),
    events.subscribe('taskRemoved', reload),
  ]
  onScopeDispose(() => subscriptions.forEach((unsubscribe) => unsubscribe()))

  return list
}
