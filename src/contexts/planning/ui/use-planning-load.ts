import { onScopeDispose } from 'vue'

import { useLoad } from '@/shared/vue/use-load'

import type { PlanningEvents } from '../application/events'
import { usePlanning } from './planning-injection'

/** `useLoad`, который перечитывает данные после событий, откуда бы их ни вызвали. */
export function usePlanningLoad<Params, Data>(
  params: () => Params,
  load: (params: Params, signal: AbortSignal) => Promise<Data>,
  reloadOn: readonly (keyof PlanningEvents)[],
) {
  const { events } = usePlanning()
  const loaded = useLoad(params, load)

  const subscriptions = reloadOn.map((name) => events.subscribe(name, () => void loaded.reload()))
  onScopeDispose(() => subscriptions.forEach((unsubscribe) => unsubscribe()))

  return loaded
}
