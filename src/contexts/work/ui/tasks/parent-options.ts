import type { ChoiceOption } from '@/shared/ui'
import { formatDayMonth } from '@/shared/text/dates'

import type { ProjectRef } from '../../domain/parents'

const CLOSED = { COMPLETED: 'завершён', CANCELLED: 'отменён' } as const

/** Выбрать можно только активный проект. Закрытый виден, если задача уже в нём. */
export function projectOptions(
  projects: readonly ProjectRef[],
  currentId: string | null,
): ChoiceOption[] {
  return projects
    .filter((project) => project.status === 'ACTIVE' || project.id === currentId)
    .map(({ id, title, status }) =>
      status === 'ACTIVE'
        ? { value: id, label: title }
        : { value: id, label: `${title} — ${CLOSED[status]}`, disabled: true },
    )
}

export function projectHint(project: ProjectRef | null): string | undefined {
  if (!project) return undefined
  if (project.status !== 'ACTIVE') {
    return `Проект ${CLOSED[project.status]}. Если выбрать другой, вернуть этот будет нельзя.`
  }
  return project.deadline
    ? `Срок проекта — ${formatDayMonth(project.deadline)}`
    : 'Срок проекта не задан'
}
