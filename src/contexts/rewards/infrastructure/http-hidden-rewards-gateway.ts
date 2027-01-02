import type { HttpClient } from '@/shared/http/http-client'

import type { HiddenRewardsGateway } from '../application/ports'
import { hiddenPasswordHeader } from './hidden-password-header'

const PATH = '/rewards/hidden/password'

export function createHttpHiddenRewardsGateway(http: HttpClient): HiddenRewardsGateway {
  return {
    async isPasswordSet(signal) {
      const { set } = await http.request<{ set: boolean }>('GET', PATH, { signal })
      return set
    },
    // Отдельной проверки в API нет: подходит любой запрос, который читает заголовок.
    verify: (password) =>
      http.request('GET', '/rewards', {
        query: { limit: 1 },
        headers: hiddenPasswordHeader(password),
      }),
    changePassword: ({ accountPassword, newPassword }) =>
      http.request('PUT', PATH, { body: { accountPassword, newPassword } }),
  }
}
