# AccountUserProfile (`account/account-user-profile`)

> An Azion user's profile and personal settings, the body of ConsoleLayout's default slot. A compact header (`Avatar`, name, accent role `Tag`) opens it, then flush, sticky `PageTabs`: Overview, Profile and bio, Security and access, Notifications and Preferences. From 876px the tab content sits beside a sticky rail: an Account details `KeyValueList` (User ID and email with `CopyButton`, time zone, website, join year, last sign-in, profile updated) and below it a Sign-in and security card. Overview opens with a year `ToggleGroup` (a `Select` past five years) above the `StatTile`s, a `ContributionGraph` card with a category filter, and a `Timeline` history. Settings tabs are `SettingsGroup`s of `SettingsRow`s with a `SaveBar` fixed at the bottom of the page; loading draws `Skeleton`s, a failure a danger `Alert`.

- Surface: app
- Source: `blocks/account/account-user-profile/account-user-profile.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-user-profile")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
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

### A. Header — `Avatar`, `Tag`, `Skeleton` (required)

A 48 px `Avatar` (`size="large"`), the name as the page `h1`, the role `Tag` in `variant="accent"`, then the handle, location and join year on one line that wraps. The header opens the page, above the tabs, and scrolls away; the tabs stay. No buttons: every setting is edited in place on its tab, so an Edit profile button or a copy link would only repeat the tabs. No cover picture: the graph and the settings stay above the fold.

### B. Tabs — `PageTabs`, `Tabs` (required)

Five tabs on `v-model:active-tab`: Overview, Profile and bio, Security and access, Notifications, Preferences. The `PageTabs` sits under the header: flush, full width, sticky while the page scrolls, with `column="data"` so the first tab lines up with the content column below. It never sits inside the column: the strip already brings the page inset, and a second inset pushes the tabs off the content edge.

### Rail — `Card`, `KeyValueList`, `CopyButton`, `TableCellLink`, `Timestamp`, `StatusIndicator`, `Button` (required)

From `@3xl` (876px) the tab content and a `--container-2xs` (300px) rail sit side by side, the content first; the rail sticks under the tabs while the page scrolls. Narrower, the rail follows the content. On every tab the rail holds two cards:

- **Account details:** a `KeyValueList` of the facts that identify the account: the User ID and the email, each with a `CopyButton`, the time zone, the website (a `TableCellLink` with the absolute address: text with the external-link glyph, opening in a new tab), the join year, the last sign-in and the last profile change (`Timestamp`, relative).
- **Sign-in and security:** how the user signs in, whether multi-factor is on (`StatusIndicator`) and how many personal tokens are active, with a Review security button that opens the Security and access tab. The button hides on that tab.

The rail only shows saved values, so it never repeats a field being edited. The content column fills the rest of the width on every tab, so the rail keeps one place as the tabs change. Everything under the tabs (the content and the rail) is one region that slides in together when the tab changes (`content-enter-from-end` for a later tab, `content-enter-from-start` for an earlier one, picked with `useEnterFrom`); a load resolving inside one tab only settles in place (`content-enter`).

### C. Year filter and metrics — `ToggleGroup`, `StatTileGroup`, `StatTile` (required)

The year `ToggleGroup` opens Overview, above everything it changes: the metrics, the graph and the history. With more than five years it becomes a ghost `Select`, since a `ToggleGroup` holds two to five segments. Five tiles for the selected year: Contributions (with the change against last year), Deployments, Agent tasks, Longest streak, Current streak. Below the `md` breakpoint the same five figures stay under the year toggle as a compact two-column grid of separate small `StatTile`s (the fifth spans both columns), in place of the one-per-row group that would push the graph off the first screen of a phone (OD-1129-11).

### D. Contribution graph — `Card`, `ContributionGraph`, `ToggleGroup` (required)

A year of daily contributions. A category `ToggleGroup` (All, Deploys, Functions, Security) in the card header filters the graph and the history below it; the metrics above stay the whole year. Days are squares; there is no shape switch. Picking a day filters the history below to it.

### E. Contribution history — `Card`, `Timeline`, `Tag`, `Button`, `ListState`, `EmptyState` (required)

The year's contributions grouped by month in a `Timeline`, newest first. With a day picked, a `Tag` names the day and Show all days clears it. No match shows a `ListState` (`size="medium"`) with Reset filters; a user with no contributions sees the `Timeline`'s own empty state, which says what will appear.

### F. Settings tabs — `SettingsGroup`, `SettingsRow`, `Card`, `Item`, `Input`, `Textarea`, `Select`, `PhoneInput`, `LanguageSelect`, `Switch`, `PasswordInput`, `PasswordRequirements`, `Alert`, `ThemePicker` (required)

Each tab is `SettingsGroup`s over flush `Card`s of `SettingsRow`s in an `Item.List`.

- **Profile and bio:** picture, names, handle, bio, time zone, local time, language, email, phone, website, and two visibility switches.
- **Security and access:** current, new and confirm password with live `PasswordRequirements` and its own Change password button, multi-factor and personal tokens. These act on their own and never ride the `SaveBar`: Change password checks the three fields and puts each error on its field (`FieldError`) before it sends `change-password`; turning multi-factor off asks first in a `ConfirmDialog`. When `securityPolicy.ssoManaged` is on, an info `Alert` names the identity provider in place of the password fields; when `mfaEnforced` is on, a warning `Tag` says the organization requires it and the switch is disabled.
- **Notifications:** the notification email, the Application Security, Platform and Delivery, and Account Activity and AI Adoption digests (frequency and channel), real-time alerts for watched resources, mentions, deployments and Agent sessions, and a Product news group with Product updates (email) and Release notes and tips (in the console).
- **Preferences:** an Appearance group with Theme (a `ThemePicker` of Light, Dark and System previews, in the control column) applied the moment it changes through `v-model:theme`, outside Save; then a Motion and keyboard group with Reduce motion and Keyboard shortcuts, both saved with the profile. Reduce motion is the user's choice for the whole console: the app applies it after `@save` (for example a `data-motion="reduce"` on the root that the motion tokens read) and seeds it from `prefers-reduced-motion` when the user never chose.

### G. Unsaved changes — `SaveBar`, `ConfirmDialog`, `Button`, `Kbd` (required)

Any edit in the Profile, Notifications or Preferences tab shows one `SaveBar` with Discard and Save, the default `floating` bar: it is the last child of the block, outside the content column, so it stays fixed at the bottom of the scroll region at every width and the block reserves its height, so it never covers the last row. Save first checks the first and last name, the handle and the email: each error shows under its field (`FieldError`), the Profile tab opens and the first wrong field takes focus. After Discard or a save, focus goes back to the field you last edited. Command S saves only while Keyboard shortcuts is on, and its `Kbd` hint hides with it. When one record comes back saved, only that tab resets; edits in the other tabs stay. `useLeaveGuard` tracks the three forms: a reload or a tab close with edits asks first, and in an app that installs the guard once with `installLeaveGuard(router)`, a route change opens the `ConfirmDialog` (Keep editing, Discard changes) before it leaves the page.

## Data

The block fetches nothing. It takes its data through props and hands edits back through events; `sample.ts` fills any record left out (and no activity while `loading`). The types live in `user-profile-model.ts`.

| Prop                    | Type                              | What it does                                                                                                                                                                                                           |
| ----------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profile`               | `UserProfileData`                 | Identity, contact and visibility.                                                                                                                                                                                      |
| `years`                 | `UserProfileYearActivity[]`       | Metrics, daily contributions and history per year, newest first.                                                                                                                                                       |
| `securityPolicy`        | `UserProfileSecurityPolicy`       | SSO and SCIM management, multi-factor state and policy, token summary.                                                                                                                                                 |
| `notifications`         | `UserProfileNotificationSettings` | Notification email, digests, alerts and product news.                                                                                                                                                                  |
| `preferences`           | `UserProfilePreferences`          | Keyboard shortcuts and Reduce motion.                                                                                                                                                                                  |
| `loading`               | `boolean`                         | Skeletons in the header, metrics, graph, history and settings tabs.                                                                                                                                                    |
| `error`                 | `ResourceErrorInput`              | A danger `Alert` with Retry replaces the page. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Retry), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `labels`                | `UserProfileLabels`               | Copy that replaces the English defaults, key by key; the parts take the same `labels`.                                                                                                                                 |
| `v-model:active-tab`    | `UserProfileTab`                  | The open tab.                                                                                                                                                                                                          |
| `v-model:selected-year` | `number`                          | The year of the overview; moves to the newest year when it has none.                                                                                                                                                   |
| `v-model:theme`         | `ThemePickerValue`                | The console theme, applied on change and never part of Save.                                                                                                                                                           |

