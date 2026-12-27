import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, reactive } from 'vue'

import AcceptInvite from '../../../../blocks/auth/auth-sign-in/accept-invite.vue'
import Login from '../../../../blocks/auth/auth-sign-in/auth-sign-in.vue'
import { resolveInviteCopy } from '../../../../blocks/auth/auth-sign-in/lib/invite-copy'
import { resolveSignInCopy } from '../../../../blocks/auth/auth-sign-in/lib/sign-in-copy'
import DeviceAuthorizationCard from '../../../../blocks/auth/auth-sign-in/parts/device-authorization-card.vue'
import MfaCodeCard from '../../../../blocks/auth/auth-sign-in/parts/mfa-code-card.vue'
import MfaSetupCard from '../../../../blocks/auth/auth-sign-in/parts/mfa-setup-card.vue'
import OauthConsentCard from '../../../../blocks/auth/auth-sign-in/parts/oauth-consent-card.vue'
import {
  deviceRequest,
  deviceScopes,
  mfaAccount,
  mfaSetupKey,
  oauthClient,
  oauthScopes,
  recoveryCodes,
  signedInAccount
} from '../../../../blocks/auth/auth-sign-in/sample'
import TokenSignIn from '../../../../blocks/auth/auth-sign-in/token-sign-in.vue'
import CheckInbox from '../../../../blocks/auth/auth-sign-in/variants/check-inbox.vue'
import DeviceAuthorization from '../../../../blocks/auth/auth-sign-in/variants/device-authorization.vue'
import IncorrectCredentials from '../../../../blocks/auth/auth-sign-in/variants/incorrect-credentials.vue'
import Invite from '../../../../blocks/auth/auth-sign-in/variants/invite.vue'
import InviteExpired from '../../../../blocks/auth/auth-sign-in/variants/invite-expired.vue'
import LinkExpired from '../../../../blocks/auth/auth-sign-in/variants/link-expired.vue'
import MfaCode from '../../../../blocks/auth/auth-sign-in/variants/mfa-code.vue'
import MfaSetup from '../../../../blocks/auth/auth-sign-in/variants/mfa-setup.vue'
import OauthConsent from '../../../../blocks/auth/auth-sign-in/variants/oauth-consent.vue'
import PersonalToken from '../../../../blocks/auth/auth-sign-in/variants/personal-token.vue'
import ProvidersLoading from '../../../../blocks/auth/auth-sign-in/variants/providers-loading.vue'
import ServerError from '../../../../blocks/auth/auth-sign-in/variants/server-error.vue'
import SignUp from '../../../../blocks/auth/auth-sign-in/variants/sign-up.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { ptBR } from '../../../locales/pt-BR'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

useToastRegion()

const PASSWORD_STEP = {
  step: 'password' as const,
  defaultValues: { email: 'jane.doe@example.com', password: 'correct-horse-battery' }
}
const CONSENT = { client: oauthClient, account: signedInAccount, scopes: oauthScopes }
const DEVICE = { request: deviceRequest, account: signedInAccount, scopes: deviceScopes }
const SETUP = { account: mfaAccount, setupKey: mfaSetupKey, recoveryCodes }

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === text
  ) as HTMLButtonElement

const typeCode = async (input: HTMLElement, code: string) => {
  await userEvent.click(input)
  await userEvent.keyboard(code)
}
describe('auth/auth-sign-in#ProvidersLoading', () => {
  it('lets labels reword the card over the locale copy', () => {
    const view = render(Login, { props: { labels: { title: 'Welcome to Acme' } } })
    expect(view.getByRole('heading', { name: 'Welcome to Acme' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Continue with email' })).toBeTruthy()
  })

  it('rewords the authorize and multi-factor cards through labels', () => {
    const consent = render(OauthConsentCard, {
      props: {
        ...CONSENT,
        labels: { allow: 'Permitir', deny: 'Negar', signedInAs: 'Conectado como' }
      }
    })
    expect(consent.getByRole('button', { name: 'Permitir' })).toBeTruthy()
    expect(consent.getByRole('button', { name: 'Negar' })).toBeTruthy()
    expect(consent.getByRole('heading', { name: 'Conectado como' })).toBeTruthy()
    expect(consent.queryByRole('link', { name: 'Authorized apps' })).toBeNull()
    expect(consent.getByText(/Authorized apps/)).toBeTruthy()
    consent.unmount()
    const linked = render(OauthConsentCard, {
      props: { ...CONSENT, authorizedAppsHref: 'https://example.com/account/authorized-apps' }
    })
    expect(linked.getByRole('link', { name: 'Authorized apps' }).getAttribute('href')).toBe(
      'https://example.com/account/authorized-apps'
    )
    linked.unmount()
    const mfa = render(MfaCodeCard, {
      props: { labels: { verifyTitle: 'Confirme que é você', verify: 'Verificar' } }
    })
    expect(mfa.getByRole('heading', { name: 'Confirme que é você' })).toBeTruthy()
    expect(mfa.getByRole('button', { name: 'Verificar' })).toBeTruthy()
    expect(mfa.getByText('Authentication code')).toBeTruthy()
  })

  it('holds the provider buttons place with a named status region', async () => {
    const view = render(ProvidersLoading)
    const status = view.getByRole('status', { name: 'Preparing sign-in providers' })

    expect(status.children).toHaveLength(2)
    expect(view.queryByRole('button', { name: 'Continue with Google' })).toBeNull()
    expect(view.queryByRole('button', { name: 'Continue with GitHub' })).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('keeps email sign-in usable while the providers load', async () => {
    const view = render(ProvidersLoading)

    await fireEvent.update(view.getByLabelText(/^Email\b/), 'jane.doe@example.com')
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))

    await waitFor(() => expect(view.getByLabelText(/^Password\b/)).toBeTruthy())
    expect(view.getByText('jane.doe@example.com')).toBeTruthy()
  })
})

describe('auth/auth-sign-in#Login', () => {
  it('shows the provider buttons and walks from the email to the password step', async () => {
    const view = render(Login)

    expect(view.getByRole('button', { name: 'Continue with Google' })).toBeTruthy()
    expect(view.queryByRole('status', { name: 'Preparing sign-in providers' })).toBeNull()

    await fireEvent.update(view.getByLabelText(/^Email\b/), 'jane.doe@example.com')
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))

    await waitFor(() => expect(view.getByLabelText(/^Password\b/)).toBeTruthy())
    await expectNoA11yViolations(view.container)
  })
})

describe('auth/auth-sign-in focus and password managers', () => {
  it('focuses the email on entry and the password after Continue', async () => {
    const view = render(Login)
    await waitFor(() => expect(document.activeElement?.id).toBe('login-email'))
    await fireEvent.update(view.getByLabelText(/^Email\b/), 'jane.doe@example.com')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement?.id).toBe('login-password'))
  })

  it('names what to enter when the email or the password is empty', async () => {
    const view = render(Login)
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))
    await waitFor(() => expect(view.getByText('Enter your email address.')).toBeTruthy())
    await fireEvent.update(view.getByLabelText(/^Email\b/), 'jane.doe@example.com')
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))
    await waitFor(() => expect(view.getByLabelText(/^Password\b/)).toBeTruthy())
    await fireEvent.click(view.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(view.getByText('Enter your password.')).toBeTruthy())
    expect(view.queryByText('This field is required.')).toBeNull()
  })

  it('keeps the email in the password step as the username field', async () => {
    const view = render(Login)
    await fireEvent.update(view.getByLabelText(/^Email\b/), 'jane.doe@example.com')
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))
    await waitFor(() => expect(view.getByLabelText(/^Password\b/)).toBeTruthy())
    const username = view.container.querySelector<HTMLInputElement>(
      'input[autocomplete~="username"]'
    )
    expect(username?.value).toBe('jane.doe@example.com')
    expect(username?.form).toBe(view.getByLabelText(/^Password\b/).closest('form'))
    await expectNoA11yViolations(view.container)
  })

  it('focuses the token field and the MFA setup code on entry, on a fine pointer', async () => {
    const realMatchMedia = window.matchMedia.bind(window)
    const fine = (query: string) =>
      query === '(pointer: fine)'
        ? { ...realMatchMedia(query), matches: true }
        : realMatchMedia(query)
    vi.spyOn(window, 'matchMedia').mockImplementation(fine)
    render(PersonalToken)
    await waitFor(() => expect(document.activeElement?.id).toBe('personal-token'))
    cleanup()
    const setup = render(MfaSetup)
    await waitFor(() =>
      expect(document.activeElement).toBe(setup.getByLabelText('Authentication code'))
    )
  })

  it('MfaSetup offers the otpauth link for an authenticator on the same device', () => {
    const view = render(MfaSetup)
    const link = view.getByRole('link', { name: 'Open in authenticator app' })
    expect(link.getAttribute('href')).toMatch(/^otpauth:\/\/totp\//)
  })

  it('ServiceUnavailable claims nothing the server did not check', () => {
    const view = render(Login, { props: { error: 'service-unavailable' } })
    expect(view.queryByText(/credentials are fine/)).toBeNull()
  })
})

