import * as v from 'valibot'

import { validOrThrow } from '@/shared/kernel/app-error'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { Project } from './project'
import { textFields } from './text-fields'

/** Всё, что пользователь может изменить в проекте. */
export interface ProjectDraft {
  readonly title: string
  readonly description: string
  /** Не раньше сроков задач проекта. Это проверяет сервер: все задачи есть только у него. */
  readonly deadline: IsoDate | null
  readonly goalId: string | null
}

export const emptyProjectDraft: ProjectDraft = {
  title: '',
  description: '',
  deadline: null,
  goalId: null,
}

export function projectDraftOf({ title, description, deadline, goalId }: Project): ProjectDraft {
  return { title, description: description ?? '', deadline, goalId }
}

const FieldsSchema = v.looseObject(textFields)

export function parseProjectDraft(draft: ProjectDraft): ProjectDraft {
  return { ...draft, ...validOrThrow(v.safeParse(FieldsSchema, draft, { abortPipeEarly: true })) }
}
