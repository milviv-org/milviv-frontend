import { ref, shallowRef } from 'vue'

import { errorText } from '@/shared/text/error-text'
import { toast } from '@/shared/ui'

import type { Task } from '../domain/task'
import { cancelQuestion, removeQuestion, type TaskQuestion } from './task-questions'
import { useWork } from './work-injection'

interface Pending {
  readonly question: TaskQuestion
  readonly confirm: () => Promise<void>
}

/** Действия с задачей из списка: выполнить сразу, отменить и удалить — после подтверждения. */
export function useTaskActions() {
  const { commands } = useWork()
  const busyId = ref<string>()
  /** Остаётся и после ответа, пока окно исчезает с экрана. */
  const pending = shallowRef<Pending>()
  const isAsking = ref(false)

  /** Сообщает о сбое сама. Возвращает, получилось ли. */
  async function run(task: Task, command: () => Promise<void>, failure: string) {
    if (busyId.value) return false
    busyId.value = task.id
    try {
      await command()
      return true
    } catch (error) {
      toast.show({ kind: 'error', title: failure, text: errorText(error) })
      return false
    } finally {
      busyId.value = undefined
    }
  }

  function ask(task: Task, question: TaskQuestion, command: () => Promise<void>) {
    pending.value = {
      question,
      async confirm() {
        // После сбоя окно остаётся: можно повторить.
        if (await run(task, command, question.failure)) isAsking.value = false
      },
    }
    isAsking.value = true
  }

  return {
    busyId,
    pending,
    isAsking,
    complete: (task: Task) =>
      run(task, () => commands.complete(task), 'Не удалось выполнить задачу'),
    askCancel: (task: Task) => ask(task, cancelQuestion(task), () => commands.cancel(task)),
    askRemove: (task: Task) => ask(task, removeQuestion(task), () => commands.remove(task)),
  }
}
