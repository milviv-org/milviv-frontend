import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

interface EditRequest<Item, Draft> {
  /** Новый номер — новая форма, без остатков прошлой. */
  readonly id: number
  /** `null` — создаём новое. */
  readonly item: Item | null
  readonly draft: Draft
}

export interface Editor<Item, Draft> {
  /** Остаётся и после закрытия, пока форма исчезает с экрана. */
  readonly request: Readonly<ShallowRef<EditRequest<Item, Draft> | null>>
  readonly isOpen: Ref<boolean>
  /** `preset` — что уже известно: например, проект, со страницы которого создают задачу. */
  create(preset?: Partial<Draft>): void
  edit(item: Item): void
  /** Нужен при выходе: в форме могли остаться данные пользователя. */
  reset(): void
}

/** Форма каждого вида одна на приложение: её открывают из меню, списков и страниц. */
export function createEditor<Item, Draft extends object>(
  empty: Draft,
  draftOf: (item: Item) => Draft,
): Editor<Item, Draft> {
  const request = shallowRef<EditRequest<Item, Draft> | null>(null)
  const isOpen = ref(false)
  let lastId = 0

  function open(item: Item | null, draft: Draft) {
    request.value = { id: ++lastId, item, draft }
    isOpen.value = true
  }

  return {
    request,
    isOpen,
    create: (preset) => open(null, { ...empty, ...preset }),
    edit: (item) => open(item, draftOf(item)),
    reset() {
      request.value = null
      isOpen.value = false
    },
  }
}
