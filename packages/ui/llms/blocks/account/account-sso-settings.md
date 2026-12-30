# AccountSsoSettings (`account/account-sso-settings`)

> Single sign-on for an account. An owner connects a SAML or OIDC identity provider, verifies the email domain, tests the sign-in and only then requires it for everyone, while owners keep a way back in. For the sign-in screen use `auth/auth-sign-in`; for a second factor use `account/account-mfa-settings`.

- Surface: app
- Source: `blocks/account/account-sso-settings/account-sso-settings.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-sso-settings")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [RadioGroup](../../components/radio-group.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Textarea](../../components/textarea.md), [Timestamp](../../components/timestamp.md), `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`, `utils/resource-error`
- Skills: `azion-ui-form`, `azion-ui-create-surface`, `azion-ui-errors`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

single sign-on settings; sso settings; configure saml; configure oidc; identity provider; require sso; verify email domain; configurar sso; login único; provedor de identidade; exigir sso

Single sign-on for a whole account. An owner connects the company's identity provider, proves the email domain, tests the sign-in and only then requires it for everyone. The order is the safety: nothing changes for other people until the test works, and account owners always keep a password with MFA, so a broken provider never locks the account. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- The account or organization page where an owner sets up SAML or OIDC sign-in.
- Replacing an expired certificate, rotating a client secret, or turning the requirement on or off.

## When not to use

- The sign-in screen people see: use `auth/auth-sign-in`.
- A second factor for the account: use `account/account-mfa-settings`.
- Inviting or removing people: use `account/account-users`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Single sign-on`, one sentence, and a Documentation link.

### B. Before the settings — `Card`, `EmptyState`, `Skeleton`, `Alert` (conditional)

One state at a time takes the page: skeleton cards on the first load, a danger `Alert` with Try again when the load failed, and an `EmptyState` when SSO is not set up (Set up single sign-on), not in the plan (Request single sign-on), or not the reader's to change (no action).

### C. Identity provider — `SettingsGroup`, `Item`, `SettingsRow`, `StatusIndicator`, `KeyValueList`, `Timestamp` (required)

The provider's name, protocol and state, Edit details, the values worth checking, two to a row and a long URL on a row of its own (never the certificate text or the secret), when the certificate expires as a date and the last successful test as a relative time, so both fit one row on a phone, and Test connection. The test is the primary button until it works once. A failed test shows a danger `Alert` with the reason above the card.

### D. Email domain — `CopyText` (required)

The domain and its state. Until it is verified, the TXT record to add with a copy button per value, and Check again.

### E. Sign-in policy — `Switch`, `ConfirmDialog` (required)

Require SSO for everyone is off and disabled, with the reason under it, until the domain is verified, the last test worked and one owner has MFA. Turning it on asks first and says how many people change and which owners can still get in; with one such owner the note is a warning. Turning it off always works, and asks too. Confirmed, it emits `require` or `relax` and waits for your page: the switch keeps its state, disabled, the dialog's button spins while `requiring` or `relaxing` is set, and `requireError` or `relaxError` shows in the dialog for another try.

### F. Owner recovery — `SettingsRow`, `StatusIndicator`, `CopyText` (required)

The owners who sign in with a password and MFA while SSO is required, and the page where they do it. It is a fact, not a setting: it has no switch.

### G. Disconnect — `SettingsGroup`, `SettingsRow`, `Button`, `ConfirmDialog` (required)

Disabled with its reason while SSO is required. The `ConfirmDialog` asks for the provider's name to be typed. The provider stays until your page takes `connection` away: the dialog stays open while `deleting` is set and shows `deleteError` in a danger `Alert` so the person can try again.

### H. Details drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `RadioGroup`, `Textarea`, `PasswordInput`, `Kbd` (required)

One form in the order the work happens: name and domain, protocol, the values to copy to the provider, then the values it gives back. Changing the protocol keeps what was typed. A saved secret is never shown; empty keeps it. Saving while SSO is required asks first, because untested details turn the requirement off. Leaving with changes asks first.

## Data

The block takes everything through props and emits every action; it fetches nothing. The types are exported from `account-sso-settings.vue`, and `sample.ts` holds what the variants pass; `sample-requests.ts` answers its events the way your app does.

