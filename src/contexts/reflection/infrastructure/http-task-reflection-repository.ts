import type { HttpClient } from '@/shared/http/http-client'

import type { TaskReflectionRepository } from '../application/ports'
import type { Answer, TaskReflection } from '../domain/task-reflection'
import { toQuestion, type QuestionDto } from './question-dto'

interface AnswerDto {
  id: number
  questionId: string | null
  questionText: string
  answer: string
  createdAt: string
}

interface TaskReflectionDto {
  questions: QuestionDto[]
  answers: AnswerDto[]
}

export function createHttpTaskReflectionRepository(http: HttpClient): TaskReflectionRepository {
  const path = (taskId: string) => `/reflection/tasks/${taskId}`

  return {
    async get(taskId, signal) {
      return toReflection(await http.request<TaskReflectionDto>('GET', path(taskId), { signal }))
    },
    async setQuestions(taskId, questionIds) {
      const url = `${path(taskId)}/questions`
      return toReflection(
        await http.request<TaskReflectionDto>('PUT', url, { body: { questionIds } }),
      )
    },
    async answer(taskId, answers) {
      const body = {
        answers: answers.map(({ questionId, text }) => ({ questionId, answer: text })),
      }
      const url = `${path(taskId)}/answers`
      return toReflection(await http.request<TaskReflectionDto>('POST', url, { body }))
    },
  }
}

const toReflection = ({ questions, answers }: TaskReflectionDto): TaskReflection => ({
  questions: questions.map(toQuestion),
  answers: answers.map(toAnswer),
})

const toAnswer = (dto: AnswerDto): Answer => ({
  id: dto.id,
  questionId: dto.questionId,
  question: dto.questionText,
  text: dto.answer,
  createdAt: dto.createdAt,
})
