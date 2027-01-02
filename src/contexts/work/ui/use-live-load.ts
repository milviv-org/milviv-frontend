import { onScopeDispose } from 'vue'

import { useLoad } from '@/shared/vue/use-load'

import type { WorkEvents } from '../application/events'
import { useWork } from './work-injection'

/** `useLoad`, который перечитывает данные после событий, откуда бы их ни вызвали. */
export function useLiveLoad<Params, Data>(
  params: () => Params,
  load: (params: Params, signal: AbortSignal) => Promise<Data>,
  reloadOn: readonly (keyof WorkEvents)[],
) {
  const { events } = useWork()
  const loaded = useLoad(params, load)

  const subscriptions = reloadOn.map((name) => events.subscribe(name, () => void loaded.reload()))
  onScopeDispose(() => subscriptions.forEach((unsubscribe) => unsubscribe()))

  return loaded
}
