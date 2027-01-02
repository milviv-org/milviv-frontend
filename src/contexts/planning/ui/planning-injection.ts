import type { EventBus } from '@/shared/kernel/event-bus'
import type { Editor } from '@/shared/vue/editor'
import { createInjection } from '@/shared/vue/injection'

import type { PlanningEvents } from '../application/events'
import type { PlanCommands } from '../application/plan-commands'
import type { CalendarReader, PlanRepository, TaskCatalog } from '../application/ports'
import type { Plan } from '../domain/plan'
import type { PlanDraft } from '../domain/plan-draft'

/** Всё, что нужно экранам контекста. Менять планы можно только через `commands`. */
export interface Planning {
  readonly plans: Pick<PlanRepository, 'ofTask'>
  readonly calendar: CalendarReader
  readonly tasks: TaskCatalog
  readonly commands: PlanCommands
  readonly events: Pick<EventBus<PlanningEvents>, 'subscribe'>
  /** Форма плана. Открыть её можно с любого экрана, место для неё — PlanEditor. */
  readonly editor: Editor<Plan, PlanDraft>
  /** Выполняет задачу. Как именно, знает контекст задач. */
  readonly completeTask: (taskId: string) => Promise<void>
}

export const { provide: providePlanning, use: usePlanning } = createInjection<Planning>('Planning')
