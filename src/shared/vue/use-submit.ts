import { computed, nextTick, ref, shallowRef } from 'vue'

import { AppError, isAppError } from '../kernel/app-error'

/** Поле и значение, от которого зависит его ошибка. Сравниваются через `Object.is`. */
type FieldValues<Field extends string> = Readonly<Record<Field, unknown>>
type FieldErrors<Field extends string> = Partial<Record<Field, string>>

/**
 * Отправка формы: защита от двойного нажатия, ошибки по полям, фокус на первом неверном поле.
 * Ошибка относится к отправленному значению: поле исправили — она исчезла.
 *
 * @example
 * const { submit, isSubmitting, errors, formError } = useSubmit(
 *   () => ({ title: title.value }),
 *   () => tasks.create({ title: title.value }),
 * )
 */
export function useSubmit<Field extends string>(
  values: () => FieldValues<Field>,
  action: () => Promise<void>,
) {
  const isSubmitting = ref(false)
  const error = shallowRef<AppError>()
  const submitted = shallowRef(values())
  const fields = Object.keys(submitted.value) as Field[]

  const messageFor = (field: Field) =>
    error.value?.violations.find((item) => item.field === field)?.message

  const errors = computed(() => {
    const current = values()
    const result: FieldErrors<Field> = {}
    for (const field of fields) {
      const isSame = Object.is(current[field], submitted.value[field])
      result[field] = isSame ? messageFor(field) : undefined
    }
    return result
  })

  /** Ошибка, которую не показало ни одно поле: нет связи, сбой сервера, незнакомое поле. */
  const formError = computed(() => (fields.some(messageFor) ? undefined : error.value))

  /** Ошибку не бросает, а кладёт в `error`. */
  async function submit(event: Event): Promise<void> {
    if (isSubmitting.value) return
    const form = event.target
    isSubmitting.value = true
    error.value = undefined
    submitted.value = values()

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
