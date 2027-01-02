import { daysBetween, todayUtc } from '@/shared/kernel/iso-date'
import { formatDeadline, formatUntil } from '@/shared/text/dates'
import { countOf } from '@/shared/text/number'

import type { Project } from '../../domain/project'
import { isOpen } from '../../domain/status'

interface ProjectDue {
  readonly text: string
  /** Чем выделить. Закрытый проект просрочить уже нельзя. */
  readonly state?: 'today' | 'overdue'
}

export function projectDue(
  project: Pick<Project, 'status' | 'deadline'>,
  today = todayUtc(),
): ProjectDue {
  const { deadline } = project
  if (!deadline) return { text: 'без срока' }
  if (!isOpen(project)) return { text: formatUntil(deadline, today) }

  const days = daysBetween(today, deadline)
  if (days < 0) {
    return { text: `просрочен на ${countOf(-days, ['день', 'дня', 'дней'])}`, state: 'overdue' }
  }
  return { text: formatDeadline(deadline, today), ...(days === 0 && { state: 'today' }) }
}
