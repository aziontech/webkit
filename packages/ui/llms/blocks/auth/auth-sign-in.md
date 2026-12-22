# AuthSignIn (`auth/auth-sign-in`)

> The signed-out screens of a platform app, frame included: a full-height page with the signed-out `AppHeader` (the product mark and a Documentation button) over a centred column that holds one `Card` and the prompt and terms under it. It serves /login, /signup and /signup/verify, and the signed-in hand-offs that share the frame: the OAuth authorize screen (scopes, Allow / Deny) and device or CLI authorization (compare the code, Confirm). A person who follows an invite link lands on the Invite screen (`accept-invite.vue`): who invited which address to which account and role, the address read-only for password managers with a description that says why it cannot change, a full name and a new password checked by `PasswordRequirements`, and an `accept` event the app answers with `loading` and `error`; an expired invitation swaps the form for a warning that names who to ask and Return to sign in. An app that signs in with an Azion personal token instead of an account uses the PersonalToken variant (`token-sign-in.vue`): one masked `PasswordInput` for the token, a link to where tokens are created, a Remember for this tab option, and a `sign-in` event that hands the token to the app, which answers with `loading` and `error`. The Google and GitHub buttons lead the card, over an “or” `Separator`. The card opens on a `PageHeader` and signs in in two steps: email, then password. Each field is a `Field` whose `Field.Label` sits over an `Input`, or over a `PasswordInput` with `PasswordRequirements`; a `FieldError` (email) or `Field.Error` (password) appears only after the primary action. While a request is in flight the primary `Button` shows its loading state and the step's fieldset is disabled. The rest is `Button`, `IconButton` in a `Tooltip`, a `Tag` and an `Alert`. Errors follow one rule: the error goes on the thing the user has to change, and auth never toasts. Each error story is the primary flow with one endpoint response, on the same two-step card's password step. A 401 goes on the password field (cleared, `invalid`, its `Field.Error` in neutral words, focused), because it is the one field on the step and the one the user retypes; an outcome no field can fix goes in the same small `Alert` under the heading, with Try again when nobody can fix it (503, 500, timeout, 429); a locked account says how to unlock it, with no Try again; and on sign-up a 409 (address already registered) answers exactly like a new address, so the screen never reveals which addresses have an account. In-page actions (Forgot your password?, Resend email, Set a new password) are `Button` with `variant="link"`, never an anchor to `#`. Built from `PageHeader`, `AppHeader`, `Tag`, `Card`, `Alert`, `Input`, `Field`, `PasswordInput`, `PasswordRequirements`, `FieldError` and `Button`. The page content enters with `animate-page-enter` on mount, a step change plays `animate-content-enter` on the new step (none on first paint, none under reduced motion), and the card height eases between steps. A full page routed outside ConsoleLayout. The sign-in card's copy ships in English, Portuguese (Brazil) and Spanish and follows the app's Azion UI locale (`useLocale`), so the screen translates with Azion UI's own strings.

