import { AppError } from '../kernel/app-error'
import type { RefreshEnvironment } from './session-refresher'
import { toAppError } from './to-app-error'

const LOCK = 'milviv:session-refresh'
/** В localStorage лежит только время обновления — ни токенов, ни данных пользователя. */
const REFRESHED_AT_KEY = 'milviv:session-refreshed-at'

export function createBrowserRefreshEnvironment(baseUrl: string): RefreshEnvironment {
  return {
    async callRefresh() {
      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
      }).catch((cause: unknown) => {
        throw new AppError('NETWORK', [], { cause })
      })
      if (response.ok) return 'refreshed'
      if (response.status === 401) return 'expired'
      throw await toAppError(response)
    },
    // `await` разворачивает вложенный промис, который Web Locks возвращает по типам.
    withLock: async (task) => await navigator.locks.request(LOCK, task),
    lastRefreshedAt: () => Number(localStorage.getItem(REFRESHED_AT_KEY)),
    rememberRefresh: () => localStorage.setItem(REFRESHED_AT_KEY, String(Date.now())),
  }
}
