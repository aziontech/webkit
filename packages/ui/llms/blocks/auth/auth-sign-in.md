# AuthSignIn (`auth/auth-sign-in`)

> The signed-out screens of a platform app, frame included: a full-height page with the signed-out `AppHeader` (the product mark and a Documentation button) over a centred column that holds one `Card` and the prompt and terms under it. It serves /login, /signup and /signup/verify, and the signed-in hand-offs that share the frame: the OAuth authorize screen (scopes, Allow / Deny) and device or CLI authorization (compare the code, Confirm). A person who follows an invite link lands on the Invite screen (`accept-invite.vue`): who invited which address to which account and role, the address read-only for password managers with a description that says why it cannot change, a full name and a new password checked by `PasswordRequirements`, and an `accept` event the app answers with `loading` and `error`; an expired invitation swaps the form for a warning that names who to ask and Return to sign in. An app that signs in with an Azion personal token instead of an account uses the PersonalToken variant (`token-sign-in.vue`): one masked `PasswordInput` for the token, a link to where tokens are created, a Remember for this tab option, and a `sign-in` event that hands the token to the app, which answers with `loading` and `error`. The Google and GitHub buttons lead the card, over an “or” `Separator`. The card opens on a `PageHeader` and signs in in two steps: email, then password. Each field is a `Field` whose `Field.Label` sits over an `Input`, or over a `PasswordInput` with `PasswordRequirements`; a `FieldError` (email) or `Field.Error` (password) appears only after the primary action. While a request is in flight the primary `Button` shows its loading state and the step's fieldset is disabled. The rest is `Button`, `IconButton` in a `Tooltip`, a `Tag` and an `Alert`. Errors follow one rule: the error goes on the thing the user has to change, and auth never toasts. Each error story is the primary flow with one endpoint response, on the same two-step card's password step. A 401 goes on the password field (cleared, `invalid`, its `Field.Error` in neutral words, focused), because it is the one field on the step and the one the user retypes; an outcome no field can fix goes in the same small `Alert` under the heading, with Retry when nobody can fix it (503, 500, timeout, 429); a locked account says how to unlock it, with no Retry; and on sign-up a 409 (address already registered) answers exactly like a new address, so the screen never reveals which addresses have an account. In-page actions (Forgot your password?, Resend email, Set a new password) are `Button` with `variant="link"`, never an anchor to `#`. Built from `PageHeader`, `AppHeader`, `Tag`, `Card`, `Alert`, `Input`, `Field`, `PasswordInput`, `PasswordRequirements`, `FieldError` and `Button`. The page content enters with `animate-page-enter` on mount, a step change plays `animate-content-enter` on the new step (none on first paint, none under reduced motion), and the card height eases between steps. A full page routed outside ConsoleLayout. The sign-in card's copy ships in English, Portuguese (Brazil) and Spanish and follows the app's Azion UI locale (`useLocale`), so the screen translates with Azion UI's own strings.