describe('auth/auth-sign-in step focus', () => {
  const focused = (id: string) => waitFor(() => expect(document.activeElement?.id).toBe(id))
  const press = (view: ReturnType<typeof render>, name: string) =>
    userEvent.click(view.getByRole('button', { name }))

  it('moves focus to the field of every step it opens', async () => {
    const view = render(Login, { props: { defaultValues: { email: 'jane.doe@example.com' } } })
    await focused('login-email')
    await press(view, 'Continue with email')
    await focused('login-password')
    await press(view, 'Change email')
    await focused('login-email')
    await press(view, 'Continue with email')
    await focused('login-password')
    await press(view, 'Forgot your password?')
    await focused('reset-email')
    await press(view, 'Back to sign in')
    await focused('login-password')
    await press(view, 'Forgot your password?')
    await focused('reset-email')
    await userEvent.keyboard('{Enter}')
    await focused('reset-sent')
    await press(view, 'Set a new password')
    await focused('new-password')
  })

  it('moves focus when the app opens a step, and Try again forgets the request of the last one', async () => {
    const view = render(Login, {
      props: {
        step: 'new-password',
        defaultValues: { email: 'jane.doe@example.com', password: 'x' }
      }
    })
    await userEvent.fill(view.getByLabelText(/^New password\b/), 'Correct-horse-9!')
    await userEvent.fill(view.getByLabelText(/^Confirm\b/), 'Correct-horse-9!')
    await press(view, 'Reset password')
    await view.rerender({ step: 'password' })
    await focused('login-password')
    await view.rerender({ error: 'server-error' })
    await press(view, 'Try again')
    expect(view.emitted('password-reset')).toHaveLength(1)
    await focused('login-password')
  })

  it('focuses the password once a Continue request that locked the step ends', async () => {
    const view = render(Login, { props: { defaultValues: { email: 'jane.doe@example.com' } } })
    await focused('login-email')
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))
    await view.rerender({ loading: true })
    await waitFor(() => expect(view.getByLabelText(/^Password\b/)).toBeTruthy())
    await view.rerender({ loading: false })
    await focused('login-password')
  })

  it('keeps focus on Try again while the request it repeats runs', async () => {
    const view = render(Login, {
      props: {
        step: 'password',
        defaultValues: { email: 'jane.doe@example.com', password: 'correct-horse-battery' },
        error: 'server-error'
      }
    })
    const retry = view.getByRole('button', { name: 'Try again' })
    await userEvent.click(retry)
    await view.rerender({ loading: true, error: '' })
    expect(document.activeElement).toBe(retry)
    await view.rerender({ loading: false, error: 'server-error' })
    expect(document.activeElement).toBe(retry)
  })
})

describe('auth/auth-sign-in Try again', () => {
  const retry = async (view: ReturnType<typeof render>) =>
    fireEvent.click(await view.findByRole('button', { name: 'Try again' }))

  it('sends the reset link again on the sent step, not the sign-in', async () => {
    const view = render(Login, {
      props: {
        step: 'password',
        defaultValues: { email: 'jane.doe@example.com', password: 'correct-horse-battery' }
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Forgot your password?' }))
    await fireEvent.click(view.getByRole('button', { name: 'Send reset link' }))
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'server-error' })
    await retry(view)
    expect(view.emitted<unknown[]>('reset-request')?.map((call) => call[1])).toEqual([
      'jane.doe@example.com',
      'jane.doe@example.com'
    ])
    expect(view.emitted('submit')).toBeUndefined()
    expect(view.emitted('resend')).toBeUndefined()
  })

  it('sends the new password again on the new-password step', async () => {
    const view = render(Login, {
      props: { step: 'new-password', defaultValues: { email: 'jane.doe@example.com' } }
    })
    await userEvent.fill(view.getByLabelText(/^New password\b/), 'Correct-horse-9!')
    await userEvent.fill(view.getByLabelText(/^Confirm\b/), 'Correct-horse-9!')
    await fireEvent.click(view.getByRole('button', { name: 'Reset password' }))
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'timeout' })
    await retry(view)
    expect(view.emitted<unknown[]>('password-reset')?.map((call) => call[1])).toEqual([
      'Correct-horse-9!',
      'Correct-horse-9!'
    ])
  })

  it('repeats a failed Continue and a failed provider, whatever step the card shows', async () => {
    const view = render(Login, { props: { defaultValues: { email: 'jane.doe@example.com' } } })
    await fireEvent.click(view.getByRole('button', { name: 'Continue with GitHub' }))
    await view.rerender({ error: 'server-error' })
    await retry(view)
    expect(view.emitted<unknown[]>('provider-click')?.map((call) => call[1])).toEqual([
      'github',
      'github'
    ])
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))
    await view.rerender({ error: 'timeout' })
    await retry(view)
    expect(view.emitted('continue')).toHaveLength(2)
    expect(view.emitted('submit')).toBeUndefined()
  })
})