- Surface: app
- Source: `blocks/auth/auth-sign-in/auth-sign-in.vue` in `@aziontech/ui`
- MCP: `get_block("auth/auth-sign-in")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `johnSmithAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CopyButton](../../components/copy-button.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [OtpInput](../../components/otp-input.md), [PageHeader](../../components/page-header.md), [PasswordInput](../../components/password-input.md), [PasswordRequirements](../../components/password-requirements.md), [PasswordRequirements](../../components/password-requirements.md), [QrCode](../../components/qr-code.md), [Separator](../../components/separator.md), [Skeleton](../../components/skeleton.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-content-height`, `use-locale`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-microcopy`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [Data](#data) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Related](#related) · [Steps](#steps) · [Variants](#variants) · [Files](#files)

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
- O. Last used — `Tag` (email step only)
- P. Card heading — `PageHeader` (required)
- Q. Provider placeholder — `Skeleton` (while `providersLoading`)
- R. Personal token — `PasswordInput` (PersonalToken, RejectedToken and NoAccessToken)
- S. Invitation — `Input`, `PasswordInput` (Invite and InviteExpired)

What each part takes: [auth-sign-in/api.md](auth-sign-in/api.md#building-blocks).

## Data

In full on the API page: [auth-sign-in/api.md](auth-sign-in/api.md#data).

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
- After a 401, don't say which half of the pair was wrong (it confirms the address exists), don't offer Try again and don't raise a card notice: the password field is the retry.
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
- Every step change moves focus into the step it opens: its field, or the text of Check your inbox.
- The notice uses the `Alert` role from the component; no second live region for the same message.
- Every transition sets `motion-reduce:transition-none` and `motion-reduce:transform-none`: the column appears in place and the card height jumps.
- The provider placeholder is announced once by its status name; the `Skeleton` bars are decorative.
- Social buttons are `type="button"`, so Enter in the email field submits the email.
- MFA: the code field is named by its label (`Authentication code`, `Recovery code`), keeps its help text and shows a rejection's reason in its `Field.Error`; the QR code is an image named after the account, and the setup key is real text.
- Consent and device authorization: the card body is a `section` named by its `h1` (`aria-labelledby`); the scope list is an `Item.List` in a flush `Card` (`:padded="false"`) named by its heading (`Acme Deploy will be able to`), each scope a `listitem` led by a small decorative success circle check; the request details are a `KeyValueList` named `Request details`.

## States

- Login: default props, email step; the file walks through password, reset, sent and new-password.
- SignUp: a work email and a password checked by `PasswordRequirements`, or Google or GitHub. Sign up emits `submit` `(event, { email, password })` and `provider-click`; when `loading` ends with no `error` the card says where the link went (or the app routes to CheckInbox). A failed request sets `error`: `service-unavailable`, `server-error`, `timeout` and `rate-limited` carry their own sign-up copy, any other text is a danger notice, all with Try again that repeats the request (the kept values, or the provider); `email-taken` answers like a new address. `homeHref`, `docsHref`, `signInHref`, `termsHref`, `privacyHref` and `labels` set links and words.
- SessionExpired: `step="password"`, the email in `defaultValues`, `notice="session-expired"`: an info notice that clears on the next action.
- Submitting: `loading` on the password step, the in-flight lock above.
- ProvidersLoading: `providersLoading`, the provider placeholder above.
- CheckInbox: the `/signup/verify` card: where the link went (`email`), the resend prompt, a secondary Return to sign in (`signInHref`). Resend email emits `resend` `(event, email)`; when `loading` ends with no `error` the card confirms the new link, and a failed resend sets `error`, a notice with Try again.
- IncorrectCredentials: `error="bad-credentials"`, a 401 on Sign in: the password field `invalid` with its `Field.Error`, cleared and focused; no notice, no action.
- ServiceUnavailable: `error="service-unavailable"`, a 503: a warning notice with Try again.
- ServerError: `error="server-error"`, a 500: a danger notice with Try again.
- Timeout: `error="timeout"`, no response: the 500 notice in warning, with Try again.
- EmailAlreadyRegistered: a 409 on Sign up: the same Check your inbox notice as a new address, so it reveals nothing.
- MfaSetup: three numbered steps: a `QrCode` of the `otpauth://` URI from `account` and `setupKey` (issuer, account, secret), the setup key with its `CopyButton`, then an `OtpInput` in a `Field`. The code submits on `complete` or Verify code and emits `verify` `(event, code)`; after `loading`, the `error` cases of MfaCode. On `verified` the app passes the `recoveryCodes` the API issues once: a success notice, the codes in a monospace list with Download and Copy, and an `I saved these codes` checkbox that Continue to Console (`continueHref`) waits for, so MfaCode's recovery path always has codes. The card decides nothing on its own.
- MfaCode: the challenge after the password: a 6-digit `OtpInput`, focused when the challenge opens (not with `autofocus`); Use a recovery code (an 8-character alphanumeric `OtpInput` grouped by 4) and Sign in with another account (`otherAccountHref`). A full code emits `verify` `(event, { code, type })` (`type` is `app` or `recovery`); after `loading`, `error` (`rejected` on the field, cleared and focused; `unreachable` a warning notice with Try again; a message a danger notice with Try again) or `verified`, which shows Signed in and locks the card. `account` names the address in the code help.
- OauthConsent: fed by `client`, `account` and `scopes`: the app (square `Avatar` with its initials), the account in an outlined `Item`, the redirect URL as a link and where to revoke (`authorizedAppsHref` links the Authorized apps page; pass it only when the app has that route; empty, the page is named in plain text), then Deny / Allow. Allow emits `allow` `(event, scopes)`, Deny `deny` `(event)`; with `loading` the pressed answer spins. The app records `result` (`allowed` a `success` notice, `denied` an `info` one) or sets `error`, a danger notice whose Try again resends the answer.
- DeviceAuthorization: fed by `request`, `account` and `scopes`: the code (`WDJB-MJHT`), the request details in a split `KeyValueList`, the account and the two scopes, then Cancel / Confirm (`cancel`, `confirm` `(event, code)`). `Code does not match? Enter the code` swaps to an 8-character alphanumeric `OtpInput` grouped by 4 that emits `verify` `(event, code)`, with `error` `rejected` and `unreachable` as in MfaCode; a check that ends without an error returns to the confirm step with the `request` the app passes back. `result`: `connected` reports `success`, `canceled` `info`.
- PersonalToken: one masked monospace field with show and hide, a link to how tokens are made, required and no-spaces checks, Remember for this tab (off), then `sign-in` `(event, token)`, answered with `loading` and `error`.
- RejectedToken: `error="rejected"`, a 401: no notice; the cleared field `invalid` with the reason in its `Field.Error`, focused (section R).
- Locked: `error="locked"` on the password step: a danger notice that says how to unlock it, no Try again, credentials kept.
- RateLimited: `error="rate-limited"`, a 429 on Sign in: a warning notice with Try again, credentials kept.
- LinkExpired: `step="reset"`, `notice="link-expired"`, a reset link that expired or was already used: a warning notice asks for the email so a new link goes out; the field starts empty, and Send reset link emits `reset-request` `(event, email)`.
- Invite: section S on `sampleInvitation`: the heading names the account, the lead the inviter, address and role; the read-only address, Full name and a new password with its requirements; Accept invitation emits `accept`, answered with `loading` and `error` (a danger notice with Try again over the kept entries).
- InviteExpired: `expiredInvitation`, no form: the warning notice names who to ask, and Return to sign in is the one action; no footer prompt.
- NoAccessToken: `error="no-access"`, a 403: as RejectedToken, the `Field.Error` asking for a token with access.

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

`Login` (primary) · `SignUp` · `SessionExpired` · `ProvidersLoading` · `Submitting` · `CheckInbox` · `IncorrectCredentials` · `ServiceUnavailable` · `ServerError` · `Timeout` · `Locked` · `RateLimited` · `LinkExpired` · `EmailAlreadyRegistered` · `MfaSetup` · `MfaCode` · `OauthConsent` · `DeviceAuthorization` · `PersonalToken` · `RejectedToken` · `NoAccessToken` · `Invite` · `InviteExpired`. What each one shows: [auth-sign-in/api.md](auth-sign-in/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add auth/auth-sign-in`, or read every file on [auth-sign-in/code.md](auth-sign-in/code.md).
