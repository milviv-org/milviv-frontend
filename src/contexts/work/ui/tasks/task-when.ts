import { todayUtc } from '@/shared/kernel/iso-date'
import { formatDeadline, formatMoment } from '@/shared/text/dates'

import type { Task } from '../../domain/task'

interface TaskWhen {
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

function dueOf(task: Task, deadline: string): TaskWhen['due'] {
  if (task.overdue) return 'overdue'
  return deadline === todayUtc() ? 'today' : 'later'
}
