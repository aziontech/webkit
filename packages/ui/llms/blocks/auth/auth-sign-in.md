# AuthSignIn (`auth/auth-sign-in`)

> The signed-out screens of a platform app, frame included: a full-height page with the signed-out `AppHeader` (the product mark and a Documentation button) over a centred column that holds one `Card` and the prompt and terms under it. It serves /login, /signup and /signup/verify, and the signed-in hand-offs that share the frame: the OAuth authorize screen (scopes, Allow / Deny) and device or CLI authorization (compare the code, Confirm). A person who follows an invite link lands on the Invite screen (`accept-invite.vue`): who invited which address to which account and role, the address read-only for password managers with a description that says why it cannot change, a full name and a new password checked by `PasswordRequirements`, and an `accept` event the app answers with `loading` and `error`; an expired invitation swaps the form for a warning that names who to ask and Return to sign in. An app that signs in with an Azion personal token instead of an account uses the PersonalToken variant (`token-sign-in.vue`): one masked `PasswordInput` for the token, a link to where tokens are created, a Remember for this tab option, and a `sign-in` event that hands the token to the app, which answers with `loading` and `error`. The Google and GitHub buttons lead the card, over an “or” `Separator`. The card opens on a `PageHeader` and signs in in two steps: email, then password. Each field is a `Field` whose `Field.Label` sits over an `Input`, or over a `PasswordInput` with `PasswordRequirements`; a `FieldError` (email) or `Field.Error` (password) appears only after the primary action. While a request is in flight the primary `Button` shows its loading state and the step's fieldset is disabled. The rest is `Button`, `IconButton` in a `Tooltip`, a `Tag` and an `Alert`. Errors follow one rule: the error goes on the thing the user has to change, and auth never toasts. Each error story is the primary flow with one endpoint response, on the same two-step card's password step. A 401 goes on the password field (cleared, `invalid`, its `Field.Error` in neutral words, focused), because it is the one field on the step and the one the user retypes; an outcome no field can fix goes in the same small `Alert` under the heading, with Retry when nobody can fix it (503, 500, timeout, 429); a locked account says how to unlock it, with no Retry; and on sign-up a 409 (address already registered) answers exactly like a new address, so the screen never reveals which addresses have an account. In-page actions (Forgot your password?, Resend email, Set a new password) are `Button` with `variant="link"`, never an anchor to `#`. Built from `PageHeader`, `AppHeader`, `Tag`, `Card`, `Alert`, `Input`, `Field`, `PasswordInput`, `PasswordRequirements`, `FieldError` and `Button`. The page content enters with `animate-page-enter` on mount, a step change plays `animate-content-enter` on the new step (none on first paint, none under reduced motion), and the card height eases between steps. A full page routed outside ConsoleLayout. The sign-in card's copy ships in English, Portuguese (Brazil) and Spanish and follows the app's Azion UI locale (`useLocale`), so the screen translates with Azion UI's own strings.

