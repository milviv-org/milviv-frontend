import { createInjection } from '@/shared/vue/injection'

import type { QuestionRepository, TaskReflectionRepository } from '../application/ports'
import type { ReflectionCommands } from '../application/reflection-commands'

/** Всё, что нужно экранам контекста. Менять данные можно только через `commands`. */
export interface Reflection {
  readonly questions: Pick<QuestionRepository, 'list'>
  readonly tasks: Pick<TaskReflectionRepository, 'get'>
  readonly commands: ReflectionCommands
}

export const { provide: provideReflection, use: useReflection } =
  createInjection<Reflection>('Reflection')
