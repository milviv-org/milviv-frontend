import type { Goal } from '../domain/goal'
import { emptyGoalDraft, goalDraftOf, type GoalDraft } from '../domain/goal-draft'
import type { Project } from '../domain/project'
import { emptyProjectDraft, projectDraftOf, type ProjectDraft } from '../domain/project-draft'
import type { Task } from '../domain/task'
import { draftOf, emptyDraft, type TaskDraft } from '../domain/task-draft'
import { createEditor, type Editor } from '@/shared/vue/editor'

export interface Editors {
  readonly tasks: Editor<Task, TaskDraft>
  readonly projects: Editor<Project, ProjectDraft>
  readonly goals: Editor<Goal, GoalDraft>
}

export const createEditors = (): Editors => ({
  tasks: createEditor(emptyDraft, draftOf),
  projects: createEditor(emptyProjectDraft, projectDraftOf),
  goals: createEditor(emptyGoalDraft, goalDraftOf),
})
