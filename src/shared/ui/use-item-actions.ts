import { ref, shallowRef } from 'vue'

import { errorText } from '../text/error-text'
import { toast } from './toast'

/** Вопрос перед действием. Текст и вид окна каждый контекст добавляет свои. */
interface Question {
  /** Заголовок уведомления, если сервер не смог. */
  readonly failure: string
}

interface Pending<Q> {
  readonly question: Q
  readonly confirm: () => Promise<void>
}

/** Действия с объектом: сразу или после вопроса. Сам вопрос показывает экран. */
export function useItemActions<Q extends Question>() {
  const busyId = ref<string>()
  /** Остаётся и после ответа, пока окно исчезает с экрана. */
  const pending = shallowRef<Pending<Q>>()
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

  function ask(id: string, question: Q, command: () => Promise<void>) {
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

export type ItemActions<Q extends Question> = ReturnType<typeof useItemActions<Q>>
