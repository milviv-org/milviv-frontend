import type { HttpClient } from '@/shared/http/http-client'
import { isAppError } from '@/shared/kernel/app-error'

import type { HiddenPasswordSource } from '../application/hidden-rewards'

export const hiddenPasswordHeader = (password: string) => ({
  'X-Hidden-Rewards-Password': password,
})

/** Пока скрытые награды открыты, добавляет пароль к каждому запросу. */
export function withHiddenPassword(http: HttpClient, hidden: HiddenPasswordSource): HttpClient {
  return {
    async request(method, path, options) {
      const password = hidden.password()
      if (password === null) return http.request(method, path, options)
      try {
        return await http.request(method, path, {
          ...options,
          headers: hiddenPasswordHeader(password),
        })
      } catch (error) {
        // Пароль сменили в другом месте. С прежним сервер откажет даже в обычных наградах.
        if (isRefusal(error) && hidden.password() === password) hidden.close()
        throw error
      }
    },
  }
}

const isRefusal = (error: unknown) =>
  isAppError(error, 'FORBIDDEN') || isAppError(error, 'TOO_MANY_REQUESTS')
