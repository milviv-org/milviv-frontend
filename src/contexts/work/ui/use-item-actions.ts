import { ref, shallowRef } from 'vue'

import { errorText } from '@/shared/text/error-text'
import { toast } from '@/shared/ui'

export interface Question {
  readonly kind: 'complete' | 'cancel' | 'remove'
  readonly title: string
  /** Последствия: что изменится, что останется. */
  readonly text: string
  readonly action: string
  /** Заголовок уведомления, если сервер не смог. */
  readonly failure: string
}

interface Pending {
  readonly question: Question
  readonly confirm: () => Promise<void>
}

/** Действия с задачей, проектом или целью: сразу или после вопроса. Показывает вопрос ActionConfirm. */
export function useItemActions() {
  const busyId = ref<string>()
  /** Остаётся и после ответа, пока окно исчезает с экрана. */
  const pending = shallowRef<Pending>()
  const isAsking = ref(false)

  /** О сбое сообщает сама. Возвращает, получилось ли. */
  async function run(id: string, command: () => Promise<void>, failure: string) {
    if (busyId.value) return false
    busyId.value = id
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

  function ask(id: string, question: Question, command: () => Promise<void>) {
    pending.value = {
      question,
      async confirm() {
        // После сбоя окно остаётся: можно повторить.
        if (await run(id, command, question.failure)) isAsking.value = false
      },
    }
    isAsking.value = true
  }

  return { busyId, pending, isAsking, run, ask }
}

export type ItemActions = ReturnType<typeof useItemActions>
