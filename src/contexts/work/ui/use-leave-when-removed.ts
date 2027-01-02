import { onScopeDispose } from 'vue'
import { useRouter } from 'vue-router'

import type { WorkEvents } from '../application/events'
import { useWork } from './work-injection'

/** Объект страницы удалили — возвращает к списку. Кнопка «Назад» на пустую страницу не приведёт. */
export function useLeaveWhenRemoved<Name extends 'taskRemoved' | 'projectRemoved' | 'goalRemoved'>(
  event: Name,
  isCurrent: (payload: WorkEvents[Name]) => boolean,
  listRoute: string,
) {
  const router = useRouter()
  const { events } = useWork()
  onScopeDispose(
    events.subscribe(event, (payload) => {
      if (isCurrent(payload)) void router.replace({ name: listRoute })
    }),
  )
}
