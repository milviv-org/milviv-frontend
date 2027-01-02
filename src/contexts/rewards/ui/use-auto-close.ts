import { useDocumentVisibility, useIdle } from '@vueuse/core'
import { onScopeDispose, watch } from 'vue'

import type { HiddenRewards } from '../application/hidden-rewards'

const IDLE_MS = 5 * 60_000

/**
 * Закрывает скрытые награды: после пяти минут без действий, при сворачивании вкладки
 * и при уходе со страницы. `isPaused` — открыта форма или вопрос: время не считаем.
 */
export function useAutoClose(hidden: Pick<HiddenRewards, 'close'>, isPaused: () => boolean) {
  const visibility = useDocumentVisibility()
  const { idle, lastActive } = useIdle(IDLE_MS)

  const closeIfUnused = () => {
    if (!isPaused()) hidden.close()
  }

  watch(idle, (isIdle) => {
    if (isIdle) closeIfUnused()
  })
  // Пока компьютер спал, таймер стоял. О простое говорит первое же действие.
  watch(lastActive, (now, previous) => {
    if (now - previous >= IDLE_MS) closeIfUnused()
  })
  watch(visibility, (state) => {
    if (state === 'hidden') hidden.close()
  })
  onScopeDispose(() => hidden.close())
}
