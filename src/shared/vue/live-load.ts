import { onScopeDispose } from 'vue'

import type { EventBus } from '../kernel/event-bus'
import { useLoad } from './use-load'

/** `useLoad`, который перечитывает данные после событий контекста, откуда бы их ни вызвали. */
export function createLiveLoad<Events>(useEvents: () => Pick<EventBus<Events>, 'subscribe'>) {
  return <Params, Data>(
    params: () => Params,
    load: (params: Params, signal: AbortSignal) => Promise<Data>,
    reloadOn: readonly (keyof Events)[],
  ) => {
    const events = useEvents()
    const loaded = useLoad(params, load)

    const subscriptions = reloadOn.map((name) => events.subscribe(name, () => void loaded.reload()))
    onScopeDispose(() => subscriptions.forEach((unsubscribe) => unsubscribe()))

    return loaded
  }
}
