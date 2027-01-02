export interface Reward {
  readonly id: string
  readonly title: string
  readonly description: string | null
  /** В баллах. */
  readonly cost: number
  /** Видна, только пока скрытые награды открыты паролем. */
  readonly isHidden: boolean
  readonly version: number
}

/** `balance === null` — баланс ещё не известен. */
export function canAfford({ cost }: Pick<Reward, 'cost'>, balance: number | null): boolean {
  return balance !== null && balance >= cost
}
