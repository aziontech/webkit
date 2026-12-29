# AuthSignIn

Sign in, sign up, reset password and check your inbox share one card: every step (`email`, `password`, `reset`, `sent`, `new-password`) swaps its contents in place. A credential the user retypes (password, MFA code, token) takes its error on its own field; every other server answer, success included, lands in one `Alert` in the card. The app routes the page outside `ConsoleLayout`, never into its default slot.

## When to use

- `/login`, `/signup`, `/signup/verify`, the reset-password link from the inbox, and any signed-out credential step (sign in, MFA, set a new password).
- Re-entry after an expired session: the password step, address filled.
- OAuth authorize (`OauthConsent`): the person allows or denies the scopes a third-party app asks for on the signed-in account.
- Device and CLI sign-in (`DeviceAuthorization`): the person confirms the code a terminal or a browserless device printed.
- An app without accounts that calls the Azion API with the person's personal token (PersonalToken): an internal console, dashboard or storage browser.
- The page an invite link opens (Invite): the invitee sets a name and password and joins the account.

## When not to use

- First-run steps after the account exists (profile, plan, organization): `account/account-onboarding-form`.
- Changing a signed-in user's password or email: `settings/settings-form` (Profile).
- Signing out an expired session over a console page: the shell wire is `state/state-page-skeleton` (Session); this block is where it lands.
- Any signed-in form: `state/state-form-validation` for the submit states, `settings/settings-form` for settings.
- Listing or revoking authorized apps: a settings table.
- Sending or listing invitations: `account/account-users` (its invite drawer); this block is the screen the link opens.

## Building blocks

### A. Signed-out bar — `AppHeader` (required)

The bar above the card, labelled `aria-label="Console"`. Brand on the start side, one Documentation button on the end side, the middle empty. It is the same bar on every step so the user knows they are still in the same flow. Shared anatomy with `top-bar/top-bar-auth`.

### B. Product mark — `Brand` (required)

`variant="default"`, `size="small"`, inside `AppHeader.Brand` with `href` set to the home route and `aria-label="Azion home"`, so the brand renders as the link and owns the focus ring.

### C. Actions — `Button` (required)

Three roles, never more on one step:

- **Documentation** in the bar: `variant="outline"`, `size="medium"`, the only way out that needs no account.
- **Continue with Google / GitHub** on the email step: `variant="outline"`, `size="large"`, full width, `type="button"` so they never submit the form.
- **The primary action** at the foot of the card, `type="submit"`, full width, `size="large"`. Its label follows the step: `Continue with email`, `Sign in`, `Send reset link`, `Reset password`. On the `sent` step it drops to `variant="secondary"` with `Return to sign in`, because nothing is left to submit.

### D. The card — `Card`, `Link` (required)

