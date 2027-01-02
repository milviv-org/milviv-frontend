import { todayUtc } from '@/shared/kernel/iso-date'
import { toLocalTime } from '@/shared/kernel/local-time'
import { formatDeadline, formatMoment } from '@/shared/text/dates'

import type { Task } from '../../domain/task'

export interface TaskWhen {
  readonly text: string
  /** Есть только у срока активной задачи: чем его выделить. */
  readonly due?: 'overdue' | 'today' | 'later'
}

/** Самое важное время задачи: у активной — срок, у закрытой — что с ней стало. */
export function taskWhen(task: Task): TaskWhen {
  if (task.status === 'CANCELLED') return { text: 'отменена' }
  if (task.completedAt) return { text: `выполнена ${formatMoment(task.completedAt)}` }
  if (!task.deadline) return { text: 'без срока' }
  return { text: formatDeadline(task.deadline), due: dueOf(task, task.deadline) }
}

/** Насколько опоздали. Не меняется и после выполнения, чтобы карточка не сменила высоту. */
export function taskDelay({ deadline }: Task): TaskWhen | null {
  return deadline && deadline < todayUtc()
    ? { text: formatDeadline(deadline), due: 'overdue' }
    : null
}

/** «в 09:10» — для списка, где всё выполнено сегодня. */
export function taskDoneTime({ completedAt }: Task): TaskWhen | null {
  return completedAt ? { text: `в ${toLocalTime(completedAt).time}` } : null
}

function dueOf(task: Task, deadline: string): TaskWhen['due'] {
  if (task.overdue) return 'overdue'
  return deadline === todayUtc() ? 'today' : 'later'
}
