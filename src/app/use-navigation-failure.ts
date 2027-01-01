import { onScopeDispose, readonly, ref } from 'vue'
import { useRouter } from 'vue-router'

/** Адрес, который не удалось открыть: нет связи с сервером или не загрузился код страницы. */
export function useNavigationFailure() {
  const router = useRouter()
  const failedAddress = ref<string>()

  onScopeDispose(
    router.onError((_error, to) => {
      failedAddress.value = to.fullPath
    }),
  )
  onScopeDispose(
    router.afterEach((_to, _from, failure) => {
      if (!failure) failedAddress.value = undefined
    }),
  )
  return readonly(failedAddress)
}