One `Card` with `:padded="false"`, capped at `max-w-(--container-sm)` and centred in the column. It holds the `<form novalidate>`, its heading (`PageHeader`, `size="large"`: the `h1` at 18px plus a muted lead), the notice slot, the step body inside one `fieldset` and the primary action. Prompts that are not part of the form (Don't have an account? Sign up, the terms line) sit under the card, outside it; their links are `Link inline`, so they take the size of the sentence and keep the underline.

### E. Card notice — `Alert` (conditional)

The one place for every outcome no field can fix. It sits under the card heading and above the fields, always `size="small"`, always in the same slot:

- **Session expired** (primary, `SessionExpired`): `severity="info"`, clears on the next action. Only for a person who had a session that ended: a 401 to a request that carried their token, or a server that reports the session cookie it received as ended. A first visit, or a cold load with no credential, opens the card with no notice.
- **503** (`error="service-unavailable"`) and **no response** (`error="timeout"`): `warning`, with **Try again** in the `#actions` slot. Severity follows certainty: a timeout is an unknown.
- **429** (`error="rate-limited"`): `warning`, with **Try again**: the credentials are kept and the same request works after a minute.
- **Locked account** (`error="locked"`): `danger`, no Try again, because retrying cannot work; the message says the two ways out (reset the password, or wait 30 minutes).
- **Expired reset link** (`LinkExpired`, `link-expired` notice): `warning` on the reset step, asking for the email so a new link goes out.
- **500** (`ServerError`): `danger`, with **Try again**. Tied to no field, so where the console would toast, the card keeps it.
- **409** (`error="email-taken"` on sign up): no error on screen. The card answers with the same `success` Check your inbox notice as a new sign-up, so the form never tells anyone which addresses have an account (account enumeration); the server emails the owner how to sign in or reset the password.
- **Success** (signed in, account created, password updated, link resent): `success`, no action. Sign up reads `Check your inbox at jane.doe@example.com to finish.`, and how to sign in when the address already has an account. A resent link is confirmed only when `loading` ends with no `error` (with no `loading` at all, right after `resend`).

Put the copy in the default slot when it carries links; animate the entrance on a wrapper, not on the `Alert` itself.

A **401** (`IncorrectCredentials`) is not a notice: it goes on the password field, the one field of the password step and the one the user acts on. The password is cleared, the field turns `invalid` with `Incorrect email or password. Check both and try again.` in its `Field.Error`, and it takes focus; no `Alert` shows. The words never say which half was wrong, so the form tells nobody which addresses have an account.

### F. Social divider — `Separator` (email step only)

`<Separator label="or" />` between the social buttons and the email field. Only on the email step; no other separator in the card.

### G. Field label — `Field`, `Field.Label` (required)

A `Field.Label` over each input, inside the input's `Field`: `Email`, `Password`, `New password`, `Confirm password`. Every field on these screens is required; the `Field` is `required` from the first render, so the label shows the Required marker before any submit.

### H. Email — `Input` (required)

`type="email"`, `size="large"`, full width, with a `name`. Sign in uses `autocomplete="username"` so password managers pair it with the password step; the reset step uses `autocomplete="email"`; sign up uses `autocomplete="email"` too. It is `required` from the start; empty or malformed on submit takes `invalid`, and the error clears as the user types.

### I. Field message — `FieldError` (conditional)

Shows only after the primary action, under the email input, with a message that says what to enter: `Enter your email address.` when the value is empty, `Enter a valid email address.` when it is malformed. It is client-side validation (row 1 of `skills/azion-ui-errors`); it never goes in the `Alert`. Linked from the input with `aria-describedby`.

### J. Step hint — `Tooltip` (password and reset steps)

Names the icon-only back control: `Change email` on the password step, `Back to sign in` on the reset step.

### K. Back control — `IconButton` (password and reset steps)

`az az-chevron-left`, `variant="outline"`, `size="small"`, with an `aria-label` equal to its tooltip. On the password step it sits beside the email being used, so the user can see and change which account they are signing in to; going back clears the password.

### L. Password field — `Field` (password and new-password steps)

Wraps each `PasswordInput` with its `required` / `invalid` state and a `Field.Error` that holds the error. On the new-password step it also wraps the requirements list.

### M. Password — `PasswordInput` (password and new-password steps)

`autocomplete="current-password"` on sign in, `autocomplete="new-password"` on reset and sign up. Placeholders describe the expected value (`Type your password`, `Enter a new password`, `Repeat the new password`). `Forgot your password?` is a `Button` with `variant="link"` under the sign-in password (an in-page action, so never an anchor to `#`); it carries the email into the reset step. `Resend email` and `Set a new password` on the sent step are link buttons too.

### N. Password rules — `PasswordRequirements` (new-password step, sign up)

Live checklist bound to the new password (`:value`), driven by `DEFAULT_PASSWORD_REQUIREMENTS`. The same list validates on submit, so a password that fails it reads `Password does not meet requirements.`

### O. Last Used — `Tag` (email step only)

`severity="info"`, `size="small"`, `Last Used`, pinned to the top-end corner of the button of the method this browser signed in with last time: the `lastUsed` prop (`email`, `google` or `github`). Empty by default, so a first-time visitor sees no tag; the app sets it only from what it stored at the last sign-in. Decorative help, never a status.

### P. Card heading — `PageHeader` (required)

`size="large"` (an 18px title, bigger than a console page title because the card is the whole screen), the step's title and its lead (`Welcome back` / `Sign in to your account.`). The same part on every screen of the block, primary and variants, so the card always opens on one `h1`.

### Q. Provider placeholder — `Skeleton` (while `providersLoading`)

Two bars of the provider buttons' height (`height="2.5rem"`) in a `role="status"` region named `Preparing sign-in providers`, in place of Google and GitHub over the `or` divider. The email field stays usable.

### R. Personal token — `PasswordInput` (PersonalToken)

For an app that signs in with an Azion personal token instead of an account. The card is its own file, `token-sign-in.vue`, and the PersonalToken variant renders it. One `Field` labelled `Personal token` over a `PasswordInput` with `monospace`, `autocomplete="off"`, `spellcheck="false"` and the show and hide toggle it ships, a `Field.Description` that links to how a token is created (a real Azion documentation link, `target="_blank"`), and a `Field.Error` for the client checks: empty (`Paste your personal token.`) and inner spaces (`A token has no spaces. Copy it again from Personal Tokens.`). Under it a `Checkbox` `Remember for this tab`, off by default. The card has no Google or GitHub buttons and no steps.

The card checks nothing against the API itself: it emits `sign-in` with `(event, token)`, the token trimmed, and the app answers with `loading` and then `error`. It stores nothing: the `remember` model only tells the app where to keep the token (on: `sessionStorage`, which lasts while the tab is open; off: memory, gone on reload; never `localStorage`; a cookie only when the app's own server holds the session and the browser never holds the Azion token, as `skills/azion-ui-azion-api` describes). Attaching it to requests is the app's job; see `skills/azion-ui-azion-api`. `rejected` (401) and `no-access` (403) go on the field: it is cleared, turns `invalid` with the reason in its `Field.Error` and takes focus, with no notice and no action; `rate-limited` (429) and `unreachable` (no answer) are warning notices with Try again and the entry kept; any other text is a danger notice with Try again.

### S. Invitation — `Input`, `PasswordInput` (Invite and InviteExpired)

The page an invite link opens. The screen is its own file, `accept-invite.vue`, with the card in `parts/accept-invite-card.vue`; the two variants render it with props. The heading names the account (`Join Acme on Azion`) and its lead says who invited which address with which role. The form holds three fields: the invited address in a read-only `Input` with `autocomplete="username"`, so a password manager files the new password under the right account, and a `Field.Description` that says the invitation went to that address (a read-only field keeps the editable look, so its description says why it cannot change); `Full name` (`autocomplete="name"`); and a new password in the shared password field with `PasswordRequirements` (`autocomplete="new-password"`). Both editable fields are required and checked on Accept invitation only. Under the card sits the Already have an account? Sign in prompt and the terms line.

The card checks nothing against a server: it emits `accept` with `(event, { name, password })`, the name trimmed, and the app answers with `loading`, then either navigates or sets `error` (any text, a danger notice with Try again that re-sends the same values). An expired invitation (`invitation.expired`) shows no form: a warning notice names who sent the invitation and to which address, so the person knows who to ask for a new link, and Return to sign in is the only action; the footer prompt is hidden.

## Data

The block takes its starting values and the request state through props and emits every action; it fetches nothing and fakes no answer. `SignInProps`, `SignInValues`, `SignInStep`, `SignInMethod`, `SignInFailure` and `SignInNoticeKind` are exported from `auth-sign-in.vue`. The card keeps its own draft (the email, the password, the reset fields) and sends it with `submit`; the outcome comes back as `loading`, then `error` or `notice`. It has no sample records of its own: the variants pass the props of each state, and `sample.ts` holds the account, apps, codes and invitations they show. PersonalToken renders its own card, `token-sign-in.vue` (listed in `files`), not the primary: it takes no account fields, and its contract is below the primary's.

| Prop                                                             | Type                    | What it does                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `step` (`v-model:step`)                                          | `SignInStep`            | The step the card shows, `email` by default. The card moves itself between email, password, reset, sent and new-password; bind it to move it from the page (after `password-reset`, set it to `password`).                                                                                         |
| `defaultValues`                                                  | `Partial<SignInValues>` | The email (and, to repeat a request, the password) the fields open on, such as the address of an expired session.                                                                                                                                                                                  |
| `loading`                                                        | `boolean`               | A request is in flight: the step's fieldset disables, the form is `aria-busy` and the primary `Button` (and Try again) spin.                                                                                                                                                                       |
| `error`                                                          | `string`                | Why the request failed. `bad-credentials` (401) puts its message on the password field; `service-unavailable` (503), `server-error` (500), `timeout`, `rate-limited` (429) and `locked` carry their own copy, severity and Try again rule; any other text shows as a danger notice with Try again. |
| `notice`                                                         | `string`                | A non-error outcome: `session-expired`, `signed-in`, `password-updated` or `link-expired` (a reset link that expired), or any text as an info notice.                                                                                                                                              |
| `providersLoading`                                               | `boolean`               | The identity providers are still loading; two `Skeleton` bars hold the place of Google and GitHub.                                                                                                                                                                                                 |
| `lastUsed`                                                       | `SignInMethod \| ''`    | The method this browser signed in with last time (`email`, `google` or `github`); its button carries the `Last Used` tag. Empty by default: no tag.                                                                                                                                                |
| `homeHref`, `docsHref`, `signUpHref`, `termsHref`, `privacyHref` | `string`                | Where the product mark, Documentation, Sign up and the two terms links lead.                                                                                                                                                                                                                       |
| `autofocus`                                                      | `boolean`               | Focus the step's field when the screen mounts; turn off when the screen is embedded in a longer page.                                                                                                                                                                                              |
| `labels`                                                         | `SignInLabels`          | Copy that replaces the English defaults, key by key.                                                                                                                                                                                                                                               |

| Event            | Payload                         | When                                                                                                         |
| ---------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `provider-click` | `(event, 'google' \| 'github')` | Continue with Google or Continue with GitHub.                                                                |
| `continue`       | `(event, email)`                | Continue with email passed validation; the card moves to the password step.                                  |
| `submit`         | `(event, { email, password })`  | Sign in passed validation, or Try again in the notice re-sends the same credentials.                         |
| `reset-request`  | `(event, email)`                | Send reset link passed validation; the card moves to Check your inbox.                                       |
| `resend`         | `(event, email)`                | Resend email on the sent step; the card confirms the new link.                                               |
| `password-reset` | `(event, password)`             | Reset password passed validation; set `step` to `password` and `notice` to `password-updated` when it lands. |

The token card, `token-sign-in.vue` (`TokenSignInProps` and `TokenSignInFailure` are exported from it):

| Prop                            | Type      | What it does                                                                                                                                                                                                                        |
| ------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `loading`                       | `boolean` | The token is being checked: the fieldset disables, the form is `aria-busy` and Sign in spins.                                                                                                                                       |
| `error`                         | `string`  | Why the check failed. `rejected` (401) and `no-access` (403) show their reason on the field; `rate-limited` (429) and `unreachable` carry their own copy, severity and Try again; any other text is a danger notice with Try again. |
| `remember` (`v-model:remember`) | `boolean` | Remember for this tab, `false` by default. The block stores nothing; the app reads it to choose `sessionStorage` over memory.                                                                                                       |
| `homeHref`, `docsHref`          | `string`  | Where the product mark and Documentation lead.                                                                                                                                                                                      |

| Event             | Payload          | When                                                                                  |
| ----------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `sign-in`         | `(event, token)` | Sign in passed the client checks, or Try again in the notice re-sends the kept token. |
| `update:remember` | `(value)`        | Remember for this tab changed.                                                        |

The invite screen, `accept-invite.vue` (`AcceptInviteProps` and `AcceptInviteLabels` are exported from it; `AuthInvitation` and `AcceptInviteValues` from `parts/accept-invite-card.vue`). `sample.ts` holds the two invitations the variants show, `sampleInvitation` and `expiredInvitation`:

| Prop                                                             | Type                 | What it does                                                                                                                                                                                                             |
| ---------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `invitation`                                                     | `AuthInvitation`     | The invitation the link resolved to: `organization`, `inviter`, `email`, `role` and `expired`; left out, the screen says the invitation was not found and offers Return to sign in. Resolving the link is the app's job. |
| `loading`                                                        | `boolean`            | Accepting is in flight: the fieldset disables, the form is `aria-busy` and Accept invitation spins.                                                                                                                      |
| `error`                                                          | `string`             | Why accepting failed, as a danger notice with Try again; the name and password are kept.                                                                                                                                 |
| `homeHref`, `docsHref`, `signInHref`, `termsHref`, `privacyHref` | `string`             | Where the product mark, Documentation, Sign in (and Return to sign in) and the two terms links lead.                                                                                                                     |
| `labels`                                                         | `AcceptInviteLabels` | Copy that replaces the locale's defaults, key by key, the frame and terms strings included.                                                                                                                              |

| Event    | Payload                       | When                                                                                      |
| -------- | ----------------------------- | ----------------------------------------------------------------------------------------- |
| `accept` | `(event, { name, password })` | Accept invitation passed validation, or Try again in the notice re-sends the same values. |

```vue
<script setup lang="ts">
  import { computed, ref, watchEffect } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { invitations } from '@/api'
  import AcceptInvite from './auth-sign-in-accept-invite.vue'
  import type { AcceptInviteValues } from './auth-sign-in-accept-invite-card.vue'

  const route = useRoute()
  const router = useRouter()
  const invitation = computed(() => invitations.find(String(route.params.token)))
  watchEffect(() => {
    if (!invitation.value) router.replace('/login')
  })
  const loading = ref(false)
  const error = ref('')

  const accept = async (_event: Event, values: AcceptInviteValues) => {
    loading.value = true
    error.value = ''
    try {
      await invitations.accept(String(route.params.token), values)
      router.push('/')
    } catch {
      error.value = 'We could not create your user. Your entries are kept; retry in a moment.'
    } finally {
      loading.value = false
    }
  }
</script>

<template>
  <AcceptInvite
    v-if="invitation"
    :invitation="invitation"
    :loading="loading"
    :error="error"
    sign-in-href="/login"
    @accept="accept"
  />
</template>
```

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { session } from '@/api'
  import TokenSignIn from './auth-sign-in-token-sign-in.vue'

  const loading = ref(false)
  const error = ref('')
  const remember = ref(false)

  const signIn = async (_event: Event, token: string) => {
    loading.value = true
    error.value = ''
    const response = await fetch('/azion-api/v4/workspace/applications?page_size=1', {
      headers: { Authorization: `Token ${token}` }
    }).catch(() => null)
    loading.value = false
    if (!response) error.value = 'unreachable'
    else if (response.status === 401) error.value = 'rejected'
    else if (response.status === 403) error.value = 'no-access'
    else if (response.status === 429) error.value = 'rate-limited'
    else if (response.ok) session.start(token, remember.value ? sessionStorage : null)
    else error.value = 'Azion answered with an error. Try again in a moment.'
  }
</script>

<template>
  <TokenSignIn
    v-model:remember="remember"
    :loading="loading"
    :error="error"
    @sign-in="signIn"
  />
</template>
```

Multi-factor authentication: the MfaCode and MfaSetup cards are the parts `parts/mfa-code-card.vue` and `parts/mfa-setup-card.vue`, which the app renders for its MFA routes inside the sign-in frame, as their variants do; the primary does not show them. Each emits the code and takes the answer through props; it checks nothing on its own. Always pass `account`, `setupKey` and `recoveryCodes`: with no account the help names none, with no setup key the setup card says it could not be loaded and shows no code to scan, and with no recovery codes it goes straight to Continue.

| Prop / event       | Type                                                                      | What it does                                                                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `account`          | `string`                                                                  | The account the code is for, in the help text (and, on setup, the QR code's name and the `otpauth://` URI).                                                                                       |
| `setupKey`         | `string`                                                                  | MfaSetupCard only: the secret the API returns, shown as the setup key and encoded in the QR code.                                                                                                 |
| `recoveryCodes`    | `string[]`                                                                | MfaSetupCard only: the one-time recovery codes the API issues once the code is accepted, listed with Download and Copy.                                                                           |
| `otherAccountHref` | `string`                                                                  | MfaCodeCard only: where Sign in with another account leads (default `/login`).                                                                                                                    |
| `continueHref`     | `string`                                                                  | MfaSetupCard only: where Continue to Console leads (default `/home`).                                                                                                                             |
| `loading`          | `boolean`                                                                 | The app is checking the code: the field locks and the button spins.                                                                                                                               |
| `error`            | `string`                                                                  | The app's answer once `loading` ends: `rejected` clears the field and shows its reason on it, `unreachable` is a warning notice with Try again, any other text is a danger notice with Try again. |
| `verified`         | `boolean`                                                                 | The app accepted the code: MfaCodeCard shows Signed in and locks (the app routes on), MfaSetupCard moves on to the recovery codes.                                                                |
| `verify` (event)   | `(event, { code, type })` on MfaCodeCard, `(event, code)` on MfaSetupCard | A full code was entered or the button pressed. `type` is `app` or `recovery`.                                                                                                                     |

```vue
<MfaCodeCard
  :account="challenge.email"
  other-account-href="/sign-in"
  :loading="checking"
  :error="mfaError"
  :verified="verified"
  @verify="(_event, { code, type }) => checkCode(code, type)"
/>
```

To go live, render the block from the route that owns the session and pass what the request returns. Clear `error` when a new request starts, so the same failure shows again:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { session } from '@/api'
  import AuthSignIn, { type SignInValues } from './auth-sign-in.vue'

  const router = useRouter()

  const loading = ref(false)
  const error = ref('')

  const signIn = async (_event: Event, values: SignInValues) => {
    loading.value = true
    error.value = ''
    try {
      await session.signIn(values)
      router.push('/')
    } catch (failure) {
      const { status } = failure as { status?: number }
      error.value = status === 401 ? 'bad-credentials' : 'server-error'
    } finally {
      loading.value = false
    }
  }
</script>

<template>
  <AuthSignIn
    :loading="loading"
    :error="error"
    @submit="signIn"
  />
</template>
```

## Do

- One card and one notice slot for the whole flow: swap the step body, not the page; a new outcome replaces the notice.
- Validate on submit; clear a field's error as the user types.
- Carry the email between steps (sign in to reset and back).
- Keep the credentials after a 503, a 500 or a timeout; Try again re-sends the request that failed (the provider, Continue, Sign in, the reset link, Resend email or the new password), whatever step the card shows, and keeps focus while it runs.
- While a request is in flight: the primary `Button` `loading`, the step's `fieldset` disabled, the form `aria-busy`; release the lock on every outcome so Try again can run again.
- Motion: `animate-page-enter motion-reduce:animate-none` once on mount, on the `main` content zone, never the header; a step change through a Vue `Transition` (`mode="out-in"`, `animate-content-enter`, no `appear`); a `ResizeObserver` on the form sets the wrapper height, eased with `transition-all duration-moderate-02 ease-productive-entrance`, clipped only while it moves.
- While the identity providers load, two `Skeleton` bars of the buttons' height hold their place in a `role="status"` region named `Preparing sign-in providers`; the email field stays visible and usable, and no spinner replaces the provider buttons.
- Codes: one `OtpInput`, never separate inputs with hand-moved focus (autofill reads `autocomplete="one-time-code"`), submit on `complete`, keep a Verify button. Every QR code has a typed alternative: the setup key with a copy button.
- Consent: the heading block names the app, publisher and site; the account sits beside Switch account, before Allow; each scope is a row with a glyph, a verb-first title and one sentence of what it covers; say where Allow sends the person (the redirect URL as code text) and where to revoke access.
- Deny and Allow side by side at the card foot, Allow on the inline end; both lock while either answer is in flight and stay locked once the notice reports the outcome.
- Invite: the invited address read-only with `autocomplete="username"`, so the password is saved under the sign-in address; a different address is a new invitation, so it is never editable. An expired invitation names who sent it to which address and offers Return to sign in, never a form that cannot succeed.
- Device authorization: the printed code in large mono type, grouped `XXXX-XXXX`, beside the request details (application, device, IP address, time), so the person can spot a request they did not start. On the confirm step the code is text to compare, not an input; typing it is the fallback behind the link.

## Don't

- Don't toast: not an error, a success, the session-expired notice or a rejected code.
- Don't show the session-expired notice to someone who never signed in: send `reason=expired` only when the 401 came on a request that carried a credential, or when the server says the session it received ended (a route guard cannot tell a first visit from an ended session, nor see an HttpOnly cookie).
- Don't say after a 401 which half of the pair was wrong (it confirms the address exists), don't offer Try again and don't raise a card notice: the password field is the retry.
- Don't put client-side validation in the `Alert`; it belongs on the field.
- Don't call a timeout a failure (`danger`) or say the account was not created; the request may have landed.
- Don't keep a personal token in `localStorage`, a URL or a log, or echo it on the page after sign-in.
- Don't preselect scopes or let the person untick single ones: Allow grants the set the app asked for, Deny grants nothing.

## Copy

- **Translate or reword through `labels`:** every string lives in the block's message files, `messages/en.json`, `messages/pt-BR.json` and `messages/es.json`, chosen by the Azion UI locale (the token screen ships in English). Pass `labels` with any key (`{ title: 'Welcome to Acme' }`) to replace that string, and leave the rest to the files. A string that holds a value keeps it in braces: on the invite screen `title`, `description` and `expired` take `{organization}`, `{inviter}`, `{email}` and `{role}` (`{ title: 'Join {organization}' }`).
- **Card heading:** names the step, sentence case, no punctuation: `Welcome back`, `Reset your password`, `Check your inbox`, `Sign up for a free account`. The lead under it is one full sentence: `Sign in to your account.`
- **Primary action:** a verb for what happens: `Continue with email`, `Sign in`, `Send reset link`, `Reset password`, `Return to sign in`.
- **Field labels:** one to two words, no colon, no parentheses: `Email`, `Work email`, `Password`, `New password`, `Confirm password`.
- **Links:** sentence case: `Forgot your password?`, `Resend email`.
- **Field errors:** what is wrong or what to enter, with a period: `Enter your email address.`, `Enter your password.`, `Enter a valid email address.`, `Passwords don't match.`
- **401 field error:** `Incorrect email or password. Check both and try again.`, in the password field's `Field.Error`, never in a notice.
- **503 notice:** says what is down and what is not lost, never a claim the server did not check (it never read the credentials): `Sign-in is unavailable right now. What you entered is kept; retry in a few minutes.`
- **500 notice:** says what failed and what state the user is in, code last: `Sign-in failed on our side. You are still signed out. Error 500.`
- **Timeout notice:** names the unknown, never a failure: `The server did not answer in time. Your session may already be open.`
- **Locked notice:** says why and the two ways out: `This account is locked after too many failed sign-ins. Reset your password to unlock it now, or wait 30 minutes.`
- **Rate limit notice:** `Too many sign-in attempts from this browser. Wait a minute and retry.`
- **Expired reset link:** `This reset link expired or was already used. Enter your email and we'll send a new one.`
- **Invite:** heading `Join Acme on Azion`; lead `Alex Morgan invited sam.lee@example.com to the Acme account as Developer.`; fields `Email`, `Full name`, `Password`; action `Accept invitation`; expired `This invitation expired. Ask Alex Morgan to send a new one to priya.patel@example.com, then open the new link.` The strings that hold the invitation name its fields in braces in `messages/<locale>.json`.
- **409 on sign-up:** never said on screen, because it tells anyone which addresses have an account. The card answers exactly as for a new address, and the email sent to the owner explains how to sign in: `Check your inbox at jane.doe@example.com to finish. If this address already has an account, the email explains how to sign in instead.`
- **Session expired:** `Your session expired. Sign in again to pick up where you left off.`
- **Providers loading:** the status name says what is happening, no ellipsis: `Preparing sign-in providers`.
- **Action in a notice:** `Try again`, never "Retry" or "Reload" (the console and assistant blocks use the same word).
- **Consent heading:** `Authorize Acme Deploy`; the lead names publisher and site: `Acme Deploy by Acme Inc. (deploy.example.com) wants to access your account.`
- **Scope rows:** title starts with a verb (`Read your workloads`, `Deploy your applications`), the description says what is in and, when it matters, what is not: `Names, domains and status. Not their settings or secrets.`
- **Consent actions:** `Deny` and `Allow`. Outcomes: `Access granted. Returning to Acme Deploy.` / `Access denied. Returning to Acme Deploy with no access to your account.`
- **Device actions:** `Cancel` and `Confirm`. Outcomes: `Device connected. Go back to your terminal; you can close this tab.` / `Request cancelled. The device was not connected.`
- **Personal token:** heading `Sign in with a personal token`; lead `Paste a personal token from your Azion account. It is sent only to the Azion API.`; rejected `Azion did not accept this token. Check that you copied all of it and that it has not expired or been revoked.`; no access `This token is valid but cannot read what this app needs. Create a token with access to the account and paste it here.`; rate limited `Azion is limiting requests from this token. Wait a moment and retry.`; unreachable `We could not reach Azion to check the token. Your entry is kept.`; option `Remember for this tab` / `Closing the tab signs you out.`
- **Device code errors:** `Enter the code your terminal shows.`, `Enter all 8 characters of the code.`, `That code is not valid or has expired. Check your terminal, or start the sign-in again there.`
- **Languages:** the copy is in one message file per locale (`messages/en.json`, `messages/pt-BR.json`, `messages/es.json`) and the block reads the active locale with `useLocale`, so a `ConfigProvider` around the page translates it together with Azion UI's own strings (the password show and hide labels, the requirements). An unknown locale falls back to its language, then to English. Add a language with one more file and its line in `lib/sign-in-copy.ts` and `lib/invite-copy.ts`; keep the English file as the source and keep the terms sentence split into its link parts.

## Accessibility

- The form is named (`aria-label="Sign in to your account"`) and `novalidate`, so no browser bubbles cover the field messages.
- Each input has a visible `Field.Label` tied by its `Field`; each error links through `aria-describedby` (or `Field.Error` inside `Field`).
- Every field takes the right `autocomplete` (`username`, `current-password`, `new-password`, `email`).
- An icon-only back button's `aria-label` equals its tooltip.
- After a submit with errors, focus the first field that needs attention; after a 401, the password.
- Every step change moves focus into the step it opens: its field, or the text of Check your inbox. On a touch screen no field takes focus on arrival, so the on-screen keyboard stays closed until the reader taps a field (`useEntryFocus`).
- The notice uses the `Alert` role from the component; no second live region for the same message.
- Every transition sets `motion-reduce:transition-none` and `motion-reduce:transform-none`: the column appears in place and the card height jumps.
- The provider placeholder is announced once by its status name; the `Skeleton` bars are decorative.
- Social buttons are `type="button"`, so Enter in the email field submits the email.
- MFA: the code field is named by its label (`Authentication code`, `Recovery code`), keeps its help text and shows a rejection's reason in its `Field.Error`; the QR code is an image named after the account, and the setup key is real text.
- Consent and device authorization: the card body is a `section` named by its `h1` (`aria-labelledby`); the scope list is an `Item.List` in a flush `Card` (`:padded="false"`) named by its heading (`Acme Deploy will be able to`), each scope a `listitem` led by a small decorative success circle check; the request details are a `KeyValueList` named `Request details`.

## States

- Login: default props, email step; the file walks through password, reset, sent and new-password.
- SignUp: a work email and a password checked by `PasswordRequirements`, or Google or GitHub. Sign up emits `submit` `(event, { email, password })` and `provider-click`; when `loading` ends with no `error` the card says where the link went (or the app routes to CheckInbox). A failed request sets `error`: `service-unavailable`, `server-error`, `timeout` and `rate-limited` carry their own sign-up copy, any other text is a danger notice, all with Try again that repeats the request (the kept values, or the provider); `email-taken` (a 409) shows the same Check your inbox notice as a new address, so it reveals nothing. `homeHref`, `docsHref`, `signInHref`, `termsHref`, `privacyHref` and `labels` set links and words.
- SessionExpired: `step="password"`, the email in `defaultValues`, `notice="session-expired"`: an info notice that clears on the next action.
- ProvidersLoading: `providersLoading`, the provider placeholder above.
- CheckInbox: the `/signup/verify` card: where the link went (`email`), the resend prompt, a secondary Return to sign in (`signInHref`). Resend email emits `resend` `(event, email)`; when `loading` ends with no `error` the card confirms the new link, and a failed resend sets `error`, a notice with Try again.
- IncorrectCredentials: `error="bad-credentials"`, a 401 on Sign in: the password field `invalid` with its `Field.Error`, cleared and focused; no notice, no action.
- ServerError: `error="server-error"`, a 500: a danger notice with Try again. The other failures no field can fix use the same notice, picked by `error`:
  - `service-unavailable`, a 503: a warning with Try again.
  - `timeout`, no response: the 500 notice in warning, with Try again.
  - `rate-limited`, a 429: a warning with Try again, credentials kept.
- Locked: `error="locked"`: a danger notice that says how to unlock the account, no Try again, credentials kept.
- In flight (no variant): `loading` on any step, the in-flight lock above.
- MfaSetup: three numbered steps: a `QrCode` of the `otpauth://` URI from `account` and `setupKey` (issuer, account, secret), the setup key in a `CopyText` that copies it without its spaces, then an `OtpInput` in a `Field`. The code submits on `complete` or Verify code and emits `verify` `(event, code)`; after `loading`, the `error` cases of MfaCode. On `verified` the app passes the `recoveryCodes` the API issues once: a success notice, the codes in a monospace list with Download and Copy, and an `I saved these codes` checkbox that Continue to Console (`continueHref`) waits for, so MfaCode's recovery path always has codes. The card decides nothing on its own.
- MfaCode: the challenge after the password: a 6-digit `OtpInput`, focused when the challenge opens (not with `autofocus`); Use a recovery code (an 8-character alphanumeric `OtpInput` grouped by 4) and Sign in with another account (`otherAccountHref`). A full code emits `verify` `(event, { code, type })` (`type` is `app` or `recovery`); after `loading`, `error` (`rejected` on the field, cleared and focused; `unreachable` a warning notice with Try again; a message a danger notice with Try again) or `verified`, which shows Signed in and locks the card. `account` names the address in the code help.
- OauthConsent: fed by `client`, `account` and `scopes`: the app (square `Avatar` with its initials), the account in an outlined `Item`, the redirect URL as a link and where to revoke (`authorizedAppsHref` links the Authorized apps page; pass it only when the app has that route; empty, the page is named in plain text), then Deny / Allow. Allow emits `allow` `(event, scopes)`, Deny `deny` `(event)`; with `loading` the pressed answer spins. The app records `result` (`allowed` a `success` notice, `denied` an `info` one) or sets `error`, a danger notice whose Try again resends the answer.
- DeviceAuthorization: fed by `request`, `account` and `scopes`: the code (`WDJB-MJHT`), the request details in a split `KeyValueList`, the account and the two scopes, then Cancel / Confirm (`cancel`, `confirm` `(event, code)`). `Code does not match? Enter the code` swaps to an 8-character alphanumeric `OtpInput` grouped by 4 that emits `verify` `(event, code)`, with `error` `rejected` and `unreachable` as in MfaCode; a check that ends without an error returns to the confirm step with the `request` the app passes back. `result`: `connected` reports `success`, `canceled` `info`.
- PersonalToken: one masked monospace field with show and hide, a link to how tokens are made, required and no-spaces checks, Remember for this tab (off), then `sign-in` `(event, token)`, answered with `loading` and `error`: `rejected` (401) and `no-access` (403) leave the cleared field `invalid` and focused with the reason in its `Field.Error`, and no notice (section R).
- LinkExpired: `step="reset"`, `notice="link-expired"`, a reset link that expired or was already used: a warning notice asks for the email so a new link goes out; the field starts empty, and Send reset link emits `reset-request` `(event, email)`.
- Invite: section S on `sampleInvitation`: the heading names the account, the lead the inviter, address and role; the read-only address, Full name and a new password with its requirements; Accept invitation emits `accept`, answered with `loading` and `error` (a danger notice with Try again over the kept entries).
- InviteExpired: `expiredInvitation`, no form: the warning notice names who to ask, and Return to sign in is the one action; no footer prompt.
- Nothing to show: with no `invitation`, or no `client` on the OAuth card, a card says what was not found and what to do; with no `request`, the device card opens on the code field.

## Related

- `top-bar/top-bar-auth`: the signed-out bar this block renders.
- `account/account-onboarding-form`: where a new account goes after verifying its email.
- `account/account-users`: where an admin sends the invitation the Invite screen accepts.
- `dashboard/dashboard-home`: a new account's first signed-in page, with the coding agent setup card; a personal-token app with no sign-up lands there after sign-in.
- `state/state-page-skeleton`: the session wire shown before this screen.
- `state/state-form-validation`: the same field mechanics (required versus invalid, validate on submit) in a signed-in form, where unscoped failures do toast.
- `PasswordRequirements`: the live password checklist of sign up and reset.