| Prop | Type | What it does |
| --- | --- | --- |
| `connection` | `SsoSettingsConnection \| null` | The saved provider. Left out, the page says SSO is not set up. |
| `test` | `SsoSettingsTest` | The last test sign-in: `pending`, `running`, `success` or `error` with its `message`. Set it back to `pending` after a save. |
| `domain` | `SsoSettingsDomain \| null` | The email domain, its state and the TXT record. |
| `owners` | `SsoSettingsOwner[]` | The account owners; only one with `mfaEnabled` counts as a recovery path. |
| `peopleCount` | `number` | How many people the requirement changes, owners left out. Left out, the dialog says everyone but account owners. |
| `serviceProvider` | `SsoSettingsServiceProvider \| null` | The values to copy to the provider. Left out, the drawer says they appear after the first save. |
| `recoveryUrl` | `string` | The sign-in page that takes an owner's password. |
| `available` | `boolean` | `false` when the plan has no SSO. |
| `loading` | `boolean` | The first load is in flight. |
| `error` | `ResourceErrorInput` | Why the load failed. A typed `ResourceError` with 401 or 403 shows the permission state, 404 or 410 not found, others an `Alert`. |
| `saving` | `boolean` | The save is in flight. The drawer closes when it ends with no `saveError`. |
| `saveError` | `string` | Why the save failed, in the drawer; the form is kept. |
| `deleting` | `boolean` | The disconnect request is in flight: the dialog stays open and Disconnect spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the disconnect was refused, shown in the dialog, which stays open for another try. |
| `required` | `boolean` | Whether everyone but the owners must use SSO; the switch shows it. Change it when the request ends well. |
| `requiring` | `boolean` | The request that requires SSO is in flight: the dialog stays open and Require SSO spins; when it ends with no `requireError`, the dialog closes. |
| `requireError` | `string` | Why the account still does not require SSO, shown in the dialog, which stays open for another try. |
| `relaxing` | `boolean` | The request that stops requiring SSO is in flight: the dialog stays open and Stop requiring SSO spins; when it ends with no `relaxError`, the dialog closes. |
| `relaxError` | `string` | Why the account still requires SSO, shown in the dialog, which stays open for another try. |
| `editing` | `boolean` | `v-model:editing`: whether the details drawer is open. |
| `labels` | `SsoSettingsLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(event, value)` | Save details with a valid form. While SSO is required the reader confirmed that it stops: save the details and turn it off in one request. |
| `test` | `(event)` | Test connection. |
| `verify-domain` | `(event)` | Check again. |
| `disconnect` | `(event)` | The disconnect dialog was confirmed; the provider stays until your page removes it. |
| `request-access` | `(event)` | Request single sign-on. |
| `retry` | `(event)` | Try again after a failed load. |
| `require` | `(event)` | The require dialog was confirmed; `required` stays `false` until your page changes it. |
| `relax` | `(event)` | The stop dialog was confirmed; `required` stays `true` until your page changes it. |

To go live, render the page from a route that owns the requests:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { removeSso, saveSso, setRequired, testSso, useSso } from '@/api'
  import AccountSsoSettings from './account-sso-settings.vue'

  const { data, pending, error, refresh } = useSso()

  const requiring = ref(false)
  const requireError = ref('')
  const requireSso = async () => {
    requiring.value = true
    requireError.value = ''
    try {
      await setRequired(true)
      await refresh()
    } catch {
      requireError.value = 'Could not require SSO. Try again.'
    }
    requiring.value = false
  }

  const relaxing = ref(false)
  const relaxError = ref('')
  const relaxSso = async () => {
    relaxing.value = true
    relaxError.value = ''
    try {
      await setRequired(false)
      await refresh()
    } catch {
      relaxError.value = 'Could not stop requiring SSO. Try again.'
    }
    relaxing.value = false
  }

  const deleting = ref(false)
  const deleteError = ref('')
  const disconnect = async () => {
    deleting.value = true
    deleteError.value = ''
    try {
      await removeSso()
      await refresh()
    } catch {
      deleteError.value = 'Could not disconnect the provider. Try again.'
    }
    deleting.value = false
  }
</script>

<template>
  <AccountSsoSettings
    v-bind="data"
    :loading="pending"
    :error="error"
    :requiring="requiring"
    :require-error="requireError"
    :relaxing="relaxing"
    :relax-error="relaxError"
    :deleting="deleting"
    :delete-error="deleteError"
    @save="(_event, value) => saveSso(value)"
    @test="testSso"
    @disconnect="disconnect"
    @require="requireSso"
    @relax="relaxSso"
    @retry="refresh"
  />
