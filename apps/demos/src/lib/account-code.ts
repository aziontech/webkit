import type { PasswordRequirementsPatternRule } from '@aziontech/ui/password-requirements'

import { answerLater } from './auth'

export const CODE_LENGTH = 6

export const ACCOUNT_CODE_COPY = {
  signUpTitle: 'Create your free account',
  continueWithGoogle: 'Continue with Google',
  continueWithGithub: 'Continue with GitHub',
  or: 'or',
  email: 'Email',
  continue: 'Continue',
  agreeStart: 'By signing up, you agree to the',
  terms: 'Terms of Service',
  and: 'and',
  privacy: 'Privacy Policy.',
  haveAccount: 'Already have an account?',
  signIn: 'Sign In',
  checkEmail: 'Check your email',
  signUpLead: "We've sent you a temporary code.",
  resetLead: "If an account exists, we've sent you a temporary code.",
  inboxAt: 'Check your inbox at',
  codeLabel: 'Verification code',
  codeHelp: 'The code expires in 3 minutes.',
  verify: 'Verify',
  useDifferentEmail: 'Use a different email',
  otherSignUpOptions: 'Other Sign Up options',
  finishTitle: 'Finish your account',
  fullName: 'Full name',
  password: 'Password',
  createAccount: 'Create account',
  resetTitle: 'Reset your password',
  resetDescription: `Enter your account email and we'll send you a ${CODE_LENGTH}\u2011digit code.`,
  sendCode: 'Send code',
  backToSignIn: 'Back to Sign In',
  newPasswordTitle: 'Create a new password',
  newPassword: 'New password',
  resetPassword: 'Reset password',
  requirementsTitle: 'Must contain:',
  invalidCode: 'The code is invalid or expired. Check the latest email.',
  emailRequired: 'Enter your email address.',
  invalidEmail: 'Enter a valid email address.',
  nameRequired: 'Enter your full name.',
  passwordRequired: 'Enter a password.',
  passwordCharacters: 'Use letters, numbers and symbols only, with no spaces.',
  passwordInsufficient: "The password doesn't meet every requirement.",
  passwordUpdated: 'Password updated',
  otherSessionsSignedOut: 'Other sessions were signed out.'
}

const SPECIAL_CHARACTERS = /[-_!@#$%^&*(),.?":{}|<>]/

export const PASSWORD_RULES: PasswordRequirementsPatternRule[] = [
  { key: 'length', label: '8-128 characters', test: /^.{8,128}$/ },
  { key: 'uppercase', label: 'Uppercase letter', test: /[A-Z]/ },
  { key: 'special', label: 'Special character', test: SPECIAL_CHARACTERS },
  { key: 'number', label: 'Number', test: /\d/ },
  { key: 'lowercase', label: 'Lowercase letter', test: /[a-z]/ }
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const PRINTABLE_ASCII = /^[!-~]*$/

export const emailError = (value: string) =>
  !value.trim()
    ? ACCOUNT_CODE_COPY.emailRequired
    : EMAIL_PATTERN.test(value.trim())
      ? ''
      : ACCOUNT_CODE_COPY.invalidEmail

export const passwordError = (value: string) => {
  if (!value) return ACCOUNT_CODE_COPY.passwordRequired
  if (!PRINTABLE_ASCII.test(value)) return ACCOUNT_CODE_COPY.passwordCharacters
  return PASSWORD_RULES.every((rule) => rule.test.test(value))
    ? ''
    : ACCOUNT_CODE_COPY.passwordInsufficient
}

export const isRejectedCode = (code: string) => /^0+$/.test(code)

export const answerCode = (code: string) => answerLater(!isRejectedCode(code))

let passwordUpdated = false

export const markPasswordUpdated = () => {
  passwordUpdated = true
}

export const takePasswordUpdated = () => {
  const updated = passwordUpdated
  passwordUpdated = false
  return updated
}
