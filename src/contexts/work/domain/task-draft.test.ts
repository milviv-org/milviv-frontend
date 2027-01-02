import { describe, expect, it } from 'vitest'

import { isAppError } from '@/shared/kernel/app-error'

import { draftOf, emptyDraft, parseDraft, type TaskDraft } from './task-draft'
import { createTask } from './task-fixture'

const draft = (overrides: Partial<TaskDraft>): TaskDraft => ({
  ...emptyDraft,
  title: 'Читать',
  ...overrides,
})
const project = {
  id: 'p',
  title: 'Грамматика',
  status: 'ACTIVE',
  deadline: '2026-12-01',
  goalId: null,
} as const

function wrongFields(draft: TaskDraft, parent: typeof project | null = project) {
  try {
    parseDraft(draft, parent)
    return []
  } catch (error) {
    if (!isAppError(error, 'VALIDATION')) throw error
    return error.violations.map(({ field }) => field)
  }
}

describe('черновик из задачи', () => {
  it('баллы по сложности не считает своими', () => {
    expect(draftOf(createTask({ difficulty: 'EXPERT', points: 8 })).customPoints).toBeNull()
  })

  it('сохраняет своё количество баллов', () => {
    expect(draftOf(createTask({ difficulty: 'EXPERT', points: 12 })).customPoints).toBe(12)
  })
})

describe('проверка', () => {
  it.each([
    ['только название', {}],
    ['срок в день начала', { startDate: '2026-10-01', deadline: '2026-10-01' }],
    ['даты в прошлом', { startDate: '2020-01-01', deadline: '2020-01-02' }],
    ['срок в день срока проекта', { deadline: '2026-12-01' }],
    ['1000 баллов', { customPoints: 1000 }],
  ])('принимает: %s', (_, overrides) => {
    expect(wrongFields(draft(overrides))).toEqual([])
  })

  it.each([
    ['пустое название', { title: '  ' }, 'title'],
    ['название длиннее 255', { title: 'я'.repeat(256) }, 'title'],
    ['описание длиннее 5000', { description: 'я'.repeat(5001) }, 'description'],
    ['0 баллов', { customPoints: 0 }, 'customPoints'],
    ['1001 балл', { customPoints: 1001 }, 'customPoints'],
    ['дробные баллы', { customPoints: 1.5 }, 'customPoints'],
    ['пустое поле своих баллов', { customPoints: Number.NaN }, 'customPoints'],
    ['срок раньше начала', { startDate: '2026-10-02', deadline: '2026-10-01' }, 'deadline'],
    ['срок позже срока проекта', { deadline: '2026-12-02' }, 'deadline'],
  ])('отклоняет: %s', (_, overrides, field) => {
    expect(wrongFields(draft(overrides))).toEqual([field])
  })

  it('без проекта срок ничем не ограничен', () => {
    expect(wrongFields(draft({ deadline: '2030-01-01' }), null)).toEqual([])
  })

  it('показывает все ошибки сразу', () => {
    const wrong = { title: '', startDate: '2026-10-02', deadline: '2026-10-01' }
    expect(wrongFields(draft(wrong))).toEqual(['title', 'deadline'])
  })

  it('убирает пробелы вокруг названия и описания', () => {
    expect(parseDraft(draft({ title: ' Читать ', description: ' BBC ' }), null)).toMatchObject({
      title: 'Читать',
      description: 'BBC',
    })
  })
})