describe('auth/auth-sign-in#OauthConsent', () => {
  it('names the app, the account and every requested scope', async () => {
    const view = render(OauthConsent)

    expect(view.getByRole('heading', { level: 1, name: 'Authorize Acme Deploy' })).toBeTruthy()
    expect(view.getByText('john.smith@example.com')).toBeTruthy()
    expect(view.getByRole('link', { name: 'Switch account' })).toHaveAttribute(
      'href',
      '/login?prompt=select_account'
    )
    const scopes = view.getByRole('list', { name: 'Acme Deploy will be able to' })
    expect(scopes.querySelectorAll('[role="listitem"]')).toHaveLength(3)
    await expectNoA11yViolations(view.container)
  })

  it('emits allow with the scopes and deny, and shows no answer the app did not give', async () => {
    const view = render(OauthConsentCard, { props: CONSENT })
    await fireEvent.click(view.getByRole('button', { name: 'Allow' }))
    const [allowEvent, scopes] = view.emitted<[MouseEvent, { id: string }[]]>('allow')[0]
    expect(allowEvent).toBeInstanceOf(MouseEvent)
    expect(scopes.map((scope) => scope.id)).toEqual([
      'profile',
      'workloads:read',
      'applications:deploy'
    ])
    await fireEvent.click(view.getByRole('button', { name: 'Deny' }))
    expect(view.emitted('deny')).toHaveLength(1)
    await new Promise((resolve) => setTimeout(resolve, 800))
    expect(view.queryByText(/Access granted/)).toBeNull()
    expect(view.queryByText(/Access denied/)).toBeNull()
  })

  it('spins the pressed answer while loading and settles on the result the app reports', async () => {
    const view = render(OauthConsentCard, { props: CONSENT })
    await fireEvent.click(view.getByRole('button', { name: 'Allow' }))
    await view.rerender({ loading: true })
    expect(view.getByRole('button', { name: 'Deny' })).toBeDisabled()
    await view.rerender({ loading: false, result: 'allowed' })
    expect(view.getByText('Access granted. Returning to Acme Deploy.')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Allow' })).toBeDisabled()
    expect(view.getByRole('button', { name: 'Deny' })).toBeDisabled()
    await view.rerender({ result: 'denied' })
    expect(view.getByText(/Access denied/)).toBeTruthy()
  })

  it('shows a failed answer with Try again that sends the same answer again', async () => {
    const view = render(OauthConsentCard, {
      props: {
        client: {
          name: 'Example Sync',
          initials: 'ES',
          publisher: 'Acme Inc.',
          site: 'sync.example.com',
          redirect: 'https://sync.example.com/callback'
        },
        scopes: [{ id: 'profile', title: 'Read your profile', description: '' }]
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Authorize Example Sync' })).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Deny' }))
    await view.rerender({ error: 'We could not record your answer.' })
    expect(view.getByText('We could not record your answer.')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('deny')).toHaveLength(2)
  })
})

describe.each([
  ['OauthConsent', OauthConsent],
  ['DeviceAuthorization', DeviceAuthorization]
])('auth/auth-sign-in#%s signed-in account', (_, Variant) => {
  it('ends a long name and a long email on an ellipsis with their titles, never breaking the email', () => {
    const view = render(Variant)
    const name = view.getByText('John Smith')
    expect(name).toHaveAttribute('title', 'John Smith')
    expect(name.classList.contains('truncate')).toBe(true)
    const email = view.getByText('john.smith@example.com')
    expect(email).toHaveAttribute('title', 'john.smith@example.com')
    expect(email).toHaveAttribute('dir', 'ltr')
    expect(email.classList.contains('truncate')).toBe(true)
    expect(email.classList.contains('wrap-anywhere')).toBe(false)
  })
})

describe('auth/auth-sign-in#DeviceAuthorization', () => {
  it('shows the code to compare with the request details', async () => {
    const view = render(DeviceAuthorization)

    expect(view.getByText('WDJB-MJHT').classList.contains('text-heading-code-md')).toBe(true)
    expect(view.getByRole('list', { name: 'Acme CLI will be able to' })).toBeTruthy()
    expect(view.getByText('203.0.113.24')).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('emits confirm and cancel with the code, and connects only when the app says so', async () => {
    const view = render(DeviceAuthorizationCard, { props: DEVICE })
    await fireEvent.click(view.getByRole('button', { name: 'Confirm' }))
    expect(view.emitted<[MouseEvent, string]>('confirm')[0][1]).toBe('WDJBMJHT')
    await new Promise((resolve) => setTimeout(resolve, 800))
    expect(view.queryByText(/Device connected/)).toBeNull()
    await view.rerender({ loading: true })
    expect(view.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    await view.rerender({ loading: false, result: 'connected' })
    expect(view.getByText(/Device connected/)).toBeTruthy()
    expect(view.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    await view.rerender({ result: 'canceled' })
    expect(view.getByText(/Request cancelled/)).toBeTruthy()
  })

  it('hands a typed code to the app, puts a rejection on the field and returns on acceptance', async () => {
    const view = render(DeviceAuthorizationCard, { props: DEVICE })

    await fireEvent.click(view.getByRole('button', { name: 'Enter the code' }))
    const input = await waitFor(() => view.getByLabelText('Device code'))
    // OtpInput has no maxlength since A7-R1-21; the length shows as its boxes.
    expect(input.parentElement!.querySelectorAll('[data-testid$="__box"]')).toHaveLength(8)

    await userEvent.click(input)
    await userEvent.keyboard('00000000')
    expect(view.emitted<[Event, string]>('verify')[0][1]).toBe('00000000')
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'rejected' })
    await waitFor(() =>
      expect(view.getByText(/That code is not valid or has expired/)).toBeTruthy()
    )
    expect(input).toHaveAttribute('aria-invalid', 'true')
    await waitFor(() => expect(document.activeElement).toBe(input))

    await userEvent.keyboard('KXPQ7R2M')
    expect(view.emitted<[Event, string]>('verify')[1][1]).toBe('KXPQ7R2M')
    await view.rerender({ loading: true, error: '' })
    await view.rerender({
      loading: false,
      request: {
        code: 'KXPQ7R2M',
        client: 'Acme CLI',
        device: 'build-runner-01',
        address: '203.0.113.24',
        requested: 'Nov 14, 2026, 10:42 UTC',
        expires: '15 minutes'
      }
    })
    await waitFor(() => expect(view.getByText('KXPQ-7R2M')).toBeTruthy())
    expect(view.getByRole('button', { name: 'Confirm' })).toBeTruthy()
  })

  it('shows an unanswered check as a warning with Try again', async () => {
    const view = render(DeviceAuthorizationCard, { props: { ...DEVICE, error: 'unreachable' } })
    expect(view.queryByText(/We could not check the code/)).toBeTruthy()
  })
})

describe('auth#MfaCode', () => {
  it('emits verify with the code and puts a rejection on the field, cleared and focused', async () => {
    const view = render(MfaCode)
    const input = view.getByLabelText('Authentication code')
    await typeCode(input, '000000')
    expect(view.emitted<[Event, { code: string; type: string }]>('verify')[0][1]).toEqual({
      code: '000000',
      type: 'app'
    })
    await new Promise((resolve) => setTimeout(resolve, 800))
    expect(view.queryByText(/That code is not valid/)).toBeNull()
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'rejected' })
    await waitFor(() => expect(view.getByText(/That code is not valid/)).toBeTruthy())
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(view.getByText(/The 6-digit code your authenticator app shows/)).toBeTruthy()
    expect((input as HTMLInputElement).value).toBe('')
    await waitFor(() => expect(document.activeElement).toBe(input))
  })

  it('switches to an 8-character recovery code and says which kind it emits', async () => {
    const view = render(MfaCode)
    await fireEvent.click(view.getByText('Use a recovery code'))
    const input = await waitFor(() => view.getByLabelText('Recovery code'))
    // OtpInput has no maxlength since A7-R1-21; the length shows as its boxes.
    expect(input.parentElement!.querySelectorAll('[data-testid$="__box"]')).toHaveLength(8)
    expect(input).toHaveAttribute('inputmode', 'text')
    await typeCode(input, 'K7QM2XPA')
    expect(view.emitted<[Event, { code: string; type: string }]>('verify')[0][1]).toEqual({
      code: 'K7QM2XPA',
      type: 'recovery'
    })
  })

  it('shows Signed in only when the app accepts the code, and a failed check with Try again', async () => {
    const view = render(MfaCode, { props: { account: 'sam.lee@example.com' } })
    expect(view.getByText(/shows for sam\.lee@example\.com/)).toBeTruthy()
    await typeCode(view.getByLabelText('Authentication code'), '482913')
    expect(view.queryByText('Signed in.')).toBeNull()
    await view.rerender({ error: 'unreachable' })
    expect(view.getByText(/We could not check the code/)).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('verify')).toHaveLength(2)
    await view.rerender({ error: '', verified: true })
    expect(view.getByText('Signed in.')).toBeTruthy()
  })
})

