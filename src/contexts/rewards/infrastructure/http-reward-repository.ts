import type { HttpClient } from '@/shared/http/http-client'
import { readAll } from '@/shared/http/read-pages'

import type { RewardRepository } from '../application/ports'
import type { Reward } from '../domain/reward'
import type { RewardFields } from '../domain/reward-draft'

interface RewardDto {
  id: string
  title: string
  description: string | null
  cost: number
  hidden: boolean
  version: number
}

const PATH = '/rewards'

export function createHttpRewardRepository(http: HttpClient): RewardRepository {
  return {
    async list(signal) {
      return (await readAll<RewardDto>(http, PATH, { signal })).map(toReward)
    },
    async get(id) {
      return toReward(await http.request<RewardDto>('GET', `${PATH}/${id}`))
    },
    create: (fields) => http.request('POST', PATH, { body: toBody(fields) }),
    update: (id, fields, version) =>
      http.request('PUT', `${PATH}/${id}`, { body: { ...toBody(fields), version } }),
    remove: (id) => http.request('DELETE', `${PATH}/${id}`),
    redeem: (id) => http.request('POST', `${PATH}/${id}/redeem`),
  }
}

const toReward = ({ id, title, description, cost, hidden, version }: RewardDto): Reward => ({
  id,
  title,
  description,
  cost,
  isHidden: hidden,
  version,
})

const toBody = ({ title, description, cost, isHidden }: RewardFields) => ({
  title,
  description: description || null,
  cost,
  hidden: isHidden,
})