- Surface: app
- Source: `blocks/auth/auth-sign-in/auth-sign-in.vue` in `@aziontech/ui`
- MCP: `get_block("auth/auth-sign-in")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `johnSmithAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CopyButton](../../components/copy-button.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [OtpInput](../../components/otp-input.md), [PageHeader](../../components/page-header.md), [PasswordInput](../../components/password-input.md), [PasswordRequirements](../../components/password-requirements.md), [PasswordRequirements](../../components/password-requirements.md), [QrCode](../../components/qr-code.md), [Separator](../../components/separator.md), [Skeleton](../../components/skeleton.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-locale`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-microcopy`

## Asked as

login; log in; sign in; signin; login page; authentication; auth; forgot password; reset password; new password; entrar; tela de login; acessar conta; esqueci a senha; redefinir senha; signup; sign up; register; registration; create account; new account; free account; cadastro; cadastrar; criar conta; tela de cadastro; registrar; check inbox; check your email; verify email; email verification; confirm email; verification sent; resend email; verificar e-mail; confirmar e-mail; confira seu e-mail; session expired; auth errors; sessão expirada; erro de login; mfa; authenticator app; one-time code; verification code; totp; recovery code; autenticação em dois fatores; código de verificação; código de autenticação; loading sign-in providers; providers loading; carregando provedores de login; oauth consent; authorize app; authorize application; app authorization; consent screen; allow access; grant access; scopes; permissions requested; third-party app access; device authorization; device code; cli login; connect cli; device flow; autorizar aplicativo; tela de consentimento; conceder acesso; autorizar dispositivo; login pela cli; token sign in; api token sign in; personal token; personal token sign in; sign in with token; sign in with api key; api key login; paste token; access token login; token login; entrar com token; login com token; token pessoal; accept invite; accept invitation; invitation; invite link; join organization; join team; team invite; aceitar convite; convite; entrar na organização; aceptar invitación; account locked; too many attempts; rate limited; conta bloqueada; muitas tentativas

The signed-out screens of a platform app: sign in, sign up, reset password and check your inbox, frame included. The user has one job here, to get into their account, and one object on the page to do it with: a single card under the signed-out bar. Every step of the flow (`email`, `password`, `reset`, `sent`, `new-password`) swaps the contents of that card in place, and every answer the server gives lands inside it: a credential the user retypes (the password, an MFA code, a token) takes its error on its own field, and every other answer, success included, lands in one `Alert` in the card. Auth never toasts. It is a full page with its own focused header: the app routes it outside `ConsoleLayout`, never into the layout's default slot.

## When to use

- `/login`, `/signup` and `/signup/verify`, and the reset-password link the user follows from their inbox.
- Re-entering after a session expired: the same card opens on the password step with the address already filled.
- Any signed-out step that asks for credentials (sign in, MFA, set a new password).
- The OAuth authorize screen (`OauthConsent`): a third-party app asks to act on the signed-in account, and the person allows or denies the scopes it lists.
- Device and CLI sign-in (`DeviceAuthorization`): a terminal or a device without a browser printed a code, and the person confirms it here.
- An app with no accounts of its own that calls the Azion API with the person's personal token (PersonalToken): an internal console, a dashboard, a storage browser.
- The page an invite link opens (Invite): a person someone invited to an account sets their name and password and joins it.

## When not to use

- First-run steps after the account exists (profile, plan, organization): use `account/account-onboarding-form`.
- Changing the password or email of a signed-in user: use `settings/settings-form` (Profile).
- Signing out an expired session over a console page: the shell wire is `state/state-page-skeleton` (Session); this block is where it lands.
- Any signed-in form: use `state/state-form-validation` for the submit states and `settings/settings-form` for settings.
- Listing or revoking the apps a person already authorized: that is a settings table, not this card.
- Sending an invitation, or listing pending ones: use `account/account-users` (its invite drawer); this block is only the screen the link opens.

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
- **503** (`ServiceUnavailable`) and **no response** (`Timeout`): `warning`, with **Retry** in the `#actions` slot. Severity follows certainty: a timeout is an unknown.
- **429** (`RateLimited`): `warning`, with **Retry**: the credentials are kept and the same request works after a minute.
- **Locked account** (`Locked`): `danger`, no Retry, because retrying cannot work; the message says the two ways out (reset the password, or wait 30 minutes).
- **Expired reset link** (`LinkExpired`, `link-expired` notice): `warning` on the reset step, asking for the email so a new link goes out.
- **500** (`ServerError`): `danger`, with **Retry**. Tied to no field, so where the console would toast, the card keeps it.
- **409** (`EmailAlreadyRegistered`): no error on screen. The card answers with the same `success` Check your inbox notice as a new sign-up, so the form never tells anyone which addresses have an account (account enumeration); the server emails the owner how to sign in or reset the password.
- **Success** (signed in, account created, password updated, link resent): `success`, no action. Sign up reads `Account created. We sent a verification link to jane.doe@example.com.`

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

### O. Last used — `Tag` (email step only)

`severity="info"`, `size="small"`, `Last used`, pinned to the top-end corner of the button of the method this browser signed in with last time: the `lastUsed` prop (`email`, `google` or `github`). Empty by default, so a first-time visitor sees no tag; the app sets it only from what it stored at the last sign-in. Decorative help, never a status.

### P. Card heading — `PageHeader` (required)

`size="large"` (an 18px title, bigger than a console page title because the card is the whole screen), the step's title and its lead (`Welcome back` / `Sign in to your account.`). The same part on every screen of the block, primary and variants, so the card always opens on one `h1`.

### Q. Provider placeholder — `Skeleton` (while `providersLoading`)

Two bars of the provider buttons' height (`height="2.5rem"`) in a `role="status"` region named `Preparing sign-in providers`, in place of Google and GitHub over the `or` divider. The email field stays usable.

### R. Personal token — `PasswordInput` (PersonalToken, RejectedToken and NoAccessToken)

For an app that signs in with an Azion personal token instead of an account. The card is its own file, `token-sign-in.vue`, and the three variants render it with props. One `Field` labelled `Personal token` over a `PasswordInput` with `monospace`, `autocomplete="off"`, `spellcheck="false"` and the show and hide toggle it ships, a `Field.Description` that links to how a token is created (a real Azion documentation link, `target="_blank"`), and a `Field.Error` for the client checks: empty (`Paste your personal token.`) and inner spaces (`A token has no spaces. Copy it again from Personal tokens.`). Under it a `Checkbox` `Remember for this tab`, off by default. The card has no Google or GitHub buttons and no steps.

The card checks nothing against the API itself: it emits `sign-in` with `(event, token)`, the token trimmed, and the app answers with `loading` and then `error`. It stores nothing: the `remember` model only tells the app where to keep the token (on: `sessionStorage`, which lasts while the tab is open; off: memory, gone on reload; never `localStorage`; a cookie only when the app's own server holds the session and the browser never holds the Azion token, as `skills/azion-ui-azion-api` describes). Attaching it to requests is the app's job; see `skills/azion-ui-azion-api`. `rejected` (401) and `no-access` (403) go on the field: it is cleared, turns `invalid` with the reason in its `Field.Error` and takes focus, with no notice and no action (RejectedToken, NoAccessToken); `rate-limited` (429) and `unreachable` (no answer) are warning notices with Retry and the entry kept; any other text is a danger notice with Retry.

### S. Invitation — `Input`, `PasswordInput` (Invite and InviteExpired)

The page an invite link opens. The screen is its own file, `accept-invite.vue`, with the card in `parts/accept-invite-card.vue`; the two variants render it with props. The heading names the account (`Join Acme on Azion`) and its lead says who invited which address with which role. The form holds three fields: the invited address in a read-only `Input` with `autocomplete="username"`, so a password manager files the new password under the right account, and a `Field.Description` that says the invitation went to that address (a read-only field keeps the editable look, so its description says why it cannot change); `Full name` (`autocomplete="name"`); and a new password in the shared password field with `PasswordRequirements` (`autocomplete="new-password"`). Both editable fields are required and checked on Accept invitation only. Under the card sits the Already have an account? Sign in prompt and the terms line.

The card checks nothing against a server: it emits `accept` with `(event, { name, password })`, the name trimmed, and the app answers with `loading`, then either navigates or sets `error` (any text, a danger notice with Retry that re-sends the same values). An expired invitation (`invitation.expired`) shows no form: a warning notice names who sent the invitation and to which address, so the person knows who to ask for a new link, and Return to sign in is the only action; the footer prompt is hidden.

## Data

The block takes its starting values and the request state through props and emits every action; it fetches nothing and fakes no answer. `SignInProps`, `SignInValues`, `SignInStep`, `SignInMethod`, `SignInFailure` and `SignInNoticeKind` are exported from `auth-sign-in.vue`. The card keeps its own draft (the email, the password, the reset fields) and sends it with `submit`; the outcome comes back as `loading`, then `error` or `notice`. It has no sample records of its own: the variants pass the props of each state, and `sample.ts` holds the account, apps, codes and invitations they show. PersonalToken, RejectedToken and NoAccessToken render their own card, `token-sign-in.vue` (listed in `files`), not the primary: it takes no account fields, and its contract is below the primary's.

| Prop                                                             | Type                    | What it does                                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `step` (`v-model:step`)                                          | `SignInStep`            | The step the card shows, `email` by default. The card moves itself between email, password, reset, sent and new-password; bind it to move it from the page (after `password-reset`, set it to `password`).                                                                                 |
| `defaultValues`                                                  | `Partial<SignInValues>` | The email (and, to repeat a request, the password) the fields open on, such as the address of an expired session.                                                                                                                                                                          |
| `loading`                                                        | `boolean`               | A request is in flight: the step's fieldset disables, the form is `aria-busy` and the primary `Button` (and Retry) spin.                                                                                                                                                                   |
| `error`                                                          | `string`                | Why the request failed. `bad-credentials` (401) puts its message on the password field; `service-unavailable` (503), `server-error` (500), `timeout`, `rate-limited` (429) and `locked` carry their own copy, severity and Retry rule; any other text shows as a danger notice with Retry. |
| `notice`                                                         | `string`                | A non-error outcome: `session-expired`, `signed-in`, `password-updated` or `link-expired` (a reset link that expired), or any text as an info notice.                                                                                                                                      |
| `providersLoading`                                               | `boolean`               | The identity providers are still loading; two `Skeleton` bars hold the place of Google and GitHub.                                                                                                                                                                                         |
| `lastUsed`                                                       | `SignInMethod \| ''`    | The method this browser signed in with last time (`email`, `google` or `github`); its button carries the `Last used` tag. Empty by default: no tag.                                                                                                                                        |
| `homeHref`, `docsHref`, `signUpHref`, `termsHref`, `privacyHref` | `string`                | Where the product mark, Documentation, Sign up and the two terms links lead.                                                                                                                                                                                                               |

| Event            | Payload                         | When                                                                                                         |
| ---------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `provider-click` | `(event, 'google' \| 'github')` | Continue with Google or Continue with GitHub.                                                                |
| `continue`       | `(event, email)`                | Continue with email passed validation; the card moves to the password step.                                  |
| `submit`         | `(event, { email, password })`  | Sign in passed validation, or Retry in the notice re-sends the same credentials.                             |
| `reset-request`  | `(event, email)`                | Send reset link passed validation; the card moves to Check your inbox.                                       |
| `resend`         | `(event, email)`                | Resend email on the sent step; the card confirms the new link.                                               |
| `password-reset` | `(event, password)`             | Reset password passed validation; set `step` to `password` and `notice` to `password-updated` when it lands. |

The token card, `token-sign-in.vue` (`TokenSignInProps` and `TokenSignInFailure` are exported from it):

| Prop                            | Type      | What it does                                                                                                                                                                                                                |
| ------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `loading`                       | `boolean` | The token is being checked: the fieldset disables, the form is `aria-busy` and Sign in spins.                                                                                                                               |
| `error`                         | `string`  | Why the check failed. `rejected` (401) and `no-access` (403) show their reason on the field; `rate-limited` (429) and `unreachable` carry their own copy, severity and Retry; any other text is a danger notice with Retry. |
| `remember` (`v-model:remember`) | `boolean` | Remember for this tab, `false` by default. The block stores nothing; the app reads it to choose `sessionStorage` over memory.                                                                                               |
| `homeHref`, `docsHref`          | `string`  | Where the product mark and Documentation lead.                                                                                                                                                                              |

| Event             | Payload          | When                                                                              |
| ----------------- | ---------------- | --------------------------------------------------------------------------------- |
| `sign-in`         | `(event, token)` | Sign in passed the client checks, or Retry in the notice re-sends the kept token. |
| `update:remember` | `(value)`        | Remember for this tab changed.                                                    |

The invite screen, `accept-invite.vue` (`AcceptInviteProps` and `AcceptInviteLabels` are exported from it; `AuthInvitation` and `AcceptInviteValues` from `parts/accept-invite-card.vue`). `sample.ts` holds the two invitations the variants show, `sampleInvitation` and `expiredInvitation`:

| Prop                                                             | Type                 | What it does                                                                                                                                                                       |
| ---------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invitation`                                                     | `AuthInvitation`     | The invitation the link resolved to: `organization`, `inviter`, `email`, `role` and `expired`; left out, the screen shows `sampleInvitation`. Resolving the link is the app's job. |
| `loading`                                                        | `boolean`            | Accepting is in flight: the fieldset disables, the form is `aria-busy` and Accept invitation spins.                                                                                |
| `error`                                                          | `string`             | Why accepting failed, as a danger notice with Retry; the name and password are kept.                                                                                               |
| `homeHref`, `docsHref`, `signInHref`, `termsHref`, `privacyHref` | `string`             | Where the product mark, Documentation, Sign in (and Return to sign in) and the two terms links lead.                                                                               |
| `labels`                                                         | `AcceptInviteLabels` | Copy that replaces the locale's defaults, key by key, the frame and terms strings included.                                                                                        |

| Event    | Payload                       | When                                                                                  |
| -------- | ----------------------------- | ------------------------------------------------------------------------------------- |
| `accept` | `(event, { name, password })` | Accept invitation passed validation, or Retry in the notice re-sends the same values. |

```vue
<script setup lang="ts">
  import { computed, ref, watchEffect } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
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
  import TokenSignIn from './sign-in.token-sign-in.vue'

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
    else error.value = 'Azion answered with an error. Retry in a moment.'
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

Multi-factor authentication: the MfaCode and MfaSetup cards are parts the app renders for its MFA routes (inside `parts/sign-in-frame.vue`, as their variants do); the primary does not show them. Each takes the check through props and reports the accepted code. `account`, `setupKey` and `recoveryCodes` are required: the cards hold no sample secret, QR code or recovery codes, and only their variants pass the sample ones:

| Prop / event                 | Type                                                                   | What it does                                                                                                                                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `account`                    | `string`                                                               | The account the code is for, in the help text (and, on setup, the QR code's name and the `otpauth://` URI).                                                                                                                            |
| `setupKey`                   | `string`                                                               | MfaSetup only: the secret the API returns, shown as the setup key and encoded in the QR code.                                                                                                                                          |
| `recoveryCodes`              | `string[]`                                                             | MfaSetup only: the one-time recovery codes the API returns with the secret, listed with Download and Copy.                                                                                                                             |
| `continueHref`, `signInHref` | `string`                                                               | Where MfaSetup's Continue to Console (default `/home`) and MfaCode's Sign in with another account (default `/login`) lead.                                                                                                             |
| `verify`                     | `(code: string) => Promise<'accepted' \| 'rejected' \| 'unreachable'>` | Checks the code with the server. `rejected` clears the field with its reason; `unreachable` (or a rejected promise) shows the warning notice with Retry. Left out, a sample server answers: all zeros rejected, all nines unreachable. |
| `verified`                   | `(code)`                                                               | The server accepted the code: MfaCode signs in (route on it), MfaSetup moves on to the recovery codes.                                                                                                                                 |

```vue
<MfaCodeCard
  :account="challenge.email"
  sign-in-href="/sign-in"
  :verify="(code) => session.verifyMfa(challenge.id, code)"
  @verified="router.replace(next ?? '/')"
/>
```

To go live, render the block from the route that owns the session and pass what the request returns. Clear `error` when a new request starts, so the same failure shows again:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import AuthSignIn, { type SignInValues } from './auth-sign-in.vue'

  const loading = ref(false)
  const error = ref('')

  const signIn = async (_event: Event, values: SignInValues) => {
    loading.value = true
    error.value = ''
    try {
      await session.signIn(values)
      router.push('/')
    } catch (failure) {
      error.value = failure.status === 401 ? 'bad-credentials' : 'server-error'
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

- Keep one card and one notice slot for the whole flow; swap the step body, not the page.
- Validate on submit only, then clear a field's error as the user types in it.
- After a 401, clear the password, put the message on the password field and move focus back to it.
- Keep the credentials after a 503, a 500 or a timeout; Retry re-sends the same request.
- Carry the email between steps (sign in to reset, reset back to sign in) so the user never types it twice.
- While a request is in flight, show the primary `Button` `loading`, disable the step's `fieldset` and mark the form `aria-busy`; release the lock on every outcome so Retry can run again.
- Enter the page once, on mount: `animate-page-enter motion-reduce:animate-none` on the `main` content zone, never the header. A step change swaps the step through a Vue `Transition` (`mode="out-in"`, `animate-content-enter`, no `appear`), so the first step is still and only a later step settles in.
- Let the card height follow the step: a `ResizeObserver` on the form sets the wrapper height, which eases with `transition-[height] duration-moderate-02 ease-productive-entrance` and clips only while it moves.
- While the identity providers load, hold their place with two `Skeleton` bars of the buttons' height in a `role="status"` region named `Preparing sign-in providers`; keep email sign-in usable.

- On a code screen, put the code in one `OtpInput` (autofill reads `autocomplete="one-time-code"`), submit on `complete`, and keep a Verify button.
- Give every QR code a typed alternative: the setup key with a copy button.

- On the consent screen, name the app, its publisher and site in the heading block, the account it will act on (with Switch account), and every scope as a row with a glyph, a title that starts with a verb and one sentence of what it covers.
- Say where Allow sends the person (the redirect URL as code text) and where to revoke access later.
- Put Deny and Allow side by side at the foot of the card, Allow on the inline end; lock both while either answer is in flight, and keep both locked once the notice reports the outcome.
- On the invite screen, show the invited address read-only with `autocomplete="username"`, so the new password is saved under the address the person signs in with.
- When an invitation expired, name who sent it and to which address, and offer Return to sign in; never show a form that cannot succeed.
- On device authorization, show the code the terminal printed in large mono type, grouped `XXXX-XXXX`, with the request details (application, device, IP address, time) so the person can spot a request they did not start.

## Don't

- Don't toast. Not for errors, not for success, not for the session-expired notice.
- Don't show the session-expired notice to someone who never signed in. A route guard that finds no session can't tell a first visit from an ended session by itself: send `reason=expired` only when the 401 came on a request that carried a credential, or when the server says the session it received has ended (an HttpOnly cookie is invisible to the page, so the server has to say it).
- Don't say which half of the pair was wrong after a 401; it confirms the address exists.
- Don't put a Retry button on a 401, and don't raise a card notice for it: the password field is the retry.
- Don't put client-side validation in the `Alert`; it belongs on the field.
- Don't call a timeout a failure (`danger`) or say the account was not created; the request may have landed.
- Don't stack notices: a new outcome replaces the one in the slot.
- Don't keep a personal token in `localStorage`, a URL or a log, and don't echo it back on the page after sign-in.
- Don't hide or disable the email field while the providers load, and don't show a spinner in place of the provider buttons.

- Don't split a one-time code into separate inputs or move focus between them by hand; `OtpInput` is one field.
- Don't toast a rejected code; it is the field's reason, and the field is cleared and focused.

- Don't preselect or let the person untick single scopes on the consent screen; the app asked for a set, and Allow grants that set or Deny grants nothing.
- Don't hide which account will be authorized; Switch account sits beside it before Allow.
- Don't let the invited address be edited on the invite screen; the invitation belongs to that address, and a different one is a new invitation.
- Don't put a Retry on a locked account; say how to unlock it instead.
- Don't make the device code an input on the confirm step; it is text to compare. Typing it is the fallback, behind the link.

## Copy

- **Translate or reword through `labels`:** the card's strings live in `lib/sign-in-copy.ts` (English, Portuguese (Brazil), Spanish, chosen by the Azion UI locale) the token screen's in `lib/token-sign-in-copy.ts` and the invite screen's in `lib/invite-copy.ts` (English, Portuguese (Brazil), Spanish); the sign-up, authorize, device and multi-factor cards read the same `lib/sign-in-copy.ts` and take `labels` too; pass `labels` with any key (`{ title: 'Welcome to Acme' }`) to replace that string, and leave the rest to the catalog. On the invite screen `title`, `description` and `expired` take a function of the invitation (`{ title: ({ organization }) => \`Join ${organization}\` }`); its other keys, and the frame and terms keys it shares with sign in, are strings.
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
- **Invite:** heading `Join Acme on Azion`; lead `Alex Morgan invited sam.lee@example.com to the Acme account as Developer.`; fields `Email`, `Full name`, `Password`; action `Accept invitation`; expired `This invitation expired. Ask Alex Morgan to send a new one to priya.patel@example.com, then open the new link.` The strings that hold the invitation are functions of it in `lib/invite-copy.ts`.
- **409 on sign-up:** never said on screen, because it tells anyone which addresses have an account. The card answers exactly as for a new address, and the email sent to the owner explains how to sign in: `Check your inbox at jane.doe@example.com to finish. If this address already has an account, the email explains how to sign in instead.`
- **Session expired:** `Your session expired. Sign in again to pick up where you left off.`
- **Providers loading:** the status name says what is happening, no ellipsis: `Preparing sign-in providers`.
- **Action in a notice:** `Retry`, never "Try again" (the console and assistant blocks use the same word).
- **Consent heading:** `Authorize Acme Deploy`; the lead names publisher and site: `Acme Deploy by Acme Inc. (deploy.example.com) wants to access your account.`
- **Scope rows:** title starts with a verb (`Read your workloads`, `Deploy your applications`), the description says what is in and, when it matters, what is not: `Names, domains and status. Not their settings or secrets.`
- **Consent actions:** `Deny` and `Allow`. Outcomes: `Access granted. Returning to Acme Deploy.` / `Access denied. Returning to Acme Deploy with no access to your account.`
- **Device actions:** `Cancel` and `Confirm`. Outcomes: `Device connected. Go back to your terminal; you can close this tab.` / `Request cancelled. The device was not connected.`
- **Personal token:** heading `Sign in with a personal token`; lead `Paste a personal token from your Azion account. It is sent only to the Azion API.`; rejected `Azion did not accept this token. Check that you copied all of it and that it has not expired or been revoked.`; no access `This token is valid but cannot read what this app needs. Create a token with access to the account and paste it here.`; rate limited `Azion is limiting requests from this token. Wait a moment and retry.`; unreachable `We could not reach Azion to check the token. Your entry is kept.`; option `Remember for this tab` / `Closing the tab signs you out.`
- **Device code errors:** `Enter the code your terminal shows.`, `Enter all 8 characters of the code.`, `That code is not valid or has expired. Check your terminal, or start the sign-in again there.`
- **Languages:** the sign-in card (`auth-sign-in.vue`) carries its copy in a `COPY` table keyed by locale (`en`, `pt-BR`, `es`) and reads the active locale with `useLocale`, so a `ConfigProvider` around the page translates the block's copy together with Azion UI's own strings (the password show and hide labels, the requirements). An unknown locale falls back to its language, then to English. Add a language by adding one entry to `COPY`; keep the English row as the source and keep the terms sentence split into its link parts.

## Accessibility

- The form has an accessible name (`aria-label="Sign in to your account"`) and `novalidate`, so the browser does not show its own bubbles over the field messages.
- Each input has a visible `Field.Label` tied to it by its `Field`; each error is linked with `aria-describedby` (or through `Field.Error` inside `Field`).
- Use the right `autocomplete` on every field (`username`, `current-password`, `new-password`, `email`) so password managers and autofill work.
- Icon-only back buttons have an `aria-label` equal to their tooltip.
- After a submit with errors, focus the first field that needs attention; after a 401, the password.
- The notice uses the `Alert` role from the component; don't add a second live region for the same message.
- Every transition sets `motion-reduce:transition-none` and `motion-reduce:transform-none`.
- Under reduced motion the column appears in place (no slide, no fade) and the card height jumps.
- The provider placeholder is announced once by its status name; the `Skeleton` bars are decorative.
- Social buttons are `type="button"` so Enter in the email field submits the email, not a provider.

- MFA: the code field is named by its label (`Authentication code`, `Recovery code`), keeps its help text, and shows the reason in its `Field.Error` when rejected; the QR code is an image named after the account, and the setup key is real text.
- Consent and device authorization: the card body is a `section` named by its `h1` (`aria-labelledby`); the scope list is an `Item.List` in a flush `Card` (`:padded="false"`), named by its heading (`Acme Deploy will be able to`), each scope a `listitem` led by a small decorative circle check; the request details are a `KeyValueList` named `Request details`.

## States

- Login: the default props, the sign-in flow on the email step, with Google and GitHub over the `or` divider; the same file walks through password, reset, sent and new-password.
- SignUp: create an account with a work email (and a password checked by `PasswordRequirements`), Google or GitHub. Driven by props like the sign-in page: Sign up emits `submit` `(event, { email, password })` and `provider-click`; the app answers with `loading`, and when it ends the card says where the link went (or the app routes to its CheckInbox page). `homeHref`, `docsHref`, `signInHref`, `termsHref`, `privacyHref` and `labels` set the links and words.
- SessionExpired: `step="password"`, the email in `defaultValues` and `notice="session-expired"`; opens on the password step for the same email, with an info notice that clears on the next action.
- Submitting: `loading` on the password step; Sign in in flight: the primary `Button` loading, the fieldset disabled, the form `aria-busy`.
- ProvidersLoading: `providersLoading`; the Login card while the identity providers load; two `Skeleton` bars in a `role="status"` region (`Preparing sign-in providers`) replace Google and GitHub over the `or` divider, and the email step works meanwhile.
- CheckInbox: the `/signup/verify` card: where the link went (`email`), the resend prompt and a secondary Return to sign in (`signInHref`). Resend email emits `resend` `(event, email)`; the app answers with `loading`, and when it ends the card confirms the new link.
- IncorrectCredentials: `error="bad-credentials"`; 401 on Sign in, on the password step of the same two-step card; the message on the password field (`invalid`, `Field.Error`), the password cleared and focused, no notice and no action.
- ServiceUnavailable: `error="service-unavailable"`; 503 on Sign in; a warning notice with Retry, credentials kept.
- ServerError: `error="server-error"`; 500 on the request; a danger notice with Retry in the card instead of a toast.
- Timeout: `error="timeout"`; no response; the same notice as the 500 in warning, with Retry, because the request may have gone through.
- EmailAlreadyRegistered: 409 on Sign up; the same Check your inbox notice as a new address, so the screen reveals nothing.
- MfaSetup: turning on multi-factor authentication: three numbered steps, a `QrCode` of the `otpauth://` URI built from `account` and `setupKey` (issuer, account and secret) with the setup key and its `CopyButton` for people who cannot scan, then an `OtpInput` in a `Field`. The code submits on `complete` or Verify code and emits `verify` `(event, code)`; the app answers with `loading`, then `error`: `rejected` clears the code, marks the field invalid with the reason and keeps focus, `unreachable` is a warning notice with Retry, a message is a danger notice with Retry. When the app accepts the code it sets `verified` and passes the `recoveryCodes` the API issues once: a success notice, the codes in a monospace list with Download and Copy, and an `I saved these codes` checkbox that Continue to Console (`continueHref`) waits for, so the recovery path MfaCode offers always has codes behind it. The card decides nothing on its own.
- MfaCode: the sign-in challenge after the password: a 6-digit `OtpInput`, focused when the challenge opens (not with `autofocus`), that submits on `complete`, Use a recovery code (an 8-character alphanumeric `OtpInput` grouped by 4) and Sign in with another account. A full code emits `verify` `(event, { code, type })` (`type` is `app` or `recovery`); the app answers with `loading`, then `error` (`rejected` on the field, cleared and focused; `unreachable` a warning notice with Retry; a message a danger notice with Retry) or `verified`, which shows Signed in and locks the card. `account` names the address in the code help and `otherAccountHref` is where Sign in with another account leads.
- OauthConsent: the authorize screen, fed by `client`, `account` and `scopes`. The app (square `Avatar` with its initials, name, publisher, site), the signed-in account in an outlined `Item` with Switch account, the scopes in an `Item.List` in a flush `Card`, each with a success check, the redirect URL as a link and where to revoke (`authorizedAppsHref` links the Authorized apps page; left empty, the sentence names the page as plain text, so pass the route only when the app has one), then Deny / Allow. Allow emits `allow` `(event, scopes)` and Deny `deny` `(event)`; while the app sets `loading` the pressed answer spins and locks the other. The app records the answer in `result` (`allowed` shows a `success` notice, `denied` an `info` one, and both buttons stay locked) or sets `error`, a danger notice whose Retry sends the same answer again.
- DeviceAuthorization: device or CLI sign-in, fed by `request`, `account` and `scopes`. The code the terminal printed (`WDJB-MJHT`) in large mono text, the request details in a split `KeyValueList`, the account and the two scopes, Cancel / Confirm, which emit `cancel` and `confirm` `(event, code)`. `Code does not match? Enter the code` swaps to an 8-character alphanumeric `OtpInput` grouped by 4 that emits `verify` `(event, code)`: `error="rejected"` is the field's reason, cleared and focused; `unreachable` is a warning notice with Retry; when the check ends without an error the card returns to the confirm step and shows the `request` the app passes back. The app records the answer in `result`: `connected` reports `success`, `canceled` `info`.

- PersonalToken: sign in with an Azion personal token. One masked, monospace field with show and hide, a link to how tokens are made, required and no-spaces checks, Remember for this tab (off), then `sign-in` `(event, token)`; the app answers with `loading` and `error`.
- RejectedToken: `error="rejected"`, the card after a 401: no notice; the cleared field is `invalid` with the reason in its `Field.Error` and focused (section R).
- Locked: `error="locked"`, the password step after the account was locked: a danger notice that says how to unlock it, no Retry, the credentials kept.
- RateLimited: `error="rate-limited"`, a 429 on Sign in: a warning notice with Retry, the credentials kept.
- LinkExpired: `step="reset"` and `notice="link-expired"`, a reset link that expired or was already used: the reset step with a warning notice under the heading that asks for the email so a new link goes out; the field starts empty, and Send reset link emits `reset-request` `(event, email)`.
- Invite: the invite screen (section S) on `sampleInvitation`: the heading names the account, the lead the inviter, address and role; the read-only address, Full name and a new password with its requirements; Accept invitation emits `accept`. With `loading` the fieldset locks and the button spins; with `error` a danger notice with Retry shows over the kept entries.
- InviteExpired: `expiredInvitation`, no form: the warning notice names who to ask and Return to sign in is the one action; no footer prompt.
- NoAccessToken: `error="no-access"`, the card after a 403: no notice; the cleared field is `invalid`, its `Field.Error` asks for a token with access, and it is focused (section R).

## Related

- `top-bar/top-bar-auth`: the signed-out bar this block renders at the top.
- `account/account-onboarding-form`: where a new account goes after it verifies its email.
- `account/account-users`: where an admin sends the invitation the Invite screen accepts.
- `dashboard/dashboard-home`: the first signed-in page of a new account, with the coding agent setup card; an app that signs in with a personal token and has no sign-up of its own lands there straight after sign-in.
- `state/state-page-skeleton`: the session wire painted while an expired session signs out, before this screen.
- `state/state-form-validation`: the same field mechanics (required versus invalid, validate on submit) in a signed-in form, where unscoped failures do toast.
- `PasswordRequirements`: the live password checklist used on sign up and reset.

## Steps

- email
- password
- reset
- sent
- new-password

## Variants

- `Login` — primary (the files below)
- `SignUp` — The sign-up screen: create an account with a work email, Google or GitHub. Sign up emits `submit` `(event, { email, password })`; the app answers with `loading`.
- `SessionExpired` — The /login screen after a session expires: it opens on the password step for the same email, with an info Alert that clears on the next action.
- `ProvidersLoading` — The /login screen while the identity providers load: two `Skeleton` bars in a `role="status"` region named Preparing sign-in providers take the place of the Google and GitHub buttons; email sign-in works meanwhile.
- `Submitting` — Sign in in flight: the password step with the primary Button loading, the fieldset disabled and the form marked busy until the request answers.
- `CheckInbox` — The /signup/verify screen: where the verification link went (`email`), the resend prompt (`resend` event, answered with `loading`), and a secondary Return to sign in action (`signInHref`).
- `IncorrectCredentials` — 401 on Sign in, on the password step of the same two-step card: the message on the password field (`invalid`, `Field.Error`, neutral words that never say which half was wrong), the password cleared and focused, and no notice.
- `ServiceUnavailable` — 503 on Sign in, on the password step: a warning message that keeps the credentials and carries Retry, the only move left.
- `ServerError` — 500 on Sign in, on the password step: tied to no field, so where the console would toast, the card keeps a danger message with Retry.
- `Timeout` — No response to Sign in, on the password step: the same message as the 500 but warning, because the request may still have gone through, with Retry.
- `Locked` — Sign in to an account that too many failed attempts locked, on the password step: a danger message that says how to unlock it (reset the password, or wait 30 minutes) and no Retry, because retrying cannot work.
- `RateLimited` — 429 on Sign in (too many attempts from this browser), on the password step: a warning message that asks to wait a minute, credentials kept, with Retry.
- `LinkExpired` — A password reset link that expired or was already used (`notice="link-expired"`): the reset step, Reset your password, with a warning notice under the heading asking for the email so a new link goes out; the email field starts empty and Send reset link emits `reset-request`.
- `EmailAlreadyRegistered` — 409 on Sign up (the address already has an account): the card answers exactly as for a new address, Check your inbox, so nobody can test which addresses are registered; the email to the owner explains how to sign in.
- `MfaSetup` — Turn on multi-factor authentication: steps, the QR code with a copyable setup key, and a 6-digit OtpInput that emits `verify` `(event, code)` on complete. The app answers with `loading`, then `error` (`rejected` on the field, `unreachable` as a warning with Retry) or `verified` with its `recoveryCodes`, to download or copy and confirm saved before Continue.
- `MfaCode` — The sign-in MFA challenge: a 6-digit OtpInput, focused when the challenge opens, that emits `verify` `(event, { code, type })` when full, a recovery-code mode (8 characters, grouped), and Sign in with another account (`otherAccountHref`). The app answers with `loading`, then `error` (`rejected`, `unreachable` or a message) or `verified`.
- `OauthConsent` — The OAuth authorize screen: the requesting app (`client`) with its publisher and site, the signed-in `account` with Switch account, the `scopes` it asks for as a list, where Allow sends you, and Deny / Allow, which emit `deny` and `allow` `(event, scopes)`. The app answers with `loading`, then `result` (`allowed` or `denied`, settled in the card's notice) or `error` with Retry.
- `DeviceAuthorization` — Device or CLI authorization: the code the terminal printed (`request`), shown large to compare, the request details (application, device, IP address, time), the account and scopes, Cancel / Confirm (`cancel`, `confirm` `(event, code)`), and a typed code entry (8 characters, grouped by 4) that emits `verify` when the codes do not match. The app answers with `loading`, then `result` (`connected` or `canceled`) or `error`.
- `PersonalToken` — Sign in with an Azion personal token, for an app with no accounts of its own. The card is `token-sign-in.vue`, driven by props: one masked, monospace `PasswordInput` with show and hide, a link to how tokens are created, required and no-spaces checks on the field, a Remember for this tab `Checkbox` (`v-model:remember`, off by default; the block stores nothing), and a `sign-in` event `(event, token)`. The app checks the token and answers with `loading`, then `error` (`rejected`, `no-access`, `rate-limited`, `unreachable` or a message).
- `RejectedToken` — `error="rejected"` (a 401 on the personal token): the same card with the reason on the token field (`invalid`, `Field.Error`), the field cleared and focused for another paste, and no notice.
- `NoAccessToken` — `error="no-access"` (a 403: the token is valid but lacks the permissions the app reads): the reason on the token field says to create a token with access, the field cleared and focused, and no notice.
- `Invite` — Accept an invitation. The screen is `accept-invite.vue`, driven by props: the heading names the account, the lead who invited which address with which role, then the address read-only (the username for password managers), Full name and a new password with `PasswordRequirements`, and Accept invitation, which emits `accept` `(event, { name, password })`. The app answers with `loading`, then `error` (a danger notice with Retry) or its own redirect.
- `InviteExpired` — `invitation.expired`: the same screen with no form. A warning message names who sent the invitation and to which address, so the person knows who to ask for a new link, and Return to sign in is the one action.

Each variant is the same screen in another state: `get_block("auth/auth-sign-in", { variant })`, or the file under `blocks/auth/auth-sign-in/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add auth/auth-sign-in`.

- `blocks/auth/auth-sign-in/auth-sign-in.vue` (`Login`)
- `blocks/auth/auth-sign-in/sample.ts`
- `blocks/auth/auth-sign-in/token-sign-in.vue`
- `blocks/auth/auth-sign-in/accept-invite.vue`
- `blocks/auth/auth-sign-in/lib/sign-in-copy.ts`
- `blocks/auth/auth-sign-in/lib/token-sign-in-copy.ts`
- `blocks/auth/auth-sign-in/lib/invite-copy.ts`
- `blocks/auth/auth-sign-in/lib/sign-in-rules.ts`
- `blocks/auth/auth-sign-in/composables/use-card-height.ts`
- `blocks/auth/auth-sign-in/composables/use-code-check.ts`
- `blocks/auth/auth-sign-in/parts/sign-in-frame.vue`
- `blocks/auth/auth-sign-in/parts/auth-card.vue`
- `blocks/auth/auth-sign-in/parts/email-field.vue`
- `blocks/auth/auth-sign-in/parts/password-field.vue`
- `blocks/auth/auth-sign-in/parts/last-used-tag.vue`
- `blocks/auth/auth-sign-in/parts/sign-in-providers.vue`
- `blocks/auth/auth-sign-in/parts/step-back.vue`
- `blocks/auth/auth-sign-in/lib/sign-in-step.ts`
- `blocks/auth/auth-sign-in/parts/sign-in-card.vue`
- `blocks/auth/auth-sign-in/parts/sign-in-notice.vue`
- `blocks/auth/auth-sign-in/parts/password-step.vue`
- `blocks/auth/auth-sign-in/parts/reset-step.vue`
- `blocks/auth/auth-sign-in/parts/new-password-step.vue`
- `blocks/auth/auth-sign-in/parts/sent-step.vue`
- `blocks/auth/auth-sign-in/parts/sign-in-footer.vue`
- `blocks/auth/auth-sign-in/parts/signed-in-as.vue`
- `blocks/auth/auth-sign-in/parts/scope-list.vue`
- `blocks/auth/auth-sign-in/parts/sign-up-card.vue`
- `blocks/auth/auth-sign-in/parts/mfa-code-card.vue`
- `blocks/auth/auth-sign-in/parts/mfa-setup-card.vue`
- `blocks/auth/auth-sign-in/parts/oauth-consent-card.vue`
- `blocks/auth/auth-sign-in/parts/device-authorization-card.vue`
- `blocks/auth/auth-sign-in/parts/accept-invite-card.vue`
