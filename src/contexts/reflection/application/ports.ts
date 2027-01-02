import type { Question } from '../domain/question'
import type { NewAnswer, TaskReflection } from '../domain/task-reflection'

export interface QuestionRepository {
  /** Стандартные первыми, затем свои. */
  list(signal?: AbortSignal): Promise<readonly Question[]>
  create(text: string): Promise<Question>
  update(id: string, text: string): Promise<Question>
  /** Данные ответы остаются. */
  remove(id: string): Promise<void>
}

export interface TaskReflectionRepository {
  get(taskId: string, signal?: AbortSignal): Promise<TaskReflection>
  /** Заменяет весь набор. Пустой отключает рефлексию. */
  setQuestions(taskId: string, questionIds: readonly string[]): Promise<TaskReflection>
  /** Бросает `CONFLICT`, если на вопрос уже ответили. */
  answer(taskId: string, answers: readonly NewAnswer[]): Promise<TaskReflection>
}