Events: `save` (profile, notifications and preferences), `change-password` (`event`, current and new password), `mfa-change` (on or off, after the confirmation), `retry`, `upload-avatar`, `remove-avatar`, `manage-tokens`, `view-watched`. To go live, pass the user's records from the Azion API, persist on `@save` and write every record you saved back to its prop (that tab resets and the `SaveBar` closes when nothing else is edited), update `securityPolicy.mfaEnabled` on `@mfa-change`, and delete `sample.ts`.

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
- Error: the profile did not load (`error` is set); a danger Alert with Retry replaces the page.

## Related

- `account/account-mfa-settings`: multi-factor policy for every member.
- `account/account-personal-tokens`: creating and revoking tokens.
- `account/account-activity-history`: the account's audit log.

## Variants

- `Default` — primary (the files below)
- `Profile` — The Profile and bio tab: personal information, contact and links, and contribution visibility.
- `Security` — The Security and access tab for an account that signs in with a password: password fields with live requirements, multi-factor and personal tokens.
- `SecuritySso` — The Security and access tab when the organization's SSO and SCIM provider manages the password and requires multi-factor: the controls are locked and say why.
- `Notifications` — The Notifications tab: the notification email, the three scheduled digests and the real-time alerts.
- `Preferences` — The Preferences tab: theme and the Keyboard shortcuts switch that hides every shortcut hint when off.
- `Empty` — A new user with no contributions yet: zero metrics, an empty graph and the Timeline's empty state in place of the history.
- `Loading` — The first load: Skeletons in the header, the metrics, the graph and the history.
- `Error` — The profile failed to load: a danger Alert with Retry replaces the page.

Each variant is the same screen in another state: `get_block("account/account-user-profile", { variant })`, or the file under `blocks/account/account-user-profile/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-user-profile`.

- `blocks/account/account-user-profile/account-user-profile.vue` (`Default`)
- `blocks/account/account-user-profile/sample.ts`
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
