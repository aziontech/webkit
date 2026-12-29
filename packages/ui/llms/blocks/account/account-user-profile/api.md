# AccountUserProfile API (`account/account-user-profile`)

> The sections of [AccountUserProfile](../account-user-profile.md) this page holds in full: Building blocks.

## Building blocks

### A. Header — `Avatar`, `Tag`, `Skeleton` (required)

A 48 px `Avatar` (`size="large"`), the name as the page `h1`, the role `Tag` in `variant="accent"`, then the handle, location and join year on one line that wraps. The header opens the page, above the tabs, and scrolls away; the tabs stay. No buttons: every setting is edited in place on its tab, so an Edit profile button or a copy link would only repeat the tabs. No cover picture: the graph and the settings stay above the fold.

### B. Tabs — `PageTabs`, `Tabs` (required)

Five tabs on `v-model:active-tab`: Overview, Profile and bio, Security and access, Notifications, Preferences. The `PageTabs` sits under the header: flush, full width, sticky while the page scrolls, with `column="data"` so the first tab lines up with the content column below. It never sits inside the column: the strip already brings the page inset, and a second inset pushes the tabs off the content edge.

#### Rail — `Card`, `KeyValueList`, `CopyButton`, `TableCellLink`, `Timestamp`, `StatusIndicator`, `Button` (required)

From `@3xl` (876px) the tab content and a `--container-2xs` (300px) rail sit side by side, the content first; the rail sticks under the tabs while the page scrolls. Narrower, the rail follows the content. On every tab the rail holds two cards:

- **Account details:** a `KeyValueList` of the facts that identify the account: the User ID and the email, each with a `CopyButton`, the time zone, the website (a `TableCellLink` with the absolute address: text with the external-link glyph, opening in a new tab), the join year, the last sign-in and the last profile change (`Timestamp`, relative).
- **Sign-in and security:** how the user signs in, whether multi-factor is on (`StatusIndicator`) and how many personal tokens are active, with a Review security button that opens the Security and access tab. The button hides on that tab.

The rail only shows saved values, so it never repeats a field being edited. The content column fills the rest of the width on every tab, so the rail keeps one place as the tabs change. Everything under the tabs (the content and the rail) is one region that slides in together when the tab changes (`content-enter-from-end` for a later tab, `content-enter-from-start` for an earlier one, picked with `useEnterFrom`); a load resolving inside one tab only settles in place (`content-enter`).

### C. Year filter and metrics — `ToggleGroup`, `StatTileGroup`, `StatTile` (required)

The year `ToggleGroup` opens Overview, above everything it changes: the metrics, the graph and the history. With more than five years it becomes a ghost `Select`, since a `ToggleGroup` holds two to five segments. Five tiles for the selected year: Contributions (with the change against last year), Deployments, Agent tasks, Longest streak, Current streak. Below the `md` breakpoint the same five figures stay under the year toggle as a compact two-column grid of separate small `StatTile`s (the fifth spans both columns), in place of the one-per-row group that would push the graph off the first screen of a phone.

### D. Contribution graph — `Card`, `ContributionGraph`, `ToggleGroup` (required)

A year of daily contributions. A category `ToggleGroup` (All, Deploys, Functions, Security) in the card header filters the graph and the history below it; the metrics above stay the whole year. Days are squares; there is no shape switch. Picking a day filters the history below to it.

### E. Contribution history — `Card`, `Timeline`, `Tag`, `Button`, `ListState`, `EmptyState` (required)

The year's contributions grouped by month in a `Timeline`, newest first. With a day picked, a `Tag` names the day and Show all days clears it. No match shows a `ListState` (`size="medium"`) with Reset filters; a user with no contributions sees the `Timeline`'s own empty state, which says what will appear.

### F. Settings tabs — `SettingsGroup`, `SettingsRow`, `Card`, `Item`, `Input`, `Textarea`, `Select`, `PhoneInput`, `LanguageSelect`, `Switch`, `PasswordInput`, `PasswordRequirements`, `Alert`, `ThemePicker` (required)

Each tab is `SettingsGroup`s over flush `Card`s of `SettingsRow`s in an `Item.List`.

- **Profile and bio:** picture (Upload and Remove act at once, outside Save; Remove is disabled with its reason while there is none), names, handle, bio, time zone, local time, language, email, phone, website, and two visibility switches.
- **Security and access:** current, new and confirm password with live `PasswordRequirements` and its own Change password button, multi-factor and personal tokens. These act on their own and never ride the `SaveBar`: Change password checks the three fields and puts each error on its field (`FieldError`) before it sends `change-password`; turning multi-factor off asks first in a `ConfirmDialog`, which stays open while `disablingMfa` is set, closes when it ends with no `disableMfaError` or `securityPolicy.mfaEnabled` turns false, and shows `disableMfaError` in a danger `Alert`; the switch stays on until then. When `securityPolicy.ssoManaged` is on, an info `Alert` names the identity provider in place of the password fields; when `mfaEnforced` is on, a warning `Tag` says the organization requires it and the switch is disabled.
- **Notifications:** the notification email, the Application Security, Platform and Delivery, and Account Activity and AI Adoption digests (frequency and channel), real-time alerts for watched resources, mentions, deployments and Agent sessions, and a Product news group with Product updates (email) and Release notes and tips (in the console).
- **Preferences:** an Appearance group with Theme (a `ThemePicker` of Light, Dark and System previews, in the control column) applied the moment it changes through `v-model:theme`, outside Save; then a Motion and keyboard group with Reduce motion and Keyboard shortcuts, both saved with the profile. Reduce motion is the user's choice for the whole console: the app applies it after `@save` (for example a `data-motion="reduce"` on the root that the motion tokens read) and seeds it from `prefers-reduced-motion` when the user never chose.

### G. Unsaved changes — `SaveBar`, `ConfirmDialog`, `Button`, `Kbd` (required)

Any edit in the Profile, Notifications or Preferences tab shows one `SaveBar` with Discard and Save, the default `floating` bar: it is the last child of the block, outside the content column, so it stays fixed at the bottom of the scroll region at every width and the block reserves its height, so it never covers the last row. Save first checks the first and last name, the handle and the email: each error shows under its field (`FieldError`), the Profile tab opens and the first wrong field takes focus. After Discard or a save, focus goes back to the field you last edited. Command S saves only while Keyboard shortcuts is on, and its `Kbd` hint hides with it. When one record comes back saved, only that tab resets; edits in the other tabs stay. `useLeaveGuard` tracks the three forms: a reload or a tab close with edits asks first, and in an app that installs the guard once with `installLeaveGuard(router)`, a route change opens the `ConfirmDialog` (Keep editing, Discard changes) before it leaves the page.
