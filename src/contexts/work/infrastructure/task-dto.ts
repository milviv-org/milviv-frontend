import type { Task } from '../domain/task'
import type { TaskDraft } from '../domain/task-draft'

export interface TaskDto extends Task {
  createdAt: string
  updatedAt: string
}

export function toTask(dto: TaskDto): Task {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    difficulty: dto.difficulty,
    points: dto.points,
    status: dto.status,
    overdue: dto.overdue,
    startDate: dto.startDate,
    deadline: dto.deadline,
    reminderAt: dto.reminderAt,
    completedAt: dto.completedAt,
    projectId: dto.projectId,
    goalId: dto.goalId,
    version: dto.version,
  }
}

/** PUT заменяет задачу целиком, поэтому всегда отправляем все поля. */
export function toTaskBody(draft: TaskDraft) {
  return {
    title: draft.title,
    description: draft.description || null,
    difficulty: draft.difficulty,
    points: draft.customPoints,
    startDate: draft.startDate,
    deadline: draft.deadline,
    reminderAt: draft.reminderAt,
    projectId: draft.projectId,
    goalId: draft.goalId,
  }
}