describe('auth#MfaSetup', () => {
  it('offers the setup key as text with a copy button and hands the code to the app', async () => {
    const view = render(MfaSetupCard, { props: SETUP })
    expect(view.getByText('JBSW Y3DP EHPK 3PXP')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Copy setup key' })).toBeTruthy()
    expect(view.getByRole('img', { name: /QR code to add/ })).toBeTruthy()
    await fireEvent.click(buttonByText('Verify code'))
    expect(view.getByText('Enter the 6-digit code from the app.')).toBeTruthy()
    expect(view.emitted('verify')).toBeUndefined()
    await typeCode(view.getByLabelText('Authentication code'), '123456')
    expect(view.emitted<[Event, string]>('verify')[0][1]).toBe('123456')
    await new Promise((resolve) => setTimeout(resolve, 800))
    expect(view.queryByText(/Multi-factor authentication is on/)).toBeNull()
    await view.rerender({ verified: true })
    expect(view.getByText(/Multi-factor authentication is on/)).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('shows the recovery codes the app issues and holds Continue until the user confirms they saved them', async () => {
    const codes = ['A1B2C3D4', 'E5F6G7H8']
    const view = render(MfaSetupCard, {
      props: { verified: true, recoveryCodes: codes, continueHref: '/app' }
    })
    expect(view.getByText('Save your recovery codes')).toBeTruthy()
    const items = within(view.getByRole('list', { name: 'Recovery codes' })).getAllByRole(
      'listitem'
    )
    expect(items.map((item) => item.textContent?.trim())).toEqual(codes)
    expect(view.getByRole('button', { name: 'Copy recovery codes' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Download' })).toBeTruthy()
    const proceed = view.getByRole('button', { name: 'Continue to Console' })
    expect(proceed.hasAttribute('disabled')).toBe(true)
    await fireEvent.click(view.getByLabelText('I saved these codes'))
    await waitFor(() =>
      expect(view.getByRole('link', { name: 'Continue to Console' }).getAttribute('href')).toBe(
        '/app'
      )
    )
    await expectNoA11yViolations(view.container)
  })
})

describe('auth/auth-sign-in', () => {
  it('emits submit with the credentials and follows the request state it is given', async () => {
    const view = render(Login)
    await fireEvent.update(view.getByLabelText(/^Email\b/), 'jane.doe@example.com')
    await fireEvent.click(view.getByRole('button', { name: 'Continue with email' }))
    await waitFor(() => expect(view.getByLabelText(/^Password\b/)).toBeTruthy())
    expect(view.emitted<unknown[]>('continue')?.[0]?.[1]).toBe('jane.doe@example.com')
    await fireEvent.update(view.getByLabelText(/^Password\b/), 'correct-horse-battery')
    await fireEvent.click(view.getByRole('button', { name: 'Sign in' }))
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({ email: 'jane.doe@example.com', password: 'correct-horse-battery' })
    await view.rerender({ loading: true })
    expect(view.container.querySelector('form')?.getAttribute('aria-busy')).toBe('true')
    expect((view.container.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true)
    await view.rerender({ loading: false, notice: 'signed-in' })
    await waitFor(() => expect(view.getByText('Signed in.')).toBeTruthy())
    expect((view.container.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(false)
  })

  it('clears the password and puts the 401 message on the password field when the request is rejected', async () => {
    const view = render(Login, {
      props: {
        step: 'password',
        defaultValues: { email: 'jane.doe@example.com', password: 'wrong-password' }
      }
    })
    await view.rerender({ error: 'bad-credentials' })
    await waitFor(() =>
      expect(view.getByText('Incorrect email or password. Check both and try again.')).toBeTruthy()
    )
    expect((view.getByLabelText(/^Password\b/) as HTMLInputElement).value).toBe('')
    expect(view.getByLabelText(/^Password\b/).getAttribute('aria-invalid')).toBe('true')
    expect(view.container.querySelector('[data-testid="alert"]')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Password\b/)))
  })

  it('shows a free error message with Try again and emits the provider and the links it is given', async () => {
    const view = render(Login, {
      props: {
        error: 'Azion did not accept this token.',
        signUpHref: 'https://example.com/join',
        homeHref: '/'
      }
    })
    expect(view.getByText('Azion did not accept this token.')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Try again' })).toBeTruthy()
    expect(view.getByRole('link', { name: 'Sign up' }).getAttribute('href')).toBe(
      'https://example.com/join'
    )
    expect(view.getByRole('link', { name: 'Azion home' }).getAttribute('href')).toBe('/')
    await fireEvent.click(view.getByRole('button', { name: 'Continue with GitHub' }))
    const [event, provider] = view.emitted<unknown[]>('provider-click')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(provider).toBe('github')
  })

  it('emits reset-request with the email and moves to Check your inbox', async () => {
    const view = render(Login, {
      props: { step: 'password', defaultValues: { email: 'jane.doe@example.com' } }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Forgot your password?' }))
    await fireEvent.click(view.getByRole('button', { name: 'Send reset link' }))
    expect(view.emitted<unknown[]>('reset-request')?.[0]?.[1]).toBe('jane.doe@example.com')
    expect(view.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeTruthy()
  })

  it('Forgot your password? is a button, not an anchor to #', async () => {
    const view = render(Login, { props: { ...PASSWORD_STEP, loading: true } })
    expect(view.container.querySelector('a[href="#"]')).toBeNull()
    expect(view.getByRole('button', { name: 'Forgot your password?' })).toBeTruthy()
  })

  it('loading: opens in flight on the password step', () => {
    const view = render(Login, { props: { ...PASSWORD_STEP, loading: true } })
    expect(view.container.querySelector('form')?.getAttribute('aria-busy')).toBe('true')
    expect((view.container.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true)
  })

  it('IncorrectCredentials: the two-step card on its password step, the message on the password field', () => {
    const view = render(IncorrectCredentials)
    expect(view.getByRole('heading', { level: 1, name: 'Welcome back' })).toBeTruthy()
    expect(view.getByLabelText(/^Password\b/)).toBeTruthy()
    expect(view.queryByLabelText(/^Email\b/)).toBeNull()
    expect(view.getByText('Incorrect email or password. Check both and try again.')).toBeTruthy()
    expect(view.getByLabelText(/^Password\b/).getAttribute('aria-invalid')).toBe('true')
    expect(view.container.querySelector('[data-testid="alert"]')).toBeNull()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('ServerError: Try again re-sends the same credentials', async () => {
    const view = render(Login, {
      props: {
        step: 'password',
        defaultValues: { email: 'jane.doe@example.com', password: 'correct-horse-battery' },
        error: 'server-error'
      }
    })
    expect(view.getByText(/Sign-in failed on our side/)).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('submit')?.[0]?.[1]).toEqual({
      email: 'jane.doe@example.com',
      password: 'correct-horse-battery'
    })
    await view.rerender({ loading: true })
    expect(view.container.querySelector('form')?.getAttribute('aria-busy')).toBe('true')
    await view.rerender({ loading: false })
    await waitFor(() =>
      expect(view.container.querySelector('form')?.getAttribute('aria-busy')).toBeNull()
    )
    expect(view.getByText(/Sign-in failed on our side/)).toBeTruthy()
  })

  it('ServerError: the variant opens on the 500 notice with Try again', () => {
    const view = render(ServerError)
    expect(view.getByText(/Sign-in failed on our side/)).toBeTruthy()
    expect(view.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })

  it('email-taken: answers exactly like a new address, revealing nothing', async () => {
    const taken = render(SignUp, {
      props: { defaultEmail: 'jane.doe@example.com', error: 'email-taken' }
    })
    const email = taken.getByRole('textbox', { name: /Work email/ }) as HTMLInputElement
    expect(email.value).toBe('jane.doe@example.com')
    expect(taken.queryByText(/already registered/)).toBeNull()
    expect(taken.getByText(/Check your inbox at/)).toBeTruthy()
    const takenText = taken.getByText(/Check your inbox at/).textContent
    cleanup()
    const fresh = render(SignUp)
    await fireEvent.update(fresh.getByLabelText(/^Work email/), 'jane.doe@example.com')
    await fireEvent.update(fresh.getByLabelText(/^Password/), 'Correct-horse-9!')
    await fireEvent.click(fresh.getByRole('button', { name: 'Sign up' }))
    expect(fresh.emitted<unknown[]>('submit')?.[0]?.[1]).toEqual({
      email: 'jane.doe@example.com',
      password: 'Correct-horse-9!'
    })
    await fresh.rerender({ loading: true })
    expect(fresh.container.querySelector('form')?.getAttribute('aria-busy')).toBe('true')
    await fresh.rerender({ loading: false })
    await waitFor(() => expect(fresh.getByText(/Check your inbox at/)).toBeTruthy())
    expect(fresh.getByText(/Check your inbox at/).textContent).toBe(takenText)
  })

  it('confirms a resent link only once the request ends with no error', async () => {
    const answer = reactive({ loading: false, error: '' })
    const resent: string[] = []
    const view = render(
      defineComponent({
        setup: () => () =>
          h(Login, {
            step: 'sent',
            defaultValues: { email: 'jane.doe@example.com' },
            loading: answer.loading,
            error: answer.error,
            onResend: (_event: MouseEvent, email: string) => {
              resent.push(email)
              answer.error = ''
              answer.loading = true
            }
          })
      })
    )
    const confirmation = () => view.queryByText('We sent another link to jane.doe@example.com.')
    await fireEvent.click(view.getByRole('button', { name: 'Resend email' }))
    await waitFor(() =>
      expect(view.container.querySelector('form')?.getAttribute('aria-busy')).toBe('true')
    )
    expect(confirmation()).toBeNull()
    Object.assign(answer, { loading: false, error: 'server-error' })
    const retry = await view.findByRole('button', { name: 'Try again' })
    expect(confirmation()).toBeNull()

    await fireEvent.click(retry)
    expect(resent).toEqual(['jane.doe@example.com', 'jane.doe@example.com'])
    await waitFor(() => expect(retry.getAttribute('aria-busy')).toBe('true'))
    expect(view.getByRole('button', { name: 'Try again' })).toBe(retry)
    expect(confirmation()).toBeNull()
    answer.loading = false
    await waitFor(() => expect(confirmation()).toBeTruthy())
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('confirms a resent link right away without loading, and waits when loading starts late', async () => {
    const view = render(Login, {
      props: { step: 'sent', defaultValues: { email: 'jane.doe@example.com' } }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Resend email' }))
    expect(await view.findByText('We sent another link to jane.doe@example.com.')).toBeTruthy()
    await view.rerender({ loading: true })
    expect(view.queryByText('We sent another link to jane.doe@example.com.')).toBeNull()
    await view.rerender({ loading: false })
    expect(await view.findByText('We sent another link to jane.doe@example.com.')).toBeTruthy()
  })

  it('SignUp: a failed request says so with Try again and never claims the link was sent', async () => {
    const view = render(SignUp, { props: { defaultEmail: 'jane.doe@example.com' } })
    await userEvent.fill(view.getByLabelText(/^Password\b/), 'Correct-horse-9!')
    await fireEvent.click(view.getByRole('button', { name: 'Sign up' }))
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'server-error' })
    await waitFor(() => expect(view.getByText(/Sign-up failed on our side/)).toBeTruthy())
    expect(view.queryByText(/Check your inbox at/)).toBeNull()

    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('submit')?.[1]?.[1]).toEqual({
      email: 'jane.doe@example.com',
      password: 'Correct-horse-9!'
    })
    await view.rerender({ loading: true, error: '' })
    await view.rerender({ loading: false, error: 'The domain is blocked.' })
    await waitFor(() => expect(view.getByText('The domain is blocked.')).toBeTruthy())
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: '' })
    await waitFor(() => expect(view.getByText(/Check your inbox at/)).toBeTruthy())
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('SignUp: Try again after a failed provider repeats the provider', async () => {
    const view = render(SignUp)
    await fireEvent.click(view.getByRole('button', { name: 'Continue with GitHub' }))
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'server-error' })
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('provider-click')?.map((call) => call[1])).toEqual([
      'github',
      'github'
    ])
    expect(view.emitted('submit')).toBeUndefined()
    await view.rerender({ loading: true, error: '' })
    await view.rerender({ loading: false })
    expect(view.queryByText(/Check your inbox at/)).toBeNull()
  })

  it('SignUp: the sign-in link and the frame links follow their props', () => {
    const view = render(SignUp, {
      props: { signInHref: '/app/auth/sign-in', homeHref: '/', docsHref: '/guides' }
    })
    expect(view.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe(
      '/app/auth/sign-in'
    )
    expect(view.getByRole('link', { name: 'Documentation' }).getAttribute('href')).toBe('/guides')
  })

  it('SignUp: the provider buttons emit provider-click', async () => {
    const view = render(SignUp)
    await fireEvent.click(view.getByRole('button', { name: 'Continue with Google' }))
    await fireEvent.click(view.getByRole('button', { name: 'Continue with GitHub' }))
    const emitted = view.emitted<unknown[]>('provider-click') ?? []
    expect(emitted.map(([event, provider]) => [event instanceof MouseEvent, provider])).toEqual([
      [true, 'google'],
      [true, 'github']
    ])
  })

  it('CheckInbox: Resend email sends another link', async () => {
    const view = render(CheckInbox)
    await fireEvent.click(view.getByRole('button', { name: 'Resend email' }))
    expect(view.emitted<unknown[]>('resend')?.[0]?.[1]).toBe('jane.doe@example.com')
    await view.rerender({ loading: true })
    await view.rerender({ loading: false })
    await waitFor(() =>
      expect(view.getByText('We sent another link to jane.doe@example.com.')).toBeTruthy()
    )
  })

  it('CheckInbox: a failed resend says so with Try again and never claims the link was sent', async () => {
    const view = render(CheckInbox)
    await fireEvent.click(view.getByRole('button', { name: 'Resend email' }))
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'server-error' })
    expect(await view.findByText(/No verification link was sent/)).toBeTruthy()
    expect(view.queryByText(/We sent another link/)).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('resend')).toHaveLength(2)
    await view.rerender({ loading: true, error: '' })
    await view.rerender({ loading: false })
    expect(await view.findByText(/We sent another link/)).toBeTruthy()
  })

  it('CheckInbox: names the address it is given and links back to sign in', () => {
    const view = render(CheckInbox, {
      props: { email: 'sam.lee@example.com', signInHref: '/app/auth/sign-in' }
    })
    expect(view.getByText(/verification link to sam\.lee@example\.com/)).toBeTruthy()
    expect(view.getByRole('link', { name: 'Return to sign in' }).getAttribute('href')).toBe(
      '/app/auth/sign-in'
    )
  })
})

describe('auth/auth-sign-in#PersonalToken', () => {
  const VALID = 'azion0123456789abcdef0123456789abcdef'

  it('labels the token field, hides it by default and links to where tokens are made', async () => {
    const view = render(PersonalToken)
    const input = view.getByLabelText(/^Personal token\b/) as HTMLInputElement

    expect(input.tagName).toBe('INPUT')
    expect(input.type).toBe('password')
    expect(input.getAttribute('autocomplete')).toBe('off')
    await fireEvent.click(view.getByRole('button', { name: 'Show password' }))
    expect(input.type).toBe('text')
    const link = view.getByRole('link', { name: /^How to create a personal token/ })
    expect(link.textContent?.replace('\u2060', '')).toContain(
      'How to create a personal token (opens in a new tab)'
    )
    expect(link.getAttribute('href')).toContain('azion.com')
    await expectNoA11yViolations(view.container)
  })

  it('asks for a token on an empty submit and emits nothing', async () => {
    const view = render(PersonalToken)

    await fireEvent.click(view.getByRole('button', { name: 'Sign in' }))

    expect(view.getByText('Paste your personal token.')).toBeTruthy()
    expect(view.getByLabelText(/^Personal token/).getAttribute('aria-invalid')).toBe('true')
    expect(view.emitted()['sign-in']).toBeUndefined()
  })

  it('takes its copy from labels, key by key, over the English defaults', async () => {
    const view = render(TokenSignIn, {
      props: { labels: { signIn: 'Entrar', tokenRequired: 'Cole seu token pessoal.' } }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Entrar' }))
    expect(view.getByText('Cole seu token pessoal.')).toBeTruthy()
    expect(view.getByText('Remember for this tab')).toBeTruthy()
  })

  it('emits any well-formed token, short or all nines, and fakes no answer', async () => {
    const view = render(TokenSignIn)

    await fireEvent.update(view.getByLabelText(/^Personal token\b/), '  short-token  ')
    await fireEvent.click(view.getByRole('button', { name: 'Sign in' }))
    await fireEvent.update(view.getByLabelText(/^Personal token\b/), '999999')
    await fireEvent.click(view.getByRole('button', { name: 'Sign in' }))

    const calls = view.emitted()['sign-in'] as [Event, string][]
    expect(calls).toHaveLength(2)
    expect(calls[0][0]).toBeInstanceOf(Event)
    expect(calls.map(([, token]) => token)).toEqual(['short-token', '999999'])
    expect(view.container.textContent).not.toMatch(/did not accept|could not reach/)
  })

  it('locks the field and spins Sign in while loading, then shows the rejection the app answers', async () => {
    const view = render(TokenSignIn, { props: { loading: true } })
    expect(view.getByRole('form').getAttribute('aria-busy')).toBe('true')
    expect(view.getByLabelText(/^Personal token\b/).matches(':disabled')).toBe(true)

    await view.rerender({ loading: false, error: 'rejected' })
    await waitFor(() => expect(view.getByText(/Azion did not accept this token/)).toBeTruthy())
    expect((view.getByLabelText(/^Personal token\b/) as HTMLInputElement).value).toBe('')
    expect(view.getByLabelText(/^Personal token\b/).getAttribute('aria-invalid')).toBe('true')
    expect(view.container.querySelector('[data-testid="alert"]')).toBeNull()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it.each([
    ['rate-limited', /limiting requests/],
    ['unreachable', /could not reach Azion/],
    ['The API answered 502.', /The API answered 502\./]
  ])('keeps the entry and re-sends it from Try again on %s', async (error, copy) => {
    const view = render(TokenSignIn)
    await fireEvent.update(view.getByLabelText(/^Personal token\b/), VALID)
    await view.rerender({ error })

    expect(view.getByText(copy)).toBeTruthy()
    expect((view.getByLabelText(/^Personal token\b/) as HTMLInputElement).value).toBe(VALID)
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    const calls = view.emitted()['sign-in'] as [Event, string][]
    expect(calls.at(-1)?.[1]).toBe(VALID)
  })

  it('Remember for this tab is off by default and only reports the choice', async () => {
    const stored = JSON.stringify({ ...sessionStorage })
    const view = render(TokenSignIn)
    const remember = view.getByRole('checkbox', { name: 'Remember for this tab' })

    expect(
      (remember as HTMLInputElement).checked ?? remember.getAttribute('aria-checked')
    ).toBeFalsy()
    await fireEvent.click(remember)
    expect(view.emitted()['update:remember']).toEqual([[true]])
    expect(JSON.stringify({ ...sessionStorage })).toBe(stored)
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('rejected token: opens on the rejection with the field focused', async () => {
    const view = render(TokenSignIn, { props: { error: 'rejected' } })

    expect(view.getByText(/Azion did not accept this token/)).toBeTruthy()
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByLabelText(/^Personal token\b/))
    )
    await expectNoA11yViolations(view.container)
  })

  it('no-access token: asks for a token with access and focuses the empty field', async () => {
    const view = render(TokenSignIn, { props: { error: 'no-access' } })

    expect(view.getByText(/valid but cannot read what this app needs/)).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByLabelText(/^Personal token\b/))
    )
    await expectNoA11yViolations(view.container)
  })
})

describe('auth/auth-sign-in failures with their own copy', () => {
  it('locked: says how to unlock the account and offers no Try again', () => {
    const view = render(Login, { props: { ...PASSWORD_STEP, error: 'locked' } })
    expect(view.getByText(/This account is locked after too many failed sign-ins/)).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
    expect(view.getByRole('button', { name: 'Forgot your password?' })).toBeTruthy()
  })

  it('rate-limited: a warning with Try again that re-sends the kept credentials', async () => {
    const view = render(Login, { props: { ...PASSWORD_STEP, error: 'rate-limited' } })
    expect(view.getByText(/Too many sign-in attempts from this browser/)).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('submit')?.[0]?.[1]).toEqual(PASSWORD_STEP.defaultValues)
  })

  it('shows the expired reset link notice', () => {
    const view = render(Login, { props: { step: 'reset', notice: 'link-expired' } })
    expect(view.getByText(/This reset link expired or was already used/)).toBeTruthy()
  })

  it('LinkExpired: the reset step with a warning notice and an empty email field', async () => {
    const view = render(LinkExpired)
    expect(view.getByRole('heading', { level: 1, name: 'Reset your password' })).toBeTruthy()
    const notice = view
      .getAllByRole('alert')
      .find((alert) => alert.textContent?.includes('This reset link expired or was already used'))
    expect(notice?.getAttribute('data-severity')).toBe('warning')
    expect(within(notice as HTMLElement).queryByRole('button', { name: 'Try again' })).toBeNull()
    const email = view.getByLabelText(/^Email\b/) as HTMLInputElement
    expect(email.value).toBe('')
    await expectNoA11yViolations(view.container)
  })
})

describe('auth/auth-sign-in#Invite', () => {
  const invitation = {
    organization: 'Acme',
    inviter: 'Alex Morgan',
    email: 'sam.lee@example.com',
    role: 'Developer',
    expired: false
  }

  it('names the account, who invited which address and the role, with the address read-only', async () => {
    const view = render(Invite)
    expect(view.getByRole('heading', { level: 1, name: 'Join Acme on Azion' })).toBeTruthy()
    expect(
      view.getByText('Alex Morgan invited sam.lee@example.com to the Acme account as Developer.')
    ).toBeTruthy()
    const email = view.getByLabelText(/^Email\b/) as HTMLInputElement
    expect(email.value).toBe('sam.lee@example.com')
    expect(email.readOnly).toBe(true)
    expect(email.getAttribute('autocomplete')).toBe('username')
    await waitFor(() => {
      const ids = (email.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)
      expect(ids.map((id) => document.getElementById(id)?.textContent?.trim())).toContain(
        'The invitation was sent to this address. You sign in with it.'
      )
    })
    expect(view.getByLabelText(/^Password\b/).getAttribute('autocomplete')).toBe('new-password')
    expect(view.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/login')
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Full name\b/)))
    await expectNoA11yViolations(view.container)
  })

  it('says the invitation was not found when the app passes none', async () => {
    const view = render(AcceptInvite)
    expect(view.getByRole('heading', { level: 1, name: 'Invitation not found' })).toBeTruthy()
    expect(view.getByRole('link', { name: 'Return to sign in' }).getAttribute('href')).toBe(
      '/login'
    )
    expect(view.container.querySelector('form')).toBeNull()
    expect(view.container.textContent).not.toMatch(/Acme|example\.com/)
    await expectNoA11yViolations(view.container)
  })

  it('asks for a name and a strong password on submit and emits nothing', async () => {
    const view = render(AcceptInvite, { props: { invitation } })
    await fireEvent.click(view.getByRole('button', { name: 'Accept invitation' }))
    expect(view.getByText('Enter your full name.')).toBeTruthy()
    expect(view.getByText('Enter a password.')).toBeTruthy()
    expect(view.getByLabelText(/^Full name\b/).getAttribute('aria-invalid')).toBe('true')
    await fireEvent.update(view.getByLabelText(/^Full name\b/), 'Sam Lee')
    expect(view.queryByText('Enter your full name.')).toBeNull()
    await fireEvent.update(view.getByLabelText(/^Password\b/), 'short')
    await fireEvent.click(view.getByRole('button', { name: 'Accept invitation' }))
    expect(view.getByText('Password does not meet requirements.')).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Password\b/)))
    expect(view.emitted('accept')).toBeUndefined()
  })

  it('emits accept with the trimmed name and the password, and follows the request state', async () => {
    const view = render(AcceptInvite, { props: { invitation } })
    await fireEvent.update(view.getByLabelText(/^Full name\b/), '  Sam Lee ')
    await fireEvent.update(view.getByLabelText(/^Password\b/), 'Correct-horse-9!')
    await fireEvent.click(view.getByRole('button', { name: 'Accept invitation' }))
    const [event, values] = view.emitted<unknown[]>('accept')?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({ name: 'Sam Lee', password: 'Correct-horse-9!' })
    await view.rerender({ loading: true })
    expect(view.container.querySelector('form')?.getAttribute('aria-busy')).toBe('true')
    expect((view.container.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true)
    await view.rerender({ loading: false, error: 'We could not create your user.' })
    expect(view.getByText('We could not create your user.')).toBeTruthy()
    expect((view.getByLabelText(/^Full name\b/) as HTMLInputElement).value).toBe('  Sam Lee ')
    const retry = view.getByRole('button', { name: 'Try again' })
    retry.focus()
    await fireEvent.click(retry)
    expect(view.emitted<unknown[]>('accept')?.[1]?.[1]).toEqual({
      name: 'Sam Lee',
      password: 'Correct-horse-9!'
    })
    await view.rerender({ loading: true })
    expect(view.getByRole('button', { name: 'Try again' })).toBe(retry)
    expect(document.activeElement).toBe(retry)
    await view.rerender({ loading: false, error: '' })
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  it('InviteExpired: no form, says who to ask and offers Return to sign in', async () => {
    const view = render(InviteExpired)
    expect(view.container.querySelector('form')).toBeNull()
    expect(
      view.getByText(
        'This invitation expired. Ask Alex Morgan to send a new one to priya.patel@example.com, then open the new link.'
      )
    ).toBeTruthy()
    expect(view.getByRole('link', { name: 'Return to sign in' }).getAttribute('href')).toBe(
      '/login'
    )
    expect(view.queryByText('Already have an account?')).toBeNull()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('takes its copy from labels and from the Azion UI locale', () => {
    const reworded = render(AcceptInvite, {
      props: {
        invitation,
        labels: {
          accept: 'Join Acme',
          name: 'Your name',
          title: 'Welcome to {organization}',
          documentation: 'Guides',
          privacy: 'privacy notice'
        }
      }
    })
    expect(reworded.getByRole('button', { name: 'Join Acme' })).toBeTruthy()
    expect(reworded.getByLabelText(/^Your name\b/)).toBeTruthy()
    expect(reworded.getByRole('heading', { level: 1, name: 'Welcome to Acme' })).toBeTruthy()
    expect(reworded.getByText('Guides')).toBeTruthy()
    expect(reworded.getByRole('link', { name: /privacy notice/ })).toBeTruthy()
    reworded.unmount()
    const translated = render(
      defineComponent({
        setup: () => () =>
          h(ConfigProvider, { locale: 'pt-BR', catalogs: { 'pt-BR': ptBR } }, () =>
            h(AcceptInvite, { invitation })
          )
      })
    )
    expect(
      translated.getByRole('heading', { level: 1, name: 'Junte-se à conta Acme na Azion' })
    ).toBeTruthy()
    expect(translated.getByRole('button', { name: 'Aceitar convite' })).toBeTruthy()
    expect(translated.getByLabelText(/^Nome completo\b/)).toBeTruthy()
  })

  it.each([
    ['pt', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    ['pt-br', 'pt-BR'],
    ['es-MX', 'es'],
    ['fr', 'en']
  ])('reads the copy of %s from the %s messages', (tag, messages) => {
    expect(resolveSignInCopy(tag)).toBe(resolveSignInCopy(messages))
    expect(resolveInviteCopy(tag)).toBe(resolveInviteCopy(messages))
    if (messages !== 'en') expect(resolveSignInCopy(tag)).not.toBe(resolveSignInCopy('en'))
  })
})

describe('auth/auth-sign-in cards with no data', () => {
  it('the consent card says the request was not found', () => {
    const view = render(OauthConsentCard)
    expect(view.getByRole('heading', { name: 'Authorization request not found' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Allow' })).toBeNull()
    expect(view.container.textContent).not.toMatch(/Acme|example\.com/)
  })

  it('the device card opens on the code field and hands the code to the app', async () => {
    const view = render(DeviceAuthorizationCard)
    expect(view.getByRole('heading', { name: 'Connect a device' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Confirm' })).toBeNull()
    await typeCode(view.getByLabelText('Device code'), 'KXPQ7R2M')
    expect(view.emitted<[Event, string]>('verify')[0][1]).toBe('KXPQ7R2M')
    expect(view.container.textContent).not.toMatch(/Acme|example\.com/)
  })

  it('the code card names no account', () => {
    const view = render(MfaCodeCard)
    expect(view.getByText('The 6-digit code your authenticator app shows.')).toBeTruthy()
  })

  it('the setup card shows no key it did not get, and continues when there are no codes', async () => {
    const view = render(MfaSetupCard)
    expect(view.getByText(/We could not load the setup key/)).toBeTruthy()
    expect(view.queryByRole('img', { name: /QR code/ })).toBeNull()
    await view.rerender({ verified: true })
    expect(view.queryByText('Save your recovery codes')).toBeNull()
    expect(view.getByRole('link', { name: 'Continue to Console' })).toBeTruthy()
  })

  it('Check your inbox names no address when it gets none', () => {
    const view = render(CheckInbox, { props: { email: '' } })
    expect(view.getByText(/We sent you a verification link/)).toBeTruthy()
    expect(view.container.textContent).not.toMatch(/example\.com/)
  })
})
