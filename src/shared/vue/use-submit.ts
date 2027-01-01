import { computed, nextTick, ref, shallowRef } from 'vue'

import { AppError, isAppError } from '../kernel/app-error'

type FieldErrors<Field extends string> = Partial<Record<Field, string>>

/**
 * Отправка формы: защита от двойного нажатия, ошибки по полям, фокус на первом неверном поле.
 *
 * @example
 * const { submit, isSubmitting, errors, formError } = useSubmit(['title'], () =>
 *   tasks.create({ title: title.value }),
 * )
 */
export function useSubmit<Field extends string>(
  fields: readonly Field[],
  action: () => Promise<void>,
) {
  const isSubmitting = ref(false)
  const error = shallowRef<AppError>()

  const errors = computed(() => {
    const result: FieldErrors<Field> = {}
    for (const field of fields) {
      result[field] = error.value?.violations.find((item) => item.field === field)?.message
    }
    return result
  })

  /** Ошибка, которую не показало ни одно поле: нет связи, сбой сервера, незнакомое поле. */
  const formError = computed(() =>
    Object.values(errors.value).some(Boolean) ? undefined : error.value,
  )

  /** Ошибку не бросает, а кладёт в `error`. */
  async function submit(event: Event): Promise<void> {
    if (isSubmitting.value) return
    const form = event.target
    isSubmitting.value = true
    error.value = undefined

    try {
      await action()
    } catch (cause) {
      error.value = isAppError(cause) ? cause : new AppError('UNEXPECTED', [], { cause })
      await nextTick()
      if (!formError.value && form instanceof HTMLElement) focusInvalidField(form)
    } finally {
      isSubmitting.value = false
    }
  }

  return { submit, isSubmitting, error, errors, formError }
}

function focusInvalidField(form: HTMLElement) {
  form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}
