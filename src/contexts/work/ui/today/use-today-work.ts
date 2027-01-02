import { computed, onScopeDispose } from 'vue'

import type { IsoDate } from '@/shared/kernel/iso-date'

import {
  isFreeToday,
  placeTask,
  replaceTask,
  withoutTask,
  type TodayWork,
} from '../../domain/today'
import { useLiveLoad } from '../use-live-load'
import { useWork } from '../work-injection'

/** Задачи и проекты на сегодня. Изменения задач видны сразу, без новой загрузки. */
export function useTodayWork(today: () => IsoDate) {
  const { today: reader, events } = useWork()
  const { data, error, reload } = useLiveLoad(today, reader.read, [
    'projectCreated',
    'projectUpdated',
    'projectRemoved',
  ])

  function change(next: (work: TodayWork) => TodayWork) {
    if (data.value) data.value = next(data.value)
  }

  const subscriptions = [
    events.subscribe('taskCreated', ({ task }) => change((work) => placeTask(work, task, today()))),
    events.subscribe('taskUpdated', ({ task }) => change((work) => placeTask(work, task, today()))),
    events.subscribe('taskCompleted', ({ task }) => change((work) => replaceTask(work, task))),
    events.subscribe('taskRemoved', ({ taskId }) => change((work) => withoutTask(work, taskId))),
  ]
  onScopeDispose(() => subscriptions.forEach((unsubscribe) => unsubscribe()))

  /** Точно известно, что показывать нечего. */
  const isFree = computed(() => !error.value && !!data.value && isFreeToday(data.value))

  return { today, data, error, reload, isFree }
}

export type TodayWorkState = ReturnType<typeof useTodayWork>
