import type { HttpClient } from '@/shared/http/http-client'
import { AppError, isAppError } from '@/shared/kernel/app-error'

import type { AuthGateway } from '../application/ports'
import type { User } from '../domain/user'

interface SignedInDto {
  readonly user: User
}

/** Выход — `anonymous`: он работает и с истёкшим токеном, обновлять сессию ради него незачем. */
export function createHttpAuthGateway(http: HttpClient): AuthGateway {
  return {
    async signIn({ email, password }) {
      const { user } = await http.request<SignedInDto>('POST', '/auth/login', {
        body: { email, password },
        anonymous: true,
      })
      return user
    },
    async signUp({ name, email, password }) {
      const { user } = await http
        .request<SignedInDto>('POST', '/auth/register', {
          body: { name, email, password },
          anonymous: true,
        })
        .catch(explainTakenEmail)
      return user
    },
    signOut: () => http.request('POST', '/auth/logout', { anonymous: true }),
    currentUser: () => http.request<User>('GET', '/auth/me'),
  }
}

/** Здесь `409` значит одно: email занят. Это ошибка поля, а не устаревшие данные. */
function explainTakenEmail(cause: unknown): never {
  if (!isAppError(cause, 'CONFLICT')) throw cause
  const violation = { field: 'email', message: 'Этот email уже зарегистрирован.' }
  throw new AppError('CONFLICT', [violation], { cause })
}
