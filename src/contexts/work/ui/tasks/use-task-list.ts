import { onScopeDispose } from 'vue'

import type { TaskFilter } from '../../application/ports'
import type { Task } from '../../domain/task'
import { useLiveLoad } from '../use-live-load'
import { useWork } from '../work-injection'

interface TaskListParams {
  readonly filter: TaskFilter
  readonly page: number
}

/** Список задач, который сам узнаёт об изменениях, откуда бы их ни сделали. */
export function useTaskList(params: () => TaskListParams) {
  const { tasks, events } = useWork()
  const list = useLiveLoad(params, ({ filter, page }, signal) => tasks.list(filter, page, signal), [
    'taskCreated',
    'taskRemoved',
  ])

  /** Задача остаётся на месте, даже если больше не подходит под фильтр: так видно, что с ней стало. */
  function replace({ task }: { task: Task }) {
    const current = list.data.value
    if (!current) return
    list.data.value = {
      ...current,
      items: current.items.map((item) => (item.id === task.id ? task : item)),
    }
  }

  const subscriptions = [
    events.subscribe('taskUpdated', replace),
    events.subscribe('taskCompleted', replace),
  ]
  onScopeDispose(() => subscriptions.forEach((unsubscribe) => unsubscribe()))

  return list
}