- Surface: app
- Source: `blocks/auth/auth-sign-in/auth-sign-in.vue` in `@aziontech/ui`
- MCP: `get_block("auth/auth-sign-in")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `johnSmithAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CopyButton](../../components/copy-button.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [OtpInput](../../components/otp-input.md), [PageHeader](../../components/page-header.md), [PasswordInput](../../components/password-input.md), [PasswordRequirements](../../components/password-requirements.md), [PasswordRequirements](../../components/password-requirements.md), [QrCode](../../components/qr-code.md), [Separator](../../components/separator.md), [Skeleton](../../components/skeleton.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-content-height`, `use-locale`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-microcopy`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [Data](#data) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Related](#related) · [Steps](#steps) · [Variants](#variants) · [Files](#files)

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
- O. Last used — `Tag` (email step only)
- P. Card heading — `PageHeader` (required)
- Q. Provider placeholder — `Skeleton` (while `providersLoading`)
- R. Personal token — `PasswordInput` (PersonalToken, RejectedToken and NoAccessToken)
- S. Invitation — `Input`, `PasswordInput` (Invite and InviteExpired)

What each part takes: [auth-sign-in/api.md](auth-sign-in/api.md#building-blocks).

## Data

The block takes its starting values and the request state through props and emits every action; it fetches nothing and fakes no answer. `SignInProps`, `SignInValues`, `SignInStep`, `SignInMethod`, `SignInFailure` and `SignInNoticeKind` are exported from `auth-sign-in.vue`. The card keeps its own draft (the email, the password, the reset fields) and sends it with `submit`; the outcome comes back as `loading`, then `error` or `notice`. It has no sample records of its own: the variants pass the props of each state, and `sample.ts` holds the account, apps, codes and invitations they show. PersonalToken, RejectedToken and NoAccessToken render their own card, `token-sign-in.vue` (listed in `files`), not the primary: it takes no account fields, and its contract is below the primary's.

Prop: `step` (`v-model:step`), `defaultValues`, `loading`, `error`, `notice`, `providersLoading`, `lastUsed`, `homeHref`, `docsHref`, `signUpHref`, `termsHref`, `privacyHref`.

Event: `provider-click`, `continue`, `submit`, `reset-request`, `resend`, `password-reset`.

The token card, `token-sign-in.vue` (`TokenSignInProps` and `TokenSignInFailure` are exported from it):

Prop: `loading`, `error`, `remember` (`v-model:remember`), `homeHref`, `docsHref`.

Event: `sign-in`, `update:remember`.

The invite screen, `accept-invite.vue` (`AcceptInviteProps` and `AcceptInviteLabels` are exported from it; `AuthInvitation` and `AcceptInviteValues` from `parts/accept-invite-card.vue`). `sample.ts` holds the two invitations the variants show, `sampleInvitation` and `expiredInvitation`:

Prop: `invitation`, `loading`, `error`, `homeHref`, `docsHref`, `signInHref`, `termsHref`, `privacyHref`, `labels`.

Event: `accept`.

Multi-factor authentication: the MfaCode and MfaSetup cards are parts the app renders for its MFA routes (inside `parts/sign-in-frame.vue`, as their variants do); the primary does not show them. Each takes the check through props and reports the accepted code. `account`, `setupKey` and `recoveryCodes` are required: the cards hold no sample secret, QR code or recovery codes, and only their variants pass the sample ones:

Prop / event: `account`, `setupKey`, `recoveryCodes`, `continueHref`, `signInHref`, `verify`, `verified`.

Every prop, event and type, with the go-live code: [auth-sign-in/api.md](auth-sign-in/api.md#data).

## Do

- Keep one card and one notice slot for the whole flow; swap the step body, not the page.
- Validate on submit only, then clear a field's error as the user types in it.
- After a 401, clear the password, put the message on the password field and move focus back to it.
- Keep the credentials after a 503, a 500 or a timeout; Retry re-sends the same request.
- Carry the email between steps (sign in to reset, reset back to sign in) so the user never types it twice.
- While a request is in flight, show the primary `Button` `loading`, disable the step's `fieldset` and mark the form `aria-busy`; release the lock on every outcome so Retry can run again.
- Enter the page once, on mount: `animate-page-enter motion-reduce:animate-none` on the `main` content zone, never the header. A step change swaps the step through a Vue `Transition` (`mode="out-in"`, `animate-content-enter`, no `appear`), so the first step is still and only a later step settles in.
- Let the card height follow the step: a `ResizeObserver` on the form sets the wrapper height, which eases with `transition-all duration-moderate-02 ease-productive-entrance` and clips only while it moves.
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

In full on the API page: [auth-sign-in/api.md](auth-sign-in/api.md#copy).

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

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add auth/auth-sign-in`, or read every file on [auth-sign-in/code.md](auth-sign-in/code.md).

- `blocks/auth/auth-sign-in/auth-sign-in.vue` (`Login`)
- `blocks/auth/auth-sign-in/sample.ts`
- `blocks/auth/auth-sign-in/token-sign-in.vue`
- `blocks/auth/auth-sign-in/accept-invite.vue`
- `blocks/auth/auth-sign-in/messages/en.json`
- `blocks/auth/auth-sign-in/messages/pt-BR.json`
- `blocks/auth/auth-sign-in/messages/es.json`
- `blocks/auth/auth-sign-in/lib/sign-in-copy.ts`
- `blocks/auth/auth-sign-in/lib/token-sign-in-copy.ts`
- `blocks/auth/auth-sign-in/lib/invite-copy.ts`
- `blocks/auth/auth-sign-in/lib/sign-in-rules.ts`
- `blocks/auth/auth-sign-in/composables/use-code-check.ts`
- `blocks/auth/auth-sign-in/composables/use-sign-in-copy.ts`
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
