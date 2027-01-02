import { expect, it } from 'vitest'

import type { IsoDate } from '@/shared/kernel/iso-date'

import { createProgress, createProject } from '../../domain/project-fixture'
import { earnedPoints } from '../progress-text'
import { emptyProjectTasks } from './empty-project-tasks-text'
import { emptyGoalText } from './empty-projects-text'
import { projectDue } from './project-due'
import { completeQuestion } from './project-questions'

const today = '2027-01-10' as IsoDate
const due = (deadline: string | null, status: 'ACTIVE' | 'COMPLETED' = 'ACTIVE') =>
  projectDue({ status, deadline: deadline as IsoDate | null }, today)

it('срок активного проекта', () => {
  expect(due(null)).toEqual({ text: 'без срока' })
  expect(due('2027-01-10')).toEqual({ text: 'сегодня', state: 'today' })
  expect(due('2027-01-07')).toEqual({ text: 'просрочен на 3 дня', state: 'overdue' })
  expect(due('2027-01-31').state).toBeUndefined()
})

it('закрытый проект просроченным не называет', () => {
  expect(due('2027-01-07', 'COMPLETED')).toEqual({ text: 'до 7 янв' })
})

it('перед завершением говорит, что будет с активными задачами', () => {
  const ask = (active: number) => completeQuestion(createProject(), createProgress({ active })).text
  expect(ask(1)).toContain('1 активная останется активной')
  expect(ask(3)).toContain('3 активные останутся активными')
  expect(ask(5)).toContain('5 активных останутся активными')
  expect(ask(0)).not.toContain('активн')
})

it('в закрытый проект добавлять задачи не предлагает', () => {
  expect(emptyProjectTasks('all', 'ACTIVE').text).toContain('Добавьте первую')
  expect(emptyProjectTasks('all', 'COMPLETED').text).not.toContain('Добавьте')
})

it('пустой фильтр называет цель, если она известна', () => {
  expect(emptyGoalText('active', { id: 'g1', title: 'Английский' }).text).toContain('«Английский»')
  expect(emptyGoalText('active', null).text).toContain('Среди активных нет проектов.')
})

it('баллы: плюс только перед начисленными', () => {
  expect(earnedPoints(46)).toBe('+46 баллов')
  expect(earnedPoints(0)).toBe('0 баллов')
})
