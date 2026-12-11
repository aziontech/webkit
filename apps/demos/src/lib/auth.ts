import type { SignInFailure, SignInValues } from '../blocks/auth-sign-in.vue'
import type { AuthInvitation } from '../blocks/auth-sign-in-accept-invite-card.vue'

export const AUTH_PATHS = {
  signIn: '/app/auth/sign-in',
  signUp: '/app/auth/sign-up',
  forgotPassword: '/app/auth/forgot-password',
  resetPassword: '/app/auth/reset-password',
  verify: '/app/auth/verify',
  twoStep: '/app/auth/two-step',
  invite: '/app/auth/invite'
}

export const SIGNED_IN_PATH = '/resources'

export const DEMO_ACCOUNT = 'jane.doe@example.com'

const WRONG_PASSWORD = 'wrong-password'

export const EXPIRED_TOKEN = 'expired'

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
  'acme-developer': {
    organization: 'Acme',
    inviter: 'Alex Morgan',
    email: 'sam.lee@example.com',
    role: 'Developer',
    expired: false
  },
  [EXPIRED_TOKEN]: {
    organization: 'Acme',
    inviter: 'Alex Morgan',
    email: 'priya.patel@example.com',
    role: 'Viewer',
    expired: true
  }
}

export const findInvitation = (token: string): AuthInvitation | undefined =>
  Object.hasOwn(INVITATIONS, token) ? INVITATIONS[token] : undefined
