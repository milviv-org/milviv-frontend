import { countOf, formatNumber } from '@/shared/text/number'

import { canAfford } from '../domain/reward'
import { parseCost } from '../domain/reward-draft'

export const pointsText = (points: number) => countOf(points, ['балл', 'балла', 'баллов'])

/** Подсказка под стоимостью: сколько ещё копить. */
export function costHint(text: string, balance: number | null): string {
  const range = 'От 1 до 1 000 000 баллов.'
  const cost = parseCost(text)
  if (cost === null || balance === null) return range
  const saved = `на балансе ${formatNumber(balance)}`
  return canAfford({ cost }, balance)
    ? `${range} Хватит уже сейчас: ${saved}.`
    : `${range} Сейчас ${saved} — осталось накопить ${formatNumber(cost - balance)}.`
}

/** Пояснение к «Скрытая»: что она даёт или почему недоступна. */
export function hiddenHint(access: { isOpen: boolean; isPasswordSet: boolean }): string {
  if (access.isOpen) {
    return 'Видна только после ввода пароля. Пока форма открыта, скрытые награды не закроются сами.'
  }
  return access.isPasswordSet
    ? 'Сейчас скрытые награды закрыты. Откройте их паролем на странице наград.'
    : 'Сначала задайте пароль скрытых наград в Настройках.'
}
