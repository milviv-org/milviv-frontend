import * as v from 'valibot'

import { validOrThrow } from '@/shared/kernel/app-error'

import type { Reward } from './reward'

/** Всё, что пользователь вводит в форме награды. */
export interface RewardDraft {
  readonly title: string
  readonly description: string
  /** Текст из поля: пользователь мог стереть число или ввести пробелы. */
  readonly cost: string
  readonly isHidden: boolean
}

/** Проверенный черновик. */
export interface RewardFields extends Omit<RewardDraft, 'cost'> {
  readonly cost: number
}

export const TITLE_MAX = 255
const DESCRIPTION_MAX = 5000
const COST_MAX = 1_000_000
const COST_HINT = 'Стоимость — от 1 до 1 000 000 баллов'

const FieldsSchema = v.object({
  title: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty('Введите название'),
    v.maxLength(TITLE_MAX, `Название — не больше ${TITLE_MAX} символов`),
  ),
  description: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(DESCRIPTION_MAX, `Описание — не больше ${DESCRIPTION_MAX} символов`),
  ),
  cost: v.pipe(
    v.string(),
    v.transform((text) => text.replaceAll(/\s/g, '')),
    v.nonEmpty('Укажите стоимость'),
    v.transform(Number),
    v.integer(COST_HINT),
    v.minValue(1, COST_HINT),
    v.maxValue(COST_MAX, COST_HINT),
  ),
  isHidden: v.boolean(),
})

export const emptyRewardDraft: RewardDraft = {
  title: '',
  description: '',
  cost: '',
  isHidden: false,
}

export function rewardDraftOf({ title, description, cost, isHidden }: Reward): RewardDraft {
  return { title, description: description ?? '', cost: String(cost), isHidden }
}

export function parseRewardDraft(draft: RewardDraft): RewardFields {
  return validOrThrow(v.safeParse(FieldsSchema, draft, { abortPipeEarly: true }))
}

/** Стоимость, пока её вводят. `null` — ещё не годится. */
export function parseCost(text: string): number | null {
  const result = v.safeParse(FieldsSchema.entries.cost, text)
  return result.success ? result.output : null
}
