import type { Credentials, Registration } from '../domain/credentials'
import type { User } from '../domain/user'

export interface AuthGateway {
  signIn(credentials: Credentials): Promise<User>
  signUp(registration: Registration): Promise<User>
  signOut(): Promise<void>
  /** Бросает `UNAUTHORIZED`, если входа нет. */
  currentUser(): Promise<User>
}
