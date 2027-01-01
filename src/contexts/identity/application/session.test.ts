import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AppError } from '@/shared/kernel/app-error'

import type { AuthGateway } from './ports'
import { createSession } from './session'

const anna = { id: '1', email: 'anna@example.ru', name: 'Анна' }
const credentials = { email: ' anna@example.ru ', password: 'milviv2026' }

const gateway = {
  signIn: vi.fn<AuthGateway['signIn']>(),
  signUp: vi.fn<AuthGateway['signUp']>(),
  signOut: vi.fn<AuthGateway['signOut']>(),
  currentUser: vi.fn<AuthGateway['currentUser']>(),
}
const publish = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()
  gateway.signIn.mockResolvedValue(anna)
  gateway.signUp.mockResolvedValue(anna)
  gateway.signOut.mockResolvedValue()
})

const open = () => createSession(gateway, { publish }, { value: null })

describe('восстановление', () => {
  it('спрашивает сервер один раз', async () => {
    gateway.currentUser.mockResolvedValue(anna)
    const session = open()

    await expect(Promise.all([session.restore(), session.restore()])).resolves.toEqual([anna, anna])
    expect(session.user.value).toEqual(anna)
    expect(gateway.currentUser).toHaveBeenCalledOnce()
  })

  it('без входа возвращает null', async () => {
    gateway.currentUser.mockRejectedValue(new AppError('UNAUTHORIZED'))
    await expect(open().restore()).resolves.toBeNull()
  })

  it('сбой сети не считает выходом и позволяет повторить', async () => {
    gateway.currentUser.mockRejectedValueOnce(new AppError('NETWORK')).mockResolvedValueOnce(anna)
    const session = open()

    await expect(session.restore()).rejects.toMatchObject({ code: 'NETWORK' })
    await expect(session.restore()).resolves.toEqual(anna)
  })
})

describe('вход', () => {
  it('очищает email от пробелов и сообщает о входе', async () => {
    const session = open()
    await session.signIn(credentials)

    expect(gateway.signIn).toHaveBeenCalledWith({
      email: 'anna@example.ru',
      password: 'milviv2026',
    })
    expect(session.user.value).toEqual(anna)
    await expect(session.restore()).resolves.toEqual(anna)
    expect(publish).toHaveBeenCalledExactlyOnceWith('signedIn', null)
  })

  it('неверные данные не отправляет на сервер', async () => {
    await expect(open().signUp({ ...credentials, name: '' })).rejects.toMatchObject({
      code: 'VALIDATION',
    })
    expect(gateway.signUp).not.toHaveBeenCalled()
  })
})

describe('выход', () => {
  it('забывает пользователя и сообщает причину', async () => {
    const session = open()
    await session.signIn(credentials)
    await session.signOut()

    expect(session.user.value).toBeNull()
    expect(publish).toHaveBeenLastCalledWith('signedOut', { reason: 'user' })
  })

  it('не притворяется выполненным, если сервер недоступен', async () => {
    gateway.signOut.mockRejectedValue(new AppError('NETWORK'))
    const session = open()
    await session.signIn(credentials)

    await expect(session.signOut()).rejects.toMatchObject({ code: 'NETWORK' })
    expect(session.user.value).toEqual(anna)
  })

  it('после выхода другой вкладки заново спрашивает сервер: там мог войти другой человек', async () => {
    const session = open()
    await session.signIn(credentials)
    session.end('other-tab')
    expect(session.user.value).toBeNull()

    const boris = { id: '2', email: 'boris@example.ru', name: 'Борис' }
    gateway.currentUser.mockResolvedValue(boris)
    await expect(session.restore()).resolves.toEqual(boris)
  })

  it('об истёкшей сессии гостя не сообщает', () => {
    open().end('expired')
    expect(publish).not.toHaveBeenCalled()
  })
})
