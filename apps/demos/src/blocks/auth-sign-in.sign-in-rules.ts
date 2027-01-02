import type { AlertSeverity } from '@aziontech/ui/alert'
import { DEFAULT_PASSWORD_REQUIREMENTS } from '@aziontech/ui/password-requirements'

import type { SignInCopy } from './auth-sign-in.sign-in-copy'
import type { SignInFailure, SignInNoticeKind } from './auth-sign-in.vue'

/** What the card notice shows. */
export interface CardNotice {
  /** The colour of the notice. */
  severity: AlertSeverity
  /** What the notice says. */
  label: string
  /** The notice offers Try again. */
  retry?: boolean
}

type FieldCopy = Pick<
  SignInCopy,
  'emailRequired' | 'passwordRequired' | 'invalidEmail' | 'weakPassword'
>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emailError = (value: string, copy: FieldCopy) =>
  !value.trim() ? copy.emailRequired : EMAIL_PATTERN.test(value.trim()) ? '' : copy.invalidEmail

export const newPasswordError = (value: string, copy: FieldCopy) =>
  !value
    ? copy.passwordRequired
    : DEFAULT_PASSWORD_REQUIREMENTS.every((rule) => rule.test.test(value))
      ? ''
      : copy.weakPassword

const failureNotices = (copy: SignInCopy): Record<SignInFailure, CardNotice> => ({
  'bad-credentials': { severity: 'danger', label: copy.badCredentials },
  'service-unavailable': { severity: 'warning', label: copy.serviceUnavailable, retry: true },
  'server-error': { severity: 'danger', label: copy.serverError, retry: true },
  timeout: { severity: 'warning', label: copy.timeout, retry: true },
  locked: { severity: 'danger', label: copy.locked },
  'rate-limited': { severity: 'warning', label: copy.rateLimited, retry: true }
})

const outcomeNotices = (copy: SignInCopy): Record<SignInNoticeKind, CardNotice> => ({
  'session-expired': { severity: 'info', label: copy.sessionExpired },
  'signed-in': { severity: 'success', label: copy.signedIn },
  'password-updated': { severity: 'success', label: copy.passwordUpdated },
  'link-expired': { severity: 'warning', label: copy.linkExpired }
})

export const noticeFor = (error: string, notice: string, copy: SignInCopy): CardNotice | null => {
  if (error) {
    return (
      failureNotices(copy)[error as SignInFailure] ?? {
        severity: 'danger',
        label: error,
        retry: true
      }
    )
  }
  if (notice) {
    return outcomeNotices(copy)[notice as SignInNoticeKind] ?? { severity: 'info', label: notice }
  }
  return null
}

export const signUpFailureNotice = (error: string, copy: SignInCopy) =>
  noticeFor(error, '', {
    ...copy,
    serviceUnavailable: copy.signUpUnavailable,
    serverError: copy.signUpServerError,
    timeout: copy.signUpTimeout,
    rateLimited: copy.signUpRateLimited
  })

export const codeNotice = (verified: string, message: string, error: string): CardNotice | null => {
  if (verified) return { severity: 'success', label: verified }
  if (!message) return null
  return { severity: error === 'unreachable' ? 'warning' : 'danger', label: message, retry: true }
}