</template>
```

The server keeps the same rules: it refuses the requirement without a verified domain, a working test and an owner with MFA, and it always accepts an owner's password with MFA.

## Do

- Keep SSO optional until a test sign-in works, and say why the switch is disabled.
- Name the owners who can still get in before the requirement starts.
- Turn the requirement off when the details change, and ask for a new test.
- Say what the provider answered when a test fails, and what to fix.

## Don't

- Don't offer a switch that takes the password away from owners.
- Don't show the client secret or put it back in the field.
- Don't disconnect a provider people are required to use.
- Don't block turning the requirement off, even when the test fails.

## Copy

- **Translate or reword through `labels`:** every string lives in `sso-settings-copy.ts`; pass `labels` with any key (`{ requireTitle: 'Exigir SSO de todos' }`) to replace it.
- **States:** `Connected`, `Not tested`, `Test failed`; `Verified`, `Waiting for the DNS record`, `Record not found`.
- **Actions:** `Set up single sign-on`, `Test connection`, `Check again`, `Require SSO`, `Stop requiring SSO`, `Disconnect`.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The switch is named Require SSO for everyone, and its reason is its description while it is disabled.
- States are text, not color, and announce when they change.
- URLs, records and certificates stay left to right in a right-to-left page.
- Every dialog returns focus to its trigger; Save with an error moves focus to the first field in error.

## States

- Default: connected, verified and tested; SSO is optional and can be required.
- NotSetUp: `connection` left out; one action, Set up single sign-on.
- SamlDetails: the drawer open on an empty SAML form.
- OidcDetails: the drawer open on a saved OIDC provider, its secret kept.
- DomainPending: the TXT record to add; the switch waits for it.
- TestError: `test` with `error`; the reason in an `Alert`, and the switch waits for a working test.
- Required: `required` is `true`; Disconnect waits, and owners keep their way in.
- Unavailable: `available` is `false`; one action, Request single sign-on.
- NoAccess: `error` with status 403; no action.
- Loading: skeleton cards under the heading.
- Error: an `Alert` with Try again.

## Related

- `auth/auth-sign-in`: the screen people sign in on.
- `account/account-mfa-settings`: the second factor of the account.
- `account/account-users`: the people the requirement changes.
- `account/account-user-profile`: what one person sees when SSO manages their sign-in.

## Variants

- `Default` — primary (the files below)
- `NotSetUp` — Use before anyone connects a provider: leave `connection` out.
- `SamlDetails` — Use while an owner sets up SAML: open the drawer with `v-model:editing`.
- `OidcDetails` — Use while an owner edits an OIDC provider: the saved secret is never shown.
- `DomainPending` — Use after the first save: the DNS record to add, and SSO that cannot be required yet.
- `TestError` — Use when the test sign-in failed: pass `test` with `error` and the reason.
- `Required` — Use when everyone must use SSO: pass `required`. Owners still get in with a password and MFA.
- `Unavailable` — Use when the plan has no SSO: pass `available` as false, and answer `request-access`.
- `NoAccess` — Use when the reader is not an owner: pass the 403 in `error`.
- `Loading` — Use on the first load: pass `loading`.
- `Error` — Use when the settings did not load: pass the message in `error`, and answer `retry`.

Each variant is the same screen in another state: `get_block("account/account-sso-settings", { variant })`, or the file under `blocks/account/account-sso-settings/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-sso-settings`, or read every file on [account-sso-settings/code.md](account-sso-settings/code.md).

- `blocks/account/account-sso-settings/account-sso-settings.vue` (`Default`)
- `blocks/account/account-sso-settings/lib/sso-form.ts`
- `blocks/account/account-sso-settings/parts/sso-connection-card.vue`
- `blocks/account/account-sso-settings/parts/sso-connection-drawer.vue`
- `blocks/account/account-sso-settings/parts/sso-domain-card.vue`
- `blocks/account/account-sso-settings/parts/sso-page-state.vue`
- `blocks/account/account-sso-settings/parts/sso-policy-card.vue`
- `blocks/account/account-sso-settings/parts/sso-recovery-card.vue`
- `blocks/account/account-sso-settings/parts/sso-request-dialog.vue`
- `blocks/account/account-sso-settings/sample.ts`
- `blocks/account/account-sso-settings/sample-requests.ts`
- `blocks/account/account-sso-settings/sso-settings-copy.ts`
