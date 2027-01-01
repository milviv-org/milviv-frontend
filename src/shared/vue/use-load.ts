import { onScopeDispose, ref, shallowRef, watch } from 'vue'

/**
 * Загружает данные экрана: при открытии и при каждой смене `params`.
 * Данные живут вместе с экраном, кеша нет — docs/design/0002-state.md.
 *
 * @example
 * const { data, error, isLoading, reload } = useLoad(
 *   () => ({ page: page.value }),
 *   ({ page }, signal) => tasks.list(page, signal),
 * )
 */
export function useLoad<Params, Data>(
  params: () => Params,
  load: (params: Params, signal: AbortSignal) => Promise<Data>,
) {
  /** Пока грузятся новые данные, здесь остаются прежние. После правки объекта их можно заменить. */
  const data = shallowRef<Data>()
  const error = shallowRef<unknown>()
  const isLoading = ref(false)
  let controller = new AbortController()

  /** Ошибку не бросает, а кладёт в `error`. */
  async function reload(): Promise<void> {
    controller.abort()
    controller = new AbortController()
    const { signal } = controller
    isLoading.value = true
    error.value = undefined

    // Отменённый запрос ничего не меняет: за состояние отвечает уже следующий.
    try {
      const loaded = await load(params(), signal)
      if (!signal.aborted) data.value = loaded
    } catch (cause) {
      if (!signal.aborted) error.value = cause
    } finally {
      if (!signal.aborted) isLoading.value = false
    }
  }

  watch(params, reload, { immediate: true })
  onScopeDispose(() => {
    controller.abort()
  })

  return { data, error, isLoading, reload }
}
