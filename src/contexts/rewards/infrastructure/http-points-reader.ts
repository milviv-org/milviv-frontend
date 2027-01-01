import type { HttpClient } from '@/shared/http/http-client'

import type { PointsReader } from '../application/ports'

interface BalanceDto {
  readonly balance: number
}

export function createHttpPointsReader(http: HttpClient): PointsReader {
  return {
    async balance(signal) {
      const { balance } = await http.request<BalanceDto>('GET', '/points/balance', { signal })
      return balance
    },
  }
}
