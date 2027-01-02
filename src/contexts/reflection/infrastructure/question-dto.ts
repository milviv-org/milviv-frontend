import type { Question } from '../domain/question'

export interface QuestionDto {
  id: string
  text: string
  standard: boolean
  createdAt: string
}

export const toQuestion = ({ id, text, standard, createdAt }: QuestionDto): Question => ({
  id,
  text,
  isStandard: standard,
  createdAt,
})
