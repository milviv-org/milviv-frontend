import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export type RewardsTab = 'list' | 'history'

/** Вкладка и страница истории. Живут в адресе, чтобы «Назад» возвращал туда же. */
export function useRewardsAddress() {
  const route = useRoute()
  const router = useRouter()

  const tab = computed<RewardsTab>({
    get: () => (route.query.tab === 'history' ? 'history' : 'list'),
    set: (tab) => void router.push({ query: tab === 'history' ? { tab } : {} }),
  })
  const page = computed<number>({
    get: () => Math.max(1, Math.trunc(Number(route.query.page)) || 1),
    set: (page) => void router.push({ query: { tab: 'history', ...(page > 1 && { page }) } }),
  })
  return { tab, page }
}

const anchorOf = (rewardId: string) => `reward-${rewardId}`

/** Своей страницы у награды нет: ссылка ведёт к карточке в списке. */
export const rewardLink = (rewardId: string) => ({
  name: 'rewards',
  hash: `#${anchorOf(rewardId)}`,
})

export { anchorOf }
