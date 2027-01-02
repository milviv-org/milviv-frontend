import { onScopeDispose } from 'vue'

import type { Task } from '../../domain/task'
import { useLiveLoad } from '../use-live-load'
import { useWork } from '../work-injection'

/** Задача для своей страницы. Изменения приходят вместе с событием, перечитывать её незачем. */
export function useTask(id: () => string) {
  const { tasks, events } = useWork()
  // Вместе с проектом или целью у задачи пропадает и привязка.
  const loaded = useLiveLoad(id, tasks.get, ['projectRemoved', 'goalRemoved'])

  function replace({ task }: { task: Task }) {
    if (task.id === id()) loaded.data.value = task
  }

  const subscriptions = [
    events.subscribe('taskUpdated', replace),
    events.subscribe('taskCompleted', replace),
  ]
  onScopeDispose(() => subscriptions.forEach((unsubscribe) => unsubscribe()))

  return loaded
}
