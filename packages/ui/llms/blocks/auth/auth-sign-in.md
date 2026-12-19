# AuthSignIn (`auth/auth-sign-in`)

> The signed-out screens of a platform app, frame included: a full-height page with the signed-out `AppHeader` (the product mark and a Documentation button) over a centred column that holds one `Card` and the prompt and terms under it. It serves /login, /signup and /signup/verify, and the signed-in hand-offs that share the frame: the OAuth authorize screen (scopes, Allow / Deny) and device or CLI authorization (compare the code, Confirm). A person who follows an invite link lands on the Invite screen (`accept-invite.vue`): who invited which address to which account and role, the address read-only for password managers with a description that says why it cannot change, a full name and a new password checked by `PasswordRequirements`, and an `accept` event the app answers with `loading` and `error`; an expired invitation swaps the form for a warning that names who to ask and Return to sign in. An app that signs in with an Azion personal token instead of an account uses the PersonalToken variant (`token-sign-in.vue`): one masked `PasswordInput` for the token, a link to where tokens are created, a Remember for this tab option, and a `sign-in` event that hands the token to the app, which answers with `loading` and `error`. The Google and GitHub buttons lead the card, over an “or” `Separator`. The card opens on a `PageHeader` and signs in in two steps: email, then password. Each field is a `Field` whose `Field.Label` sits over an `Input`, or over a `PasswordInput` with `PasswordRequirements`; a `FieldError` (email) or `Field.Error` (password) appears only after the primary action. While a request is in flight the primary `Button` shows its loading state and the step's fieldset is disabled. The rest is `Button`, `IconButton` in a `Tooltip`, a `Tag` and an `Alert`. Errors follow one rule: the error goes on the thing the user has to change, and auth never toasts. Each error story is the primary flow with one endpoint response, on the same two-step card's password step. A 401 goes on the password field (cleared, `invalid`, its `Field.Error` in neutral words, focused), because it is the one field on the step and the one the user retypes; an outcome no field can fix goes in the same small `Alert` under the heading, with Retry when nobody can fix it (503, 500, timeout, 429); a locked account says how to unlock it, with no Retry; and on sign-up a 409 (address already registered) answers exactly like a new address, so the screen never reveals which addresses have an account. In-page actions (Forgot your password?, Resend email, Set a new password) are `Button` with `variant="link"`, never an anchor to `#`. Built from `PageHeader`, `AppHeader`, `Tag`, `Card`, `Alert`, `Input`, `Field`, `PasswordInput`, `PasswordRequirements`, `FieldError` and `Button`. The page content enters with `animate-page-enter` on mount, a step change plays `animate-content-enter` on the new step (none on first paint, none under reduced motion), and the card height eases between steps. A full page routed outside ConsoleLayout. The sign-in card's copy ships in English, Portuguese (Brazil) and Spanish and follows the app's Azion UI locale (`useLocale`), so the screen translates with Azion UI's own strings.

- Surface: app
- Source: `blocks/auth/auth-sign-in/auth-sign-in.vue` in `@aziontech/ui`
- MCP: `get_block("auth/auth-sign-in")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `johnSmithAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CopyButton](../../components/copy-button.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [OtpInput](../../components/otp-input.md), [PageHeader](../../components/page-header.md), [PasswordInput](../../components/password-input.md), [PasswordRequirements](../../components/password-requirements.md), [PasswordRequirements](../../components/password-requirements.md), [QrCode](../../components/qr-code.md), [Separator](../../components/separator.md), [Skeleton](../../components/skeleton.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-content-height`, `use-locale`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-microcopy`

## Asked as

102 request phrases: [auth-sign-in/api.md](auth-sign-in/api.md#asked-as).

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

In full on the API page: [auth-sign-in/api.md](auth-sign-in/api.md#data).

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

In full on the API page: [auth-sign-in/api.md](auth-sign-in/api.md#states).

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

`Login` (primary) · `SignUp` · `SessionExpired` · `ProvidersLoading` · `Submitting` · `CheckInbox` · `IncorrectCredentials` · `ServiceUnavailable` · `ServerError` · `Timeout` · `Locked` · `RateLimited` · `LinkExpired` · `EmailAlreadyRegistered` · `MfaSetup` · `MfaCode` · `OauthConsent` · `DeviceAuthorization` · `PersonalToken` · `RejectedToken` · `NoAccessToken` · `Invite` · `InviteExpired`. What each one shows: [auth-sign-in/api.md](auth-sign-in/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add auth/auth-sign-in`, or read every file on [auth-sign-in/code.md](auth-sign-in/code.md).
