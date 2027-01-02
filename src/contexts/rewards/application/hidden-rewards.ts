import { AppError, isAppError } from '@/shared/kernel/app-error'

import {
  parseHiddenPassword,
  parsePasswordChange,
  type PasswordChange,
} from '../domain/hidden-password'
import type { HiddenRewardsGateway } from './ports'

/** Доступ к скрытым наградам. Экраны видят только это: сам пароль им не нужен. */
export interface HiddenRewards {
  readonly isOpen: { readonly value: boolean }
  /** Проверяет пароль на сервере. Неверный — ошибка поля `password`. */
  open(password: string): Promise<void>
  /** Забывает пароль. Вызывать можно в любой момент. */
  close(): void
  isPasswordSet: HiddenRewardsGateway['isPasswordSet']
  /** Неверный пароль аккаунта — ошибка поля `accountPassword`. */
  changePassword(change: PasswordChange): Promise<void>
}

/** Где взять пароль для запроса. Есть только у слоя infrastructure. */
export interface HiddenPasswordSource {
  /** `null` — скрытые награды закрыты. */
  password(): string | null
  close(): void
}

/**
 * Пароль живёт только в этой функции: не в хранилище браузера, не в адресе, не в состоянии Vue.
 * `isOpen` создаёт вызывающий, чтобы за ним следил Vue.
 */
export function createHiddenRewards(
  gateway: HiddenRewardsGateway,
  isOpen: { value: boolean },
): HiddenRewards & HiddenPasswordSource {
  let password: string | null = null
  let closings = 0

  function close() {
    closings++
    password = null
    isOpen.value = false
  }

  return {
    isOpen,
    password: () => password,
    close,
    async open(input) {
      const candidate = parseHiddenPassword(input)
      const startedAt = closings
      await explainRefusal(gateway.verify(candidate), 'password', 'Неверный пароль')
      // Пока сервер отвечал, пользователь ушёл со страницы или вышел из аккаунта.
      if (closings !== startedAt) return
      password = candidate
      isOpen.value = true
    },
    isPasswordSet: (signal) => gateway.isPasswordSet(signal),
    async changePassword(change) {
      const request = gateway.changePassword(parsePasswordChange(change))
      await explainRefusal(request, 'accountPassword', 'Неверный пароль аккаунта')
      close()
    },
  }
}

/** Здесь `FORBIDDEN` значит «неверный пароль», а не «нет прав». */
async function explainRefusal(request: Promise<void>, field: string, message: string) {
  try {
    await request
  } catch (cause) {
    if (!isAppError(cause, 'FORBIDDEN')) throw cause
    throw new AppError('VALIDATION', [{ field, message }], { cause })
  }
}
