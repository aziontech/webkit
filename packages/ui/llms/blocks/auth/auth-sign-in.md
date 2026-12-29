# AuthSignIn (`auth/auth-sign-in`)

> The signed-out screens of an app, frame included: sign in, sign up, reset password, check your inbox, MFA, OAuth and device authorization, personal token and invites. Use it for /login, /signup and any credential step. For the first steps after the account exists, use `account/account-onboarding-form`.

- Surface: app
- Source: `blocks/auth/auth-sign-in/auth-sign-in.vue` in `@aziontech/ui`
- MCP: `get_block("auth/auth-sign-in")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `johnSmithAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CopyButton](../../components/copy-button.md), [CopyText](../../components/copy-text.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [OtpInput](../../components/otp-input.md), [PageHeader](../../components/page-header.md), [PasswordInput](../../components/password-input.md), [PasswordRequirements](../../components/password-requirements.md), [PasswordRequirements](../../components/password-requirements.md), [QrCode](../../components/qr-code.md), [Separator](../../components/separator.md), [Skeleton](../../components/skeleton.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-content-height`, `use-entry-focus`, `use-locale`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-microcopy`

## Asked as

102 request phrases: [auth-sign-in/api.md](auth-sign-in/api.md#asked-as).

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

- A. Signed-out bar — `AppHeader` (required)
- B. Product mark — `Brand` (required)
- C. Actions — `Button` (required)
- D. The card — `Card`, `Link` (required)
- E. Card notice — `Alert` (conditional)
- F. Social divider — `Separator` (email step only)
- G. Field label — `Field`, `Field.Label` (required)
- H. Email — `Input` (required)
- I. Field message — `FieldError` (conditional)
- J. Step hint — `Tooltip` (password and reset steps)
- K. Back control — `IconButton` (password and reset steps)
- L. Password field — `Field` (password and new-password steps)
- M. Password — `PasswordInput` (password and new-password steps)
- N. Password rules — `PasswordRequirements` (new-password step, sign up)
- O. Last Used — `Tag` (email step only)
- P. Card heading — `PageHeader` (required)
- Q. Provider placeholder — `Skeleton` (while `providersLoading`)
- R. Personal token — `PasswordInput` (PersonalToken)
- S. Invitation — `Input`, `PasswordInput` (Invite and InviteExpired)

What each part takes: [auth-sign-in/api.md](auth-sign-in/api.md#building-blocks).

## Data

The block takes its starting values and the request state through props and emits every action; it fetches nothing and fakes no answer. `SignInProps`, `SignInValues`, `SignInStep`, `SignInMethod`, `SignInFailure` and `SignInNoticeKind` are exported from `auth-sign-in.vue`. The card keeps its own draft (the email, the password, the reset fields) and sends it with `submit`; the outcome comes back as `loading`, then `error` or `notice`. It has no sample records of its own: the variants pass the props of each state, and `sample.ts` holds the account, apps, codes and invitations they show. PersonalToken renders its own card, `token-sign-in.vue` (listed in `files`), not the primary: it takes no account fields, and its contract is below the primary's.

Prop: `step` (`v-model:step`), `defaultValues`, `loading`, `error`, `notice`, `providersLoading`, `lastUsed`, `homeHref`, `docsHref`, `signUpHref`, `termsHref`, `privacyHref`, `autofocus`, `labels`.

Event: `provider-click`, `continue`, `submit`, `reset-request`, `resend`, `password-reset`.

The token card, `token-sign-in.vue` (`TokenSignInProps` and `TokenSignInFailure` are exported from it):

Prop: `loading`, `error`, `remember` (`v-model:remember`), `homeHref`, `docsHref`.

Event: `sign-in`, `update:remember`.

The invite screen, `accept-invite.vue` (`AcceptInviteProps` and `AcceptInviteLabels` are exported from it; `AuthInvitation` and `AcceptInviteValues` from `parts/accept-invite-card.vue`). `sample.ts` holds the two invitations the variants show, `sampleInvitation` and `expiredInvitation`:

Prop: `invitation`, `loading`, `error`, `homeHref`, `docsHref`, `signInHref`, `termsHref`, `privacyHref`, `labels`.

Event: `accept`.

Multi-factor authentication: the MfaCode and MfaSetup cards are the parts `parts/mfa-code-card.vue` and `parts/mfa-setup-card.vue`, which the app renders for its MFA routes inside the sign-in frame, as their variants do; the primary does not show them. Each emits the code and takes the answer through props; it checks nothing on its own. Always pass `account`, `setupKey` and `recoveryCodes`: with no account the help names none, with no setup key the setup card says it could not be loaded and shows no code to scan, and with no recovery codes it goes straight to Continue.

Prop / event: `account`, `setupKey`, `recoveryCodes`, `otherAccountHref`, `continueHref`, `loading`, `error`, `verified`, `verify` (event).

Every prop, event and type, with the go-live code: [auth-sign-in/api.md](auth-sign-in/api.md#data).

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

In full on the API page: [auth-sign-in/api.md](auth-sign-in/api.md#copy).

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

## Steps

- email
- password
- reset
- sent
- new-password

## Variants

`Login` (primary) · `SignUp` · `SessionExpired` · `ProvidersLoading` · `CheckInbox` · `IncorrectCredentials` · `ServerError` · `Locked` · `LinkExpired` · `MfaSetup` · `MfaCode` · `OauthConsent` · `DeviceAuthorization` · `PersonalToken` · `Invite` · `InviteExpired`. What each one shows: [auth-sign-in/api.md](auth-sign-in/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add auth/auth-sign-in`, or read every file on [auth-sign-in/code.md](auth-sign-in/code.md).
