import { describe, expect, it } from 'vitest'

import { parseHiddenPassword, parsePasswordChange } from './hidden-password'
import { canAfford } from './reward'
import { emptyRewardDraft, parseCost, parseRewardDraft } from './reward-draft'

const violationsOf = (action: () => unknown) => {
  try {
    action()
  } catch (error) {
    return (error as { violations: { field: string; message: string }[] }).violations
  }
  return []
}

describe('черновик награды', () => {
  it('стоимость принимает так, как её показывает само приложение', () => {
    const fields = parseRewardDraft({ ...emptyRewardDraft, title: ' Игра ', cost: '5\u00a0000' })
    expect(fields).toMatchObject({ title: 'Игра', cost: 5000 })
  })

  it.each(['', '0', '1000001', '2.5', 'много', '1e9'])('стоимость «%s» не подходит', (cost) => {
    expect(parseCost(cost)).toBeNull()
  })

  it('называет все ошибки сразу, по одной на поле', () => {
    expect(violationsOf(() => parseRewardDraft(emptyRewardDraft))).toEqual([
      { field: 'title', message: 'Введите название' },
      { field: 'cost', message: 'Укажите стоимость' },
    ])
  })
})

describe('пароль скрытых наград', () => {
  // Такой пароль сервер примет, но открыть награды им не получится: в заголовок он не поместится.
  it.each(['Сокровище-24', 'two words', ' pass', 'café'])('«%s» не пропускает', (password) => {
    expect(violationsOf(() => parseHiddenPassword(password))).toMatchObject([{ field: 'password' }])
  })

  it.each(['abc', 'x'.repeat(65)])('проверяет длину: «%s»', (password) => {
    expect(violationsOf(() => parseHiddenPassword(password))).toMatchObject([{ field: 'password' }])
  })

  it('смену без пароля аккаунта не отправляет', () => {
    const change = { newPassword: 'secret-24', accountPassword: '' }
    expect(violationsOf(() => parsePasswordChange(change))).toMatchObject([
      { field: 'accountPassword' },
    ])
  })
})

it('пока баланс неизвестен, награда недоступна', () => {
  expect(canAfford({ cost: 1 }, null)).toBe(false)
  expect(canAfford({ cost: 800 }, 800)).toBe(true)
  expect(canAfford({ cost: 801 }, 800)).toBe(false)
})
