import { expiredInvitation, sampleInvitation, signedInAccount } from '../blocks/auth-sign-in.sample'
import type { SignInFailure, SignInValues } from '../blocks/auth-sign-in.vue'
import type { AuthInvitation } from '../blocks/auth-sign-in-accept-invite-card.vue'

export const AUTH_PATHS = {
  signIn: '/console/auth/sign-in',
  signUp: '/console/auth/sign-up',
  forgotPassword: '/console/auth/forgot-password',
  resetPassword: '/console/auth/reset-password',
  verify: '/console/auth/verify',
  twoStep: '/console/auth/two-step'
}

export const SIGNED_IN_PATH = '/console'

export const DEMO_ACCOUNT = signedInAccount.email

const WRONG_PASSWORD = 'wrong-password'

export const EXPIRED_TOKEN = 'expired'

export const INVITE_TOKEN = 'acme-developer'

const ANSWER_DELAY = 600

const FAILING_ACCOUNTS: Record<string, SignInFailure> = {
  'locked@example.com': 'locked',
  'limited@example.com': 'rate-limited',
  'error@example.com': 'server-error',
  'unavailable@example.com': 'service-unavailable',
  'timeout@example.com': 'timeout'
}

export const answerLater = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ANSWER_DELAY))

export function answerSignIn(values: SignInValues): Promise<SignInFailure | ''> {
  const failure = FAILING_ACCOUNTS[values.email.toLowerCase()]
  if (failure) return answerLater(failure)
  return answerLater(values.password === WRONG_PASSWORD ? 'bad-credentials' : '')
}

const INVITATIONS: Record<string, AuthInvitation> = {
  [INVITE_TOKEN]: sampleInvitation,
  [EXPIRED_TOKEN]: expiredInvitation
}

export const findInvitation = (token: string): AuthInvitation | undefined =>
  Object.hasOwn(INVITATIONS, token) ? INVITATIONS[token] : undefined
