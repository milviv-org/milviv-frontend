import { readonly, ref } from 'vue'

import { useSession } from '@/contexts/identity'
import { toast } from '@/shared/ui'

export function useSignOut() {
  const session = useSession()
  const isSigningOut = ref(false)

  async function signOut(): Promise<void> {
    isSigningOut.value = true
    try {
      await session.signOut()
    } catch {
      toast.show({
        kind: 'error',
        title: 'Не удалось выйти',
        text: 'Сервер не ответил, вы всё ещё в аккаунте. Попробуйте ещё раз.',
      })
    } finally {
      isSigningOut.value = false
    }
  }

  return { signOut, isSigningOut: readonly(isSigningOut) }
}
