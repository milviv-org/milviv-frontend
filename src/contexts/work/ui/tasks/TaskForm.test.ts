// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { AppError } from '@/shared/kernel/app-error'

import type { TaskCommands } from '../../application/task-commands'
import type { TaskRepository } from '../../application/ports'
import { createTask } from '../../domain/task-fixture'
import { createEditors } from '../editors'
import WorkEditors from '../WorkEditors.vue'
import { provideWork, type Work } from '../work-injection'

enableAutoUnmount(afterEach)

const update = vi.fn<TaskCommands['update']>()
const get = vi.fn<TaskRepository['get']>()

beforeEach(() => vi.resetAllMocks())

/** Форма открывается поверх страницы, поэтому ищем в документе, а не в компоненте. */
function find<Found extends HTMLElement>(selector: string, text = ''): Found {
  const found = [...document.querySelectorAll<Found>(selector)].find((element) =>
    element.textContent.includes(text),
  )
  if (!found) throw new Error(`Нет элемента ${selector} ${text}`)
  return found
}

const titleInput = () => find<HTMLInputElement>('.mv-form input')

async function editTitle(title: string) {
  const editors = createEditors()
  const editor = editors.tasks
  const parents = { projects: () => Promise.resolve([]), goals: () => Promise.resolve([]) }
  const work = {
    tasks: { get },
    commands: { tasks: { update } },
    parents,
    events: { subscribe: () => () => undefined },
    editors,
  } as unknown as Work
  mount(WorkEditors, {
    attachTo: document.body,
    global: { plugins: [(app) => provideWork(app, work)] },
  })
  editor.edit(createTask({ title: 'Читать', version: 1 }))
  await flushPromises()

  titleInput().value = title
  titleInput().dispatchEvent(new Event('input'))
  find('.mv-form').dispatchEvent(new Event('submit', { cancelable: true }))
  await flushPromises()
  return editor
}

it('после сохранения закрывается', async () => {
  update.mockResolvedValue()
  const editor = await editTitle('Читать вслух')

  expect(update.mock.calls[0]?.[1]).toMatchObject({ title: 'Читать вслух' })
  expect(editor.isOpen.value).toBe(false)
})

it('задачу изменили в другом месте: правки остаются, пока пользователь не решит обновить', async () => {
  update.mockRejectedValue(new AppError('CONFLICT'))
  get.mockResolvedValue(createTask({ title: 'Читать про себя', version: 2 }))
  const editor = await editTitle('Читать вслух')

  expect(editor.isOpen.value).toBe(true)
  expect(titleInput().value).toBe('Читать вслух')
  expect(get).not.toHaveBeenCalled()

  find('[role="alertdialog"] button', 'Обновить').click()
  await flushPromises()
  expect(titleInput().value).toBe('Читать про себя')
  expect(editor.request.value?.item?.version).toBe(2)
})
