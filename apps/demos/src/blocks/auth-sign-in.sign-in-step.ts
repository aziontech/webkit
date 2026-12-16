import type { ButtonVariant } from '@aziontech/ui/button'

import { fillCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
import type { SignInStep } from './auth-sign-in.vue'

/** The heading of a step. */
export interface SignInStepHeading {
  /** The card title. */
  title: string
  /** The muted lead under the title; empty shows none. */
  description: string
}

/** The primary action of a step. */
export interface SignInStepAction {
  /** The button label. */
  label: string
  /** The button look. */
  variant: ButtonVariant
}

export const stepHeading = (
  step: SignInStep,
  copy: SignInCopy,
  resetEmail: string
): SignInStepHeading => {
  if (step === 'reset') {
    return { title: copy.resetTitle, description: copy.resetDescription }
  }
  if (step === 'new-password') return { title: copy.newPasswordTitle, description: '' }
  if (step === 'sent') {
    return {
      title: copy.sentTitle,
      description: fillCopy(copy.sentDescription, { email: resetEmail })
    }
  }
  return { title: copy.title, description: copy.description }
}

export const stepPrimaryAction = (step: SignInStep, copy: SignInCopy): SignInStepAction => {
  if (step === 'password') return { label: copy.signIn, variant: 'primary' }
  if (step === 'reset') return { label: copy.sendResetLink, variant: 'primary' }
  if (step === 'new-password') return { label: copy.resetPassword, variant: 'primary' }
  if (step === 'sent') return { label: copy.returnToSignIn, variant: 'secondary' }
  return { label: copy.continueWithEmail, variant: 'primary' }
}
