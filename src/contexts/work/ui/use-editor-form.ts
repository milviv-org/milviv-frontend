import { ref, type Ref } from 'vue'

import { isAppError } from '@/shared/kernel/app-error'
import { errorText } from '@/shared/text/error-text'
import { toast } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

interface EditorFormOptions<Field extends string> {
  readonly open: Ref<boolean>
  /** Как в `useSubmit`: от чего зависит ошибка каждого поля. */
  readonly values: () => Readonly<Record<Field, unknown>>
  readonly save: () => Promise<void>
  /** Перечитать объект и открыть форму заново. `null` — объекта ещё нет. */
  readonly reload: (() => Promise<void>) | null
}

/** Сохранение формы. Если объект изменили в другом месте, правки остаются, а решает пользователь. */
export function useEditorForm<Field extends string>(options: EditorFormOptions<Field>) {
  const { open, values, save, reload } = options
  const isOutdated = ref(false)
  const isReloading = ref(false)

  const submission = useSubmit(values, async () => {
    try {
      await save()
      open.value = false
    } catch (error) {
      if (!reload || !isAppError(error, 'CONFLICT')) throw error
      isOutdated.value = true
    }
  })

  async function discardChanges() {
    isReloading.value = true
    try {
      await reload?.()
    } catch (error) {
      toast.show({ kind: 'error', title: 'Не удалось обновить', text: errorText(error) })
    } finally {
      isReloading.value = false
    }
  }

  return { ...submission, open, isOutdated, isReloading, discardChanges }
}

export type EditorForm = Omit<ReturnType<typeof useEditorForm>, 'errors'>
