# AccountUserProfile (`account/account-user-profile`)

> The signed-in person's profile and personal settings, on five tabs: overview of their activity, profile and bio, security, notifications and preferences. Use it for what one person sees and edits about their own account; for the people of an account use `account/account-users`.

- Surface: app
- Source: `blocks/account/account-user-profile/account-user-profile.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-user-profile")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), `janeDoeAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [ContributionGraph](../../components/contribution-graph.md), [CopyButton](../../components/copy-button.md), [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [LanguageSelect](../../components/language-select.md), [ListState](../../components/list-state.md), [PageTabs](../../components/page-tabs.md), [PasswordInput](../../components/password-input.md), [PasswordRequirements](../../components/password-requirements.md), [PasswordRequirements](../../components/password-requirements.md), [PhoneInput](../../components/phone-input.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellLink`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [ThemePicker](../../components/theme-picker.md), [Timeline](../../components/timeline.md), [Timestamp](../../components/timestamp.md), [ToggleGroup](../../components/toggle-group.md), `use-enter-from`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-form`, `azion-ui-layout`, `azion-ui-states`, `azion-ui-data-viz`, `azion-ui-microcopy`

## Asked as

user profile; my profile; profile settings; personal settings; contribution graph; platform contributions; notification preferences; security settings; perfil do usuário; configurações de perfil; contribuições na plataforma; preferências de notificação

One page for an Azion user's profile and every personal setting: their platform activity and how their account is set up. It is the body of `ConsoleLayout`'s default slot; the layout owns the rail, the header and the `main`.

## When to use

- The signed-in user's own profile page in the Azion console (`/profile`).
- Showing a user's contributions year over year next to the settings they own, so they find everything personal in one place.

## When not to use

- Managing the other members of an account: use `account/account-users`.
- Requiring multi-factor authentication for every member: use `account/account-mfa-settings`.
- Searching and exporting the account's audit log: use `account/account-activity-history`.
- Creating and revoking personal tokens: use `account/account-personal-tokens`; this page links to it with Manage tokens.

## Building blocks

- A. Header — `Avatar`, `Tag`, `Skeleton` (required)
- B. Tabs — `PageTabs`, `Tabs` (required)
- C. Year filter and metrics — `ToggleGroup`, `StatTileGroup`, `StatTile` (required)
- D. Contribution graph — `Card`, `ContributionGraph`, `ToggleGroup` (required)
- E. Contribution history — `Card`, `Timeline`, `Tag`, `Button`, `ListState`, `EmptyState` (required)
- F. Settings tabs — `SettingsGroup`, `SettingsRow`, `Card`, `Item`, `Input`, `Textarea`, `Select`, `PhoneInput`, `LanguageSelect`, `Switch`, `PasswordInput`, `PasswordRequirements`, `Alert`, `ThemePicker` (required)
- G. Unsaved changes — `SaveBar`, `ConfirmDialog`, `Button`, `Kbd` (required)

What each part takes: [account-user-profile/api.md](account-user-profile/api.md#building-blocks).

## Data

The block fetches nothing. It takes its data through props and hands edits back through events; `sample.ts` holds the person the preview passes, and the page never imports it: with no `profile` it shows its not-found state. `sample-requests.ts` answers Save and the multi-factor switch in the preview the way your app does. The types live in `user-profile-model.ts`.

| Prop | Type | What it does |
| --- | --- | --- |
| `profile` | `UserProfileData` | Identity, contact and visibility. Left out with no `loading` and no `error`, the page shows its not-found state. |
| `years` | `UserProfileYearActivity[]` | Metrics, daily contributions and history per year, newest first. Left out, the overview has no year. |
| `securityPolicy` | `UserProfileSecurityPolicy` | SSO and SCIM management, multi-factor state and policy, token summary. Left out, a password account with multi-factor off and no token. |
| `notifications` | `UserProfileNotificationSettings` | Notification email, digests, alerts and product news. Left out, every one is off. |
| `preferences` | `UserProfilePreferences` | Keyboard shortcuts and Reduce motion. Left out, shortcuts are on and motion is not reduced. |
| `loading` | `boolean` | Skeletons in the header, metrics, graph, history and settings tabs. |
| `error` | `ResourceErrorInput` | A danger `Alert` with Try again replaces the page. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `disablingMfa` | `boolean` | The request that turns multi-factor off is in flight: the dialog stays open and Turn off spins; when it ends with no `disableMfaError`, the dialog closes. |
| `disableMfaError` | `string` | Why turning multi-factor off was refused, shown in the dialog, which stays open for another try. |
| `labels` | `UserProfileLabels` | Copy that replaces the English defaults, key by key; the parts take the same `labels`. |
| `v-model:active-tab` | `UserProfileTab` | The open tab. |
| `v-model:selected-year` | `number` | The year of the overview; moves to the newest year when it has none. |
| `v-model:theme` | `ThemePickerValue` | The console theme, applied on change and never part of Save. |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(payload)` | Save in the `SaveBar`: the profile, the notifications and the preferences. |
| `retry` | `(event)` | Try again on a failed load. |
| `upload-avatar` | `(event)` | Upload in the picture row; the app opens the picker and stores the file. |
| `remove-avatar` | `(event)` | Remove in the picture row. |
| `manage-tokens` | `(event)` | Manage tokens in the security tab. |
| `change-password` | `(event, change)` | The new password passed validation; `change` carries the current and the new one. |
| `mfa-change` | `(enabled)` | Multi-factor authentication was turned on, or turning it off was confirmed in its dialog. |
| `view-watched` | `(event)` | The link to the watched items was pressed. |

To go live, pass the user's records from the Azion API, store the picture on `@upload-avatar` and `@remove-avatar` and pass the new `profile.avatar` (unsaved edits in the other fields stay), persist on `@save` and write every record you saved back to its prop (that tab resets and the `SaveBar` closes when nothing else is edited), and pass a fresh `securityPolicy` on `@mfa-change` (with the new `mfaEnabled` when the change worked, or a copy with the old one when turning it on failed, which puts the switch back):

```vue
<script setup lang="ts">
  import {
    changePassword,
    removeAvatar,
    saveProfile,
    setMfa,
    uploadAvatar,
    useUserProfile
  } from '@/api'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import AccountUserProfile from './account-user-profile.vue'

  const router = useRouter()
  const { data, pending, error, refresh } = useUserProfile()
  const disablingMfa = ref(false)
  const disableMfaError = ref('')
  const onMfaChange = async (enabled: boolean) => {
    disablingMfa.value = !enabled
    disableMfaError.value = ''
    try {
      await setMfa(enabled)
    } catch {
      if (!enabled) disableMfaError.value = 'Could not turn it off. Try again.'
    }
    await refresh()
    disablingMfa.value = false
  }
</script>

<template>
  <AccountUserProfile
    :profile="data?.profile"
    :years="data?.years"
    :security-policy="data?.securityPolicy"
    :notifications="data?.notifications"
    :preferences="data?.preferences"
    :loading="pending"
    :error="error"
    :disabling-mfa="disablingMfa"
    :disable-mfa-error="disableMfaError"
    @save="saveProfile"
    @retry="refresh"
    @upload-avatar="uploadAvatar"
    @remove-avatar="removeAvatar"
    @manage-tokens="router.push('/account/personal-tokens')"
    @change-password="(_event, change) => changePassword(change)"
    @mfa-change="onMfaChange"
    @view-watched="router.push('/account/watched')"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.

## Do

- Keep the avatar small and the facts short: one line under the name.
- Keep identifiers and timestamps in the rail's `KeyValueList`, each ID with a `CopyButton`, and the sign-in summary in the card below it.
- Put each filter above everything it changes: the year above the metrics, the category in the graph card over the graph and the history.
- Say who locks a setting and why when the organization's identity provider manages it.
- Keep every personal setting on this page, behind its tabs, with one `SaveBar`.
- Apply Reduce motion across the whole app once it is saved, not only on this page.

## Don't

- Don't add a highlights card, a large cover picture or organization directory widgets to the overview.
- Don't let the user change a password or turn off multi-factor when the organization manages them.
- Don't fake a save with a timer; persist on `@save`.
- Don't drop the Reduce motion switch because the system setting exists: some people want less motion in the console only.
- Don't send a password or a multi-factor change through `@save`; they have their own events.
- Don't put Edit profile or copy-link buttons in the header; the tabs already edit in place.
- Don't put an editable field in the rail; it shows saved values only.
- Don't place a filter beside or below content it changes, such as a year picker next to the graph that also changes the metrics above it.

## Copy

- **Translate or reword through `labels`:** every string lives in `user-profile-copy.ts`; pass `labels` with any key (`{ tabOverview: 'Visão geral' }`) to replace it.
- History titles are past tense and name the product: "Deployed 14 releases across 3 Applications".
- Product names follow the Azion catalog: Applications, Functions, Object Storage, Web Application Firewall, Agent.

## Accessibility

- `ContributionGraph` is a grid: arrow keys move by day and week, Enter picks a day, Escape clears it, and a live region reads the focused day.
- The year and category filters are `ToggleGroup`s (a `radiogroup` each, named Contribution year and Contribution category); every control in a `SettingsRow` carries an accessible name that matches its row.

## States

- Default: the Overview tab for 2026 with year filter, metrics, the contribution graph and the history.
- Profile: the Profile and bio tab (`active-tab` is `profile`).
- Security: the Security and access tab (`active-tab` is `security`) for an account that signs in with a password.
- SecuritySso: the same tab with `securityPolicy.ssoManaged` and `mfaEnforced` on; the controls are locked and say why.
- Notifications: the Notifications tab (`active-tab` is `notifications`).
- Preferences: the Preferences tab (`active-tab` is `preferences`).
- Empty: a new user (`years` holds one year with no contributions); zero metrics, an empty graph and the Timeline's empty state for the history.
- Loading: the first load (`loading`); skeletons in the header, the metrics, the graph and the history.
- Error: the profile did not load (`error` is set); a danger Alert with Try again replaces the page.

## Related

- `account/account-mfa-settings`: multi-factor policy for every member.
- `account/account-personal-tokens`: creating and revoking tokens.
- `account/account-activity-history`: the account's audit log.

## Variants

- `Default` — primary (the files below)
- `Profile` — Use to open on Profile and bio: personal information, contact and links, and who sees the contributions.
- `Security` — Use to open on Security and access for a person who signs in with a password: password fields, multi-factor and personal tokens.
- `SecuritySso` — Use when the SSO provider of the organization manages the password and requires multi-factor: the controls are locked and say why.
- `Notifications` — Use to open on Notifications: the notification email, the scheduled digests, the real-time alerts and product news.
- `Preferences` — Use to open on Preferences: the theme, reduced motion and the keyboard shortcuts switch.
- `Empty` — Use for a new person with no contribution yet: zero totals, an empty graph and an empty history.
- `Loading` — Use on the first load: Skeletons in the header, the totals, the graph and the history.
- `Error` — Use when the profile did not load: a danger alert with the reason and Try again replaces the page; a 403 or a 404 shows its own state instead.

Each variant is the same screen in another state: `get_block("account/account-user-profile", { variant })`, or the file under `blocks/account/account-user-profile/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-user-profile`, or read every file on [account-user-profile/code.md](account-user-profile/code.md).

- `blocks/account/account-user-profile/account-user-profile.vue` (`Default`)
- `blocks/account/account-user-profile/sample.ts`
- `blocks/account/account-user-profile/sample-requests.ts`
- `blocks/account/account-user-profile/user-profile-model.ts`
- `blocks/account/account-user-profile/user-profile-copy.ts`
- `blocks/account/account-user-profile/parts/profile-header.vue`
- `blocks/account/account-user-profile/parts/profile-about.vue`
- `blocks/account/account-user-profile/parts/profile-overview.vue`
- `blocks/account/account-user-profile/parts/profile-bio-tab.vue`
- `blocks/account/account-user-profile/parts/profile-security-tab.vue`
- `blocks/account/account-user-profile/parts/profile-notifications-tab.vue`
- `blocks/account/account-user-profile/parts/profile-preferences-tab.vue`
- `blocks/account/account-user-profile/parts/profile-select.vue`
- `blocks/account/account-user-profile/composables/use-profile-focus.ts`
- `blocks/account/account-user-profile/composables/use-profile-form.ts`
