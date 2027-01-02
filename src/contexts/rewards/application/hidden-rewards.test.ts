import { beforeEach, expect, it, vi } from 'vitest'

import { AppError } from '@/shared/kernel/app-error'

import { createHiddenRewards } from './hidden-rewards'
import type { HiddenRewardsGateway } from './ports'

const verify = vi.fn<HiddenRewardsGateway['verify']>()
const changePassword = vi.fn<HiddenRewardsGateway['changePassword']>()
const create = () =>
  createHiddenRewards({ verify, changePassword, isPasswordSet: vi.fn() }, { value: false })

beforeEach(() => vi.resetAllMocks())

it('открывает верным паролем и забывает его при закрытии', async () => {
  const hidden = create()
  await hidden.open('secret-24')
  expect(hidden.isOpen.value).toBe(true)
  expect(hidden.password()).toBe('secret-24')

  hidden.close()
  expect(hidden.isOpen.value).toBe(false)
  expect(hidden.password()).toBeNull()
})

it('неверный пароль — ошибка поля, а не «нет прав»', async () => {
  verify.mockRejectedValue(new AppError('FORBIDDEN'))
  const hidden = create()
  await expect(hidden.open('wrong')).rejects.toMatchObject({
    code: 'VALIDATION',
    violations: [{ field: 'password', message: 'Неверный пароль' }],
  })
  expect(hidden.password()).toBeNull()
})

it('если со страницы ушли раньше ответа сервера, не открывает', async () => {
  let answer: () => void = vi.fn()
  verify.mockReturnValue(new Promise((resolve) => (answer = resolve)))
  const hidden = create()

  const opening = hidden.open('secret-24')
  hidden.close()
  answer()
  await opening
  expect(hidden.isOpen.value).toBe(false)
  expect(hidden.password()).toBeNull()
})

it('заведомо неверный пароль не тратит попытку', async () => {
  await expect(create().open('пароль')).rejects.toMatchObject({ code: 'VALIDATION' })
  expect(verify).not.toHaveBeenCalled()
})

it('после смены пароля прежний не использует', async () => {
  const hidden = create()
  await hidden.open('secret-24')
  await hidden.changePassword({ newPassword: 'other-24', accountPassword: 'milviv2026' })
  expect(hidden.password()).toBeNull()
})

it('лимит попыток не путает с неверным паролем', async () => {
  changePassword.mockRejectedValue(new AppError('TOO_MANY_REQUESTS'))
  const change = { newPassword: 'other-24', accountPassword: 'milviv2026' }
  await expect(create().changePassword(change)).rejects.toMatchObject({ code: 'TOO_MANY_REQUESTS' })
})
