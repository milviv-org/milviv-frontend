import { computed } from 'vue'

import { useLoad } from '@/shared/vue/use-load'

import { useRewards } from './rewards-injection'

/** Награды и то, задан ли пароль скрытых. Перечитывает их, когда скрытые открыли или закрыли. */
export function useRewardList() {
  const { rewards, hidden } = useRewards()

  const { data, error, reload } = useLoad(
    () => hidden.isOpen.value,
    async (_isOpen, signal) => {
      const [items, isPasswordSet] = await Promise.all([
        rewards.list(signal),
        hidden.isPasswordSet(signal),
      ])
      return { items, isPasswordSet }
    },
  )

  /** Скрытые исчезают сразу, не дожидаясь нового ответа сервера. */
  const items = computed(() =>
    data.value?.items.filter(({ isHidden }) => !isHidden || hidden.isOpen.value),
  )
  const isPasswordSet = computed(() => data.value?.isPasswordSet ?? true)

  return { items, isPasswordSet, error, reload }
}
