import { expect, it } from 'vitest'

import type { ProjectRef } from '../../domain/parents'
import { projectHint, projectOptions } from './parent-options'

const project = (id: string, status: ProjectRef['status']): ProjectRef => ({
  id,
  title: id,
  status,
  deadline: null,
  goalId: null,
})
const projects = [project('a', 'ACTIVE'), project('b', 'COMPLETED'), project('c', 'CANCELLED')]

it('закрытые проекты не предлагает', () => {
  expect(projectOptions(projects, null)).toEqual([{ value: 'a', label: 'a' }])
})

it('закрытый проект задачи показывает, но выбрать заново не даёт', () => {
  expect(projectOptions(projects, 'c')).toEqual([
    { value: 'a', label: 'a' },
    { value: 'c', label: 'c — отменён', disabled: true },
  ])
  expect(projectHint(project('c', 'CANCELLED'))).toContain('отменён')
})
