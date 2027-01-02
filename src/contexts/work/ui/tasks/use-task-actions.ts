import type { Task } from '../../domain/task'
import { useItemActions } from '../use-item-actions'
import { useWork } from '../work-injection'
import { cancelQuestion, removeQuestion } from './task-questions'

/** Что можно сделать с задачей из списка и с её страницы. Вопросы показывает ActionConfirm. */
export function useTaskActions() {
  const { tasks } = useWork().commands
  const itemActions = useItemActions()
  const { run, ask } = itemActions

  return {
    itemActions,
    /** Возвращает, получилось ли. */
    complete: (task: Task) =>
      run(task.id, () => tasks.complete(task), 'Не удалось выполнить задачу'),
    askCancel: (task: Task) => ask(task.id, cancelQuestion(task), () => tasks.cancel(task)),
    askRemove: (task: Task) => ask(task.id, removeQuestion(task), () => tasks.remove(task)),
  }
}
