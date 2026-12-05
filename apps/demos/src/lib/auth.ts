import type { SignInFailure, SignInValues } from '../blocks/auth-sign-in.vue'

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

export const WRONG_PASSWORD = 'wrong-password'

export const EXPIRED_TOKEN = 'expired'

export const ANSWER_DELAY = 600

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

export interface Invitation {
  token: string
  email: string
  organization: string
  inviter: string
  role: string
  expired: boolean
}

const INVITATIONS: Invitation[] = [
  {
    token: 'acme-developer',
    email: 'sam.lee@example.com',
    organization: 'Acme',
    inviter: 'Alex Morgan',
    role: 'Developer',
    expired: false
  },
  {
    token: EXPIRED_TOKEN,
    email: 'priya.patel@example.com',
    organization: 'Acme',
    inviter: 'Alex Morgan',
    role: 'Viewer',
    expired: true
  }
]

export const findInvitation = (token: string) =>
  INVITATIONS.find((invitation) => invitation.token === token)

export const INVITE_COPY = {
  en: {
    title: 'Join {organization} on Azion',
    description: '{inviter} invited {email} to the {organization} account as {role}.',
    expired:
      'This invitation expired. Ask {inviter} to send a new one to {email}, then open the new link.',
    form: 'Accept the invitation',
    name: 'Full name',
    nameRequired: 'Enter your full name.',
    accept: 'Accept invitation',
    returnToSignIn: 'Return to sign in',
    haveAccount: 'Already have an account?',
    signIn: 'Sign in'
  },
  'pt-BR': {
    title: 'Entre em {organization} na Azion',
    description: '{inviter} convidou {email} para a conta {organization} como {role}.',
    expired:
      'Este convite expirou. Peça para {inviter} enviar um novo para {email} e abra o novo link.',
    form: 'Aceitar o convite',
    name: 'Nome completo',
    nameRequired: 'Digite seu nome completo.',
    accept: 'Aceitar convite',
    returnToSignIn: 'Voltar para o login',
    haveAccount: 'Já tem uma conta?',
    signIn: 'Entrar'
  }
}

export type InviteCopy = (typeof INVITE_COPY)['en']

export const resolveInviteCopy = (tag: string): InviteCopy =>
  INVITE_COPY[tag as keyof typeof INVITE_COPY] ?? INVITE_COPY.en

export const fillInvitation = (template: string, invitation: Invitation) =>
  template
    .replaceAll('{organization}', invitation.organization)
    .replaceAll('{inviter}', invitation.inviter)
    .replaceAll('{email}', invitation.email)
    .replaceAll('{role}', invitation.role)
