import { createInjection } from '@/shared/vue/injection'

import type { Session } from '../application/session'

export const { provide: provideSession, use: useSession } = createInjection<Session>('Session')
