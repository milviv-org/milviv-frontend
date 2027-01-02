import * as v from 'valibot'

import { validOrThrow } from '@/shared/kernel/app-error'

import type { Goal } from './goal'
import { textFields } from './text-fields'

/** Всё, что пользователь может изменить в цели. */
export interface GoalDraft {
  readonly title: string
  readonly description: string
}

export const emptyGoalDraft: GoalDraft = { title: '', description: '' }

export function goalDraftOf({ title, description }: Goal): GoalDraft {
  return { title, description: description ?? '' }
}

const FieldsSchema = v.object(textFields)

export function parseGoalDraft(draft: GoalDraft): GoalDraft {
  return validOrThrow(v.safeParse(FieldsSchema, draft, { abortPipeEarly: true }))
}
