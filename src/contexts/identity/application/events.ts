export type SignOutReason = 'user' | 'expired' | 'other-tab'

export interface IdentityEvents {
  signedIn: null
  signedOut: { readonly reason: SignOutReason }
}
