import * as v from 'valibot'

import { validOrThrow } from '@/shared/kernel/app-error'
import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'
import { formatDate, formatDayMonth } from '@/shared/text/dates'

import { defaultPoints } from './difficulty'
import type { ProjectRef } from './parents'
import type { Task } from './task'
import { textFields } from './text-fields'

/** Всё, что пользователь может изменить в задаче. */
export interface TaskDraft {
  readonly title: string
  readonly description: string
  readonly difficulty: Difficulty
  /** `null` — баллы определяет сложность. */
  readonly customPoints: number | null
  readonly startDate: IsoDate | null
  readonly deadline: IsoDate | null
  readonly reminderAt: string | null
  readonly projectId: string | null
  readonly goalId: string | null
}

const POINTS_MAX = 1000
const POINTS_HINT = `Баллы — от 1 до ${POINTS_MAX}`

/** Правила отдельных полей. У остальных полей черновика значения выбирают из готовых. */
const FieldsSchema = v.looseObject({
  ...textFields,
  customPoints: v.nullable(
    v.pipe(
      v.number(POINTS_HINT),
      v.integer(POINTS_HINT),
      v.minValue(1, POINTS_HINT),
      v.maxValue(POINTS_MAX, POINTS_HINT),
    ),
  ),
})

export const emptyDraft: TaskDraft = {
  title: '',
  description: '',
  difficulty: 'NOVICE',
  customPoints: null,
  startDate: null,
  deadline: null,
  reminderAt: null,
  projectId: null,
  goalId: null,
}

export function draftOf(task: Task): TaskDraft {
  return {
    title: task.title,
    description: task.description ?? '',
    difficulty: task.difficulty,
    // Сервер не хранит, задал ли баллы пользователь, — узнаём по отличию от сложности.
    customPoints: task.points === defaultPoints(task.difficulty) ? null : task.points,
    startDate: task.startDate,
    deadline: task.deadline,
    reminderAt: task.reminderAt,
    projectId: task.projectId,
    goalId: task.goalId,
  }
}

/** Проверяет черновик. `project` — проект, к которому привязана задача, если он известен. */
export function parseDraft(draft: TaskDraft, project: ProjectRef | null): TaskDraft {
  const fields = v.safeParse(FieldsSchema, draft, { abortPipeEarly: true })
  const deadlineProblem = findDeadlineProblem(draft, project)
  // Ошибку в сроке показываем вместе с остальными, а не после их исправления.
  if (deadlineProblem) {
    const issue = { path: [{ key: 'deadline' }], message: deadlineProblem }
    return validOrThrow({ success: false, issues: [...(fields.issues ?? []), issue] })
  }
  return { ...draft, ...validOrThrow(fields) }
}

function findDeadlineProblem(draft: TaskDraft, project: ProjectRef | null): string | null {
  const { startDate, deadline } = draft
  if (!deadline) return null
  if (startDate && deadline < startDate) {
    return `Срок не может быть раньше начала (${formatDate(startDate)})`
  }
  if (project?.deadline && deadline > project.deadline) {
    return `Срок не может быть позже срока проекта (${formatDayMonth(project.deadline)})`
  }
  return null
}
