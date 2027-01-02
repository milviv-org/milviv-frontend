import { parseQuestionText, type Question } from '../domain/question'
import { filledAnswers, type NewAnswer, type TaskReflection } from '../domain/task-reflection'
import type { QuestionRepository, TaskReflectionRepository } from './ports'

export interface ReflectionCommands {
  /** `existing` — все вопросы пользователя: повторы не принимаем. */
  addQuestion(text: string, existing: readonly Question[]): Promise<void>
  changeQuestion(question: Question, text: string, existing: readonly Question[]): Promise<void>
  removeQuestion(question: Question): Promise<void>
  /** Пустой набор отключает рефлексию для задачи. */
  chooseQuestions(taskId: string, questionIds: readonly string[]): Promise<TaskReflection>
  /** Сохраняет только заполненные ответы. Изменить их потом нельзя. */
  answer(taskId: string, drafts: readonly NewAnswer[]): Promise<TaskReflection>
}

export function createReflectionCommands(
  questions: QuestionRepository,
  tasks: TaskReflectionRepository,
): ReflectionCommands {
  return {
    async addQuestion(text, existing) {
      await questions.create(parseQuestionText(text, existing))
    },
    async changeQuestion({ id }, text, existing) {
      const others = existing.filter((question) => question.id !== id)
      await questions.update(id, parseQuestionText(text, others))
    },
    removeQuestion: ({ id }) => questions.remove(id),
    chooseQuestions: (taskId, questionIds) => tasks.setQuestions(taskId, questionIds),
    answer: (taskId, drafts) => tasks.answer(taskId, filledAnswers(drafts)),
  }
}
