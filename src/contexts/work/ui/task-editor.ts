import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

import type { Task } from '../domain/task'
import { draftOf, emptyDraft, type TaskDraft } from '../domain/task-draft'

interface EditRequest {
  /** Новый номер — новая форма, без остатков прошлой. */
  readonly id: number
  /** `null` — создаём новую. */
  readonly task: Task | null
  readonly draft: TaskDraft
}

export interface TaskEditor {
  /** Остаётся и после закрытия, пока форма исчезает с экрана. */
  readonly request: Readonly<ShallowRef<EditRequest | null>>
  readonly isOpen: Ref<boolean>
  /** `preset` — что уже известно: например, проект, со страницы которого создают задачу. */
  create(preset?: Partial<TaskDraft>): void
  edit(task: Task): void
  /** Нужен при выходе: в форме могли остаться данные пользователя. */
  reset(): void
}

/** Форма задачи одна на приложение: её открывают из меню, списков и страниц. */
export function createTaskEditor(): TaskEditor {
  const request = shallowRef<EditRequest | null>(null)
  const isOpen = ref(false)
  let lastId = 0

  function open(task: Task | null, draft: TaskDraft) {
    request.value = { id: ++lastId, task, draft }
    isOpen.value = true
  }

  return {
    request,
    isOpen,
    create: (preset) => open(null, { ...emptyDraft, ...preset }),
    edit: (task) => open(task, draftOf(task)),
    reset() {
      request.value = null
      isOpen.value = false
    },
  }
}
