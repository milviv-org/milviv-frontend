import type { Page } from '@/shared/kernel/page'

import type { PasswordChange } from '../domain/hidden-password'
import type { PointsEntry } from '../domain/points-entry'
import type { Reward } from '../domain/reward'
import type { RewardFields } from '../domain/reward-draft'

export interface PointsReader {
  balance(signal?: AbortSignal): Promise<number>
}

export interface PointsHistory {
  /** Новые записи первыми. */
  list(page: number, signal?: AbortSignal): Promise<Page<PointsEntry>>
}

/** Скрытые награды есть в ответах, только пока они открыты. */
export interface RewardRepository {
  /** Все награды, от дешёвых к дорогим. */
  list(signal?: AbortSignal): Promise<readonly Reward[]>
  get(id: string): Promise<Reward>
  create(fields: RewardFields): Promise<void>
  /** Бросает `CONFLICT`, если `version` устарела. */
  update(id: string, fields: RewardFields, version: number): Promise<void>
  remove(id: string): Promise<void>
  /** Бросает `CONFLICT`, если баллов не хватает. */
  redeem(id: string): Promise<{ pointsSpent: number; balance: number }>
}

export interface HiddenRewardsGateway {
  isPasswordSet(signal?: AbortSignal): Promise<boolean>
  /** Бросает `FORBIDDEN`, если пароль неверный, и `TOO_MANY_REQUESTS` после пяти ошибок. */
  verify(password: string): Promise<void>
  /** Бросает `FORBIDDEN`, если неверен пароль аккаунта. */
  changePassword(change: PasswordChange): Promise<void>
}
