# AccountUserProfile (`account/account-user-profile`)

> An Azion user's profile and personal settings, the body of ConsoleLayout's default slot. A compact header (`Avatar`, name, role `Tag`) sits over `PageTabs`: Overview, Profile and bio, Security and access, Notifications and Preferences. From 1192px it is a column beside the tabs, with a `KeyValueList` summary on Overview. Overview opens with a year `ToggleGroup` (a `Select` past five years) above the `StatTile`s, a `ContributionGraph` card with a category filter, and a `Timeline` history. Settings tabs are `SettingsGroup`s of `SettingsRow`s with a docked `SaveBar`; loading draws `Skeleton`s, a failure a danger `Alert`.

- Surface: app
- Source: `blocks/account/account-user-profile/account-user-profile.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-user-profile")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [ContributionGraph](../../components/contribution-graph.md), [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [LanguageSelect](../../components/language-select.md), [Link](../../components/link.md), [PageTabs](../../components/page-tabs.md), [PasswordInput](../../components/password-input.md), [PasswordRequirements](../../components/password-requirements.md), [PasswordRequirements](../../components/password-requirements.md), [PhoneInput](../../components/phone-input.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [ThemeSwitcher](../../components/theme-switcher.md), [Timeline](../../components/timeline.md), [Timestamp](../../components/timestamp.md), [ToggleGroup](../../components/toggle-group.md), `use-locale`, `use-shortcuts`, `use-unsaved-changes`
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

A 48 px `Avatar` (`size="large"`), the name as the page `h1`, the role `Tag`, then the handle, location and join year. When the block is at least `--container-5xl` wide (`@5xl`, 1192px: a desktop next to the rail) the header becomes a `--container-3xs` (256px) column beside the tab content, under the tabs, with the handle and the bio below the name; narrower, it is a strip above the tabs and the facts wrap. No buttons: every setting is edited in place on its tab, so an Edit profile button or a copy link would only repeat the tabs. No cover picture and no large avatar: the graph and the settings stay above the fold.

### Summary — `KeyValueList`, `StatusIndicator`, `Link`, `Button` (required)

On Overview, in the column under the header: location, time zone, email, website and join year, then how the user signs in and whether multi-factor is on, and a Review security button that opens the Security and access tab. The settings tabs show only the header in the column, so nothing repeats a field being edited.

### Width — one page, two measures

Overview is data and fills the content column. The four settings tabs and their `SaveBar` are a form: they stop at the form measure (`--layout-measure-form`, the width of the settings page), so a field stays next to the name it belongs to. The header column and the tabs keep their place on every tab, so switching tabs never moves them.

### B. Tabs — `PageTabs`, `Tabs` (required)

Five tabs on `v-model:active-tab`: Overview, Profile and bio, Security and access, Notifications, Preferences.

### C. Year filter and metrics — `ToggleGroup`, `StatTileGroup`, `StatTile` (required)

The year `ToggleGroup` opens Overview, above everything it changes: the metrics, the graph and the history. With more than five years it becomes a ghost `Select`, since a `ToggleGroup` holds two to five segments. Five tiles for the selected year: Contributions (with the change against last year), Deployments, Agent tasks, Longest streak, Current streak. Below the `md` breakpoint the same five figures stay under the year toggle as a compact two-column grid of separate small `StatTile`s (the fifth spans both columns), in place of the one-per-row group that would push the graph off the first screen of a phone (OD-1129-11).

### D. Contribution graph — `Card`, `ContributionGraph`, `ToggleGroup` (required)

A year of daily contributions. A category `ToggleGroup` (All, Deploys, Functions, Security) in the card header filters the graph and the history below it; the metrics above stay the whole year. Days are squares; there is no shape switch. Picking a day filters the history below to it.

### E. Contribution history — `Card`, `Timeline`, `Tag`, `Button`, `EmptyState` (required)

The year's contributions grouped by month in a `Timeline`, newest first. With a day picked, a `Tag` names the day and Show all days clears it. No match shows an `EmptyState` with Reset filters; a user with no contributions sees one that says what will appear.

### F. Settings tabs — `SettingsGroup`, `SettingsRow`, `Card`, `Item`, `Input`, `Textarea`, `Select`, `PhoneInput`, `LanguageSelect`, `Switch`, `PasswordInput`, `PasswordRequirements`, `Alert`, `Link`, `ThemeSwitcher` (required)

Each tab is `SettingsGroup`s over flush `Card`s of `SettingsRow`s in an `Item.List`.

- **Profile and bio:** picture, names, handle, bio, time zone, local time, language, email, phone, website, and two visibility switches.
- **Security and access:** current, new and confirm password with live `PasswordRequirements` and its own Change password button, multi-factor and personal tokens. These act on their own and never ride the `SaveBar`: Change password checks the three fields and puts each error on its field (`FieldError`) before it sends `change-password`; turning multi-factor off asks first in a `ConfirmDialog`. When `securityPolicy.ssoManaged` is on, an info `Alert` names the identity provider in place of the password fields; when `mfaEnforced` is on, a warning `Tag` says the organization requires it and the switch is disabled.
- **Notifications:** the notification email, the Application Security, Platform and Delivery, and Account Activity and AI Adoption digests (frequency and channel), and real-time alerts for watched resources, mentions, deployments and Agent sessions.
- **Preferences:** `ThemeSwitcher` and Keyboard shortcuts.

### G. Unsaved changes — `SaveBar`, `ConfirmDialog`, `Button`, `Kbd` (required)

Any edit in the Profile, Notifications or Preferences tab shows one `SaveBar` with Discard and Save changes, `docked`, so it takes its own row under the content and never covers the last row. Save first checks the first and last name, the handle and the email: each error shows under its field (`FieldError`), the Profile tab opens and the first wrong field takes focus. After Discard or a save, focus goes back to the field you last edited. Command S saves only while Keyboard shortcuts is on, and its `Kbd` hint hides with it. When one record comes back saved, only that tab resets; edits in the other tabs stay. `useUnsavedChanges` tracks the three forms: a reload or a tab close with edits asks first, and in a router app `onBeforeRouteLeave(() => guard.confirmLeave())` opens the `ConfirmDialog` (Keep editing, Discard changes) before a link leaves the page.

## Data

The block fetches nothing. It takes its data through props and hands edits back through events; `sample.ts` fills any record left out (and no activity while `loading`). The types live in `user-profile-model.ts`.

| Prop                    | Type                              | What it does                                                           |
| ----------------------- | --------------------------------- | ---------------------------------------------------------------------- |
| `profile`               | `UserProfileData`                 | Identity, contact and visibility.                                      |
| `years`                 | `UserProfileYearActivity[]`       | Metrics, daily contributions and history per year, newest first.       |
| `securityPolicy`        | `UserProfileSecurityPolicy`       | SSO and SCIM management, multi-factor state and policy, token summary. |
| `notifications`         | `UserProfileNotificationSettings` | Notification email, digests and alerts.                                |
| `preferences`           | `UserProfilePreferences`          | Theme and keyboard shortcuts.                                          |
| `loading`               | `boolean`                         | Skeletons in the header, metrics, graph, history and settings tabs.    |
| `error`                 | `string`                          | A danger `Alert` with Retry replaces the page.                         |
| `v-model:active-tab`    | `UserProfileTab`                  | The open tab.                                                          |
| `v-model:selected-year` | `number`                          | The year of the overview; moves to the newest year when it has none.   |

Events: `save` (profile, notifications and preferences), `change-password` (`event`, current and new password), `mfa-change` (on or off, after the confirmation), `retry`, `upload-avatar`, `remove-avatar`, `manage-tokens`, `view-watched`. To go live, pass the user's records from the Azion API, persist on `@save` and write every record you saved back to its prop (that tab resets and the `SaveBar` closes when nothing else is edited), update `securityPolicy.mfaEnabled` on `@mfa-change`, and delete `sample.ts`.

## Do

- Keep the avatar small and the facts short: one line in the strip, one per line in the column.
- Cap the settings tabs at the form measure; only Overview uses the full width.
- Put each filter above everything it changes: the year above the metrics, the category in the graph card over the graph and the history.
- Say who locks a setting and why when the organization's identity provider manages it.
- Keep every personal setting on this page, behind its tabs, with one `SaveBar`.

## Don't

- Don't add a highlights card, a large cover picture or organization directory widgets to the overview.
- Don't let the user change a password or turn off multi-factor when the organization manages them.
- Don't fake a save with a timer; persist on `@save`.
- Don't send a password or a multi-factor change through `@save`; they have their own events.
- Don't put Edit profile or copy-link buttons in the header; the tabs already edit in place.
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
- Empty: a new user (`years` holds one year with no contributions); zero metrics, an empty graph and an EmptyState for the history.
- Loading: the first load (`loading`); skeletons in the header, the metrics, the graph and the history.
- Error: the profile did not load (`error` is set); a danger Alert with Retry replaces the page.

## Related

- `account/account-mfa-settings` — multi-factor policy for every member.
- `account/account-personal-tokens` — creating and revoking tokens.
- `account/account-activity-history` — the account's audit log.

## Variants

- `Default` — primary (the code below)
- `Profile` — The Profile and bio tab: personal information, contact and links, and contribution visibility.
- `Security` — The Security and access tab for an account that signs in with a password: password fields with live requirements, multi-factor and personal tokens.
- `SecuritySso` — The Security and access tab when the organization's SSO and SCIM provider manages the password and requires multi-factor: the controls are locked and say why.
- `Notifications` — The Notifications tab: the notification email, the three scheduled digests and the real-time alerts.
- `Preferences` — The Preferences tab: theme and the Keyboard shortcuts switch that hides every shortcut hint when off.
- `Empty` — A new user with no contributions yet: zero metrics, an empty graph and an EmptyState in place of the history.
- `Loading` — The first load: Skeletons in the header, the metrics, the graph and the history.
- `Error` — The profile failed to load: a danger Alert with Retry replaces the page.

Each variant is the same screen in another state: `get_block("account/account-user-profile", { variant })`, or the file under `blocks/account/account-user-profile/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import PageTabs from '@aziontech/ui/page-tabs'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tabs from '@aziontech/ui/tabs'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, nextTick, ref, watch } from 'vue'

  import ProfileAbout from './parts/profile-about.vue'
  import ProfileBioTab from './parts/profile-bio-tab.vue'
  import ProfileHeader from './parts/profile-header.vue'
  import ProfileNotificationsTab from './parts/profile-notifications-tab.vue'
  import ProfileOverview from './parts/profile-overview.vue'
  import ProfilePreferencesTab from './parts/profile-preferences-tab.vue'
  import ProfileSecurityTab from './parts/profile-security-tab.vue'
  import {
    sampleNotifications,
    samplePreferences,
    sampleProfile,
    sampleSecurityPolicy,
    sampleYears
  } from './sample'
  import { USER_PROFILE_COPY, type UserProfileCopy } from './user-profile-copy'
  import type {
    UserProfileData,
    UserProfileNotificationSettings,
    UserProfilePasswordChange,
    UserProfilePreferences,
    UserProfileSavePayload,
    UserProfileSecurityForm,
    UserProfileSecurityPolicy,
    UserProfileTab,
    UserProfileYearActivity
  } from './user-profile-model'
  import { profileFieldErrors } from './user-profile-model'

  /** The profile page's own copy; any key replaces the English default. */
  export type UserProfileLabels = Partial<UserProfileCopy>

  export interface UserProfileProps {
    /** Identity, contact and visibility data. Left out, the sample profile renders. */
    profile?: UserProfileData
    /** Every year of activity, newest first. Left out, the sample years render. */
    years?: UserProfileYearActivity[]
    /** Security state and the organization's SSO, SCIM and multi-factor policy. */
    securityPolicy?: UserProfileSecurityPolicy
    /** Notification routing, digests and alerts. */
    notifications?: UserProfileNotificationSettings
    /** Theme and keyboard shortcut preferences. */
    preferences?: UserProfilePreferences
    /** The profile is loading. */
    loading?: boolean
    /** Load failure; replaces the page with a danger Alert and Retry. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: UserProfileLabels
  }

  const props = withDefaults(defineProps<UserProfileProps>(), {
    profile: () => sampleProfile,
    years: undefined,
    securityPolicy: () => sampleSecurityPolicy,
    notifications: () => sampleNotifications,
    preferences: () => samplePreferences,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [payload: UserProfileSavePayload]
    retry: [event: MouseEvent]
    'upload-avatar': [event: MouseEvent]
    'remove-avatar': [event: MouseEvent]
    'manage-tokens': [event: MouseEvent]
    'change-password': [event: MouseEvent, change: UserProfilePasswordChange]
    'mfa-change': [enabled: boolean]
    'view-watched': [event: MouseEvent]
  }>()

  const activeTab = defineModel<UserProfileTab>('activeTab', { default: 'overview' })
  const selectedYear = defineModel<number>('selectedYear', { default: 2026 })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const years = computed(() => props.years ?? (props.loading ? [] : sampleYears))

  const profileForm = ref<UserProfileData>({ ...props.profile })
  const notificationForm = ref<UserProfileNotificationSettings>({ ...props.notifications })
  const preferencesForm = ref<UserProfilePreferences>({ ...props.preferences })
  const securityForm = ref<UserProfileSecurityForm>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const snapshot = (): UserProfileSavePayload => ({
    profile: { ...profileForm.value },
    notifications: { ...notificationForm.value },
    preferences: { ...preferencesForm.value }
  })

  const same = (edited: object, saved: object) => JSON.stringify(edited) === JSON.stringify(saved)

  const dirty = computed(
    () =>
      !same(profileForm.value, props.profile) ||
      !same(notificationForm.value, props.notifications) ||
      !same(preferencesForm.value, props.preferences)
  )

  function discard() {
    saveTried.value = false
    profileForm.value = { ...props.profile }
    notificationForm.value = { ...props.notifications }
    preferencesForm.value = { ...props.preferences }
  }

  const guard = useUnsavedChanges(snapshot, { onDiscard: () => discard() })
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  watch(
    () => props.profile,
    (saved) => {
      profileForm.value = { ...saved }
      guard.commit()
    }
  )
  watch(
    () => props.notifications,
    (saved) => {
      notificationForm.value = { ...saved }
      guard.commit()
    }
  )
  watch(
    () => props.preferences,
    (saved) => {
      preferencesForm.value = { ...saved }
      guard.commit()
    }
  )

  watch(
    years,
    (list) => {
      if (list.length && !list.some((entry) => entry.year === selectedYear.value)) {
        selectedYear.value = list[0]!.year
      }
    },
    { immediate: true }
  )

  const rootEl = ref<HTMLElement | null>(null)
  const saveTried = ref(false)
  const fieldErrors = computed(() =>
    saveTried.value ? profileFieldErrors(profileForm.value, copy.value) : {}
  )

  const panelLabel = ref<string | undefined>(undefined)
  const lastFieldEl = ref<HTMLElement | null>(null)

  watch(
    [activeTab, () => props.loading, () => props.error],
    async () => {
      await nextTick()
      panelLabel.value =
        rootEl.value?.querySelector('[role="tab"][aria-selected="true"]')?.id || undefined
    },
    { immediate: true }
  )

  function onFocusin(event: FocusEvent) {
    const target = event.target
    if (target instanceof HTMLElement && !target.closest('[data-testid="save-bar"]'))
      lastFieldEl.value = target
  }

  watch(dirty, async (isDirty) => {
    if (isDirty) return
    await nextTick()
    const active = globalThis.document?.activeElement
    if (lastFieldEl.value?.isConnected && (!active || active === globalThis.document.body))
      lastFieldEl.value.focus()
  })

  let focusInvalidOnEnter = false

  function onPanelEnter() {
    if (focusInvalidOnEnter)
      rootEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    focusInvalidOnEnter = false
  }

  async function save() {
    if (Object.keys(profileFieldErrors(profileForm.value, copy.value)).length) {
      saveTried.value = true
      activeTab.value = 'profile'
      await nextTick()
      const invalid = rootEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')
      focusInvalidOnEnter = !invalid
      invalid?.focus()
      return
    }
    saveTried.value = false
    emit('save', snapshot())
  }
</script>

<template>
  <div
    ref="rootEl"
    class="layout-column layout-boundary @container/profile flex min-w-0 flex-col"
    @focusin="onFocusin"
  >
    <Alert
      v-if="error && !loading"
      severity="danger"
      :title="copy.loadErrorTitle"
      :label="error"
      :action-label="copy.retry"
      @action="emit('retry', $event)"
    />
    <div
      v-else
      class="grid min-w-0 grid-cols-1 gap-(--layout-group-gap) @5xl/profile:grid-cols-[var(--container-3xs)_minmax(0,1fr)] @5xl/profile:gap-x-(--layout-section-gap)"
    >
      <aside
        :aria-label="copy.summaryLabel"
        class="flex min-w-0 flex-col gap-(--spacing-lg) @5xl/profile:sticky @5xl/profile:top-(--spacing-lg) @5xl/profile:col-start-1 @5xl/profile:row-start-2 @5xl/profile:self-start"
      >
        <ProfileHeader
          :labels="labels"
          :profile="profile"
          :loading="loading"
        />
        <div
          v-if="activeTab === 'overview'"
          class="hidden @5xl/profile:block"
        >
          <ProfileAbout
            :labels="labels"
            :profile="profile"
            :policy="securityPolicy"
            :loading="loading"
            @open-tab="(_event, tab) => (activeTab = tab)"
          />
        </div>
      </aside>

      <div class="min-w-0 @5xl/profile:col-span-2 @5xl/profile:row-start-1">
        <PageTabs v-model="activeTab">
          <Tabs.Trigger
            value="overview"
            :label="copy.tabOverview"
          />
          <Tabs.Trigger
            value="profile"
            :label="copy.tabProfile"
          />
          <Tabs.Trigger
            value="security"
            :label="copy.tabSecurity"
          />
          <Tabs.Trigger
            value="notifications"
            :label="copy.tabNotifications"
          />
          <Tabs.Trigger
            value="preferences"
            :label="copy.tabPreferences"
          />
        </PageTabs>
      </div>

      <div
        :data-measure="activeTab === 'overview' ? null : 'form'"
        class="flex min-w-0 flex-col gap-(--layout-group-gap) data-[measure=form]:max-w-(--layout-measure-form) @5xl/profile:col-start-2 @5xl/profile:row-start-2"
      >
        <div
          role="tabpanel"
          :aria-labelledby="panelLabel"
          class="flex min-w-0 flex-col"
        >
          <Transition
            mode="out-in"
            enter-active-class="animate-content-enter motion-reduce:animate-none"
            @enter="onPanelEnter"
          >
            <Skeleton
              v-if="loading && activeTab !== 'overview'"
              width="100%"
              height="20rem"
            />
            <ProfileOverview
              v-else-if="activeTab === 'overview'"
              v-model:selected-year="selectedYear"
              :labels="labels"
              :years="years"
              :loading="loading"
            />
            <ProfileBioTab
              v-else-if="activeTab === 'profile'"
              v-model:form="profileForm"
              :labels="labels"
              :errors="fieldErrors"
              @upload-avatar="emit('upload-avatar', $event)"
              @remove-avatar="emit('remove-avatar', $event)"
            />
            <ProfileSecurityTab
              v-else-if="activeTab === 'security'"
              v-model:form="securityForm"
              :labels="labels"
              :policy="securityPolicy"
              @manage-tokens="emit('manage-tokens', $event)"
              @change-password="(event, change) => emit('change-password', event, change)"
              @mfa-change="emit('mfa-change', $event)"
            />
            <ProfileNotificationsTab
              v-else-if="activeTab === 'notifications'"
              v-model:form="notificationForm"
              :labels="labels"
              :emails="profile.alternateEmails"
              @view-watched="emit('view-watched', $event)"
            />
            <ProfilePreferencesTab
              v-else
              v-model:form="preferencesForm"
              :labels="labels"
            />
          </Transition>
        </div>

        <SaveBar
          v-if="dirty"
          variant="docked"
          :shortcut="preferencesForm.keyboardShortcuts ? 'meta+s' : ''"
          @save="save"
        >
          {{ copy.unsavedChanges }}
          <template #actions>
            <Button
              type="button"
              :label="copy.discard"
              variant="outline"
              size="medium"
              @click="discard"
            />
            <Button
              type="button"
              variant="primary"
              size="medium"
              :aria-keyshortcuts="
                preferencesForm.keyboardShortcuts && shortcutsEnabled
                  ? 'Meta+S Control+S'
                  : undefined
              "
              @click="save"
            >
              {{ copy.saveChanges }}
              <span
                v-if="preferencesForm.keyboardShortcuts && shortcutsEnabled"
                class="inline-flex pointer-coarse:hidden"
              >
                <Kbd
                  meta
                  size="small"
                  aria-hidden="true"
                  >S</Kbd
                >
              </span>
            </Button>
          </template>
        </SaveBar>
      </div>
    </div>
    <ConfirmDialog v-bind="leaveDialog">
      <template #actions>
        <Button
          :label="leaveLabels.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="leaveLabels.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
```

## `sample.ts`

```ts
import type {
  UserProfileData,
  UserProfileNotificationSettings,
  UserProfilePreferences,
  UserProfileSecurityPolicy,
  UserProfileYearActivity
} from './user-profile-model'

function buildYearItems(year: number, seed: number) {
  let state = seed % 2_147_483_647
  const next = () => {
    state = (state * 16_807) % 2_147_483_647
    return (state - 1) / 2_147_483_646
  }
  const categories = ['deploy', 'function', 'security'] as const
  const items = []
  for (let day = 0; day < 365; day += 1) {
    const dt = new Date(Date.UTC(year, 0, 1 + day))
    if (dt.getUTCFullYear() !== year) break
    const wave = Math.sin(day / 28) * 0.22 + 0.5
    const active = next() < wave * 0.65
    const count = active ? Math.max(1, Math.floor(next() * 14)) : 0
    if (count > 0) {
      items.push({
        date: dt.toISOString().slice(0, 10),
        count,
        category: categories[Math.floor(next() * categories.length)] ?? 'deploy'
      })
    }
  }
  return items
}

export const sampleProfile: UserProfileData = {
  firstName: 'Jane',
  lastName: 'Doe',
  handle: 'jane.doe',
  role: 'Account owner',
  email: 'jane.doe@example.com',
  alternateEmails: ['jane.doe@example.com', 'ops@example.com'],
  phoneCountry: 'US',
  phoneDigits: '4155550142',
  timezone: 'America/Los_Angeles',
  displayLocalTime: true,
  language: 'en',
  location: 'San Francisco, United States',
  memberSince: '2023',
  bio: 'Building the Acme storefront on Azion Applications and Functions.',
  websiteUrl: 'https://example.com/jane',
  privateProfile: false,
  includePrivateContributions: true
}

export const sampleSecurityPolicy: UserProfileSecurityPolicy = {
  ssoManaged: false,
  ssoProvider: 'Okta',
  mfaEnabled: true,
  mfaEnforced: false,
  activeTokensCount: 3,
  lastTokenUsedAt: '2026-11-24T14:48:00Z',
  lastTokenClient: 'the Azion CLI'
}

export const sampleNotifications: UserProfileNotificationSettings = {
  defaultEmail: 'jane.doe@example.com',
  securityDigestCadence: 'weekly',
  securityDigestChannel: 'email',
  deliveryDigestCadence: 'weekly',
  deliveryDigestChannel: 'email',
  activityAiDigestCadence: 'monthly',
  activityAiDigestChannel: 'email',
  watchedResourcesCount: 12,
  watchedResourcesChannel: 'both',
  mentionsChannel: 'both',
  deployAlertsChannel: 'failures',
  copilotSessionsChannel: 'both',
  tokenAlerts: true,
  releaseNotes: true
}

export const samplePreferences: UserProfilePreferences = {
  theme: 'system',
  keyboardShortcuts: true
}

const sampleYearsSource: UserProfileYearActivity[] = [
  {
    year: 2026,
    totalContributions: 1482,
    contributionsDelta: 18,
    deployments: 318,
    copilotTasks: 124,
    longestStreakDays: 42,
    currentStreakDays: 6,
    items: buildYearItems(2026, 2026),
    months: [
      {
        label: 'November 2026',
        entries: [
          {
            id: '2026-11-deploys',
            title: 'Deployed 14 releases across 3 Applications',
            description: 'acme-store (8), production-api (4), docs-site (2)',
            category: 'deploy',
            severity: 'info',
            icon: 'az az-cloud-upload',
            time: '2026-11-22T18:20:00Z',
            date: '2026-11-22'
          },
          {
            id: '2026-11-functions',
            title: 'Published 3 Functions updates',
            description: 'jwt-auth 2.4.1 and traffic-router 1.2.0',
            category: 'function',
            severity: 'success',
            icon: 'az az-code',
            time: '2026-11-18T14:05:00Z',
            date: '2026-11-18'
          },
          {
            id: '2026-11-firewall',
            title: 'Updated 4 firewall rule sets',
            description: 'Added rate limits to the production and checkout firewalls',
            category: 'security',
            severity: 'warning',
            icon: 'az az-shield',
            time: '2026-11-11T10:40:00Z',
            date: '2026-11-11'
          }
        ]
      },
      {
        label: 'October 2026',
        entries: [
          {
            id: '2026-10-deploys',
            title: 'Deployed 21 releases across 4 Applications',
            description: 'acme-store (12), checkout (6), site-assets (3)',
            category: 'deploy',
            severity: 'info',
            icon: 'az az-cloud-upload',
            time: '2026-10-28T16:15:00Z',
            date: '2026-10-28'
          },
          {
            id: '2026-10-copilot',
            title: 'Completed 19 Agent workflows',
            description: 'Cache policy review (11 tasks) and staging migration (8 tasks)',
            category: 'function',
            severity: 'neutral',
            icon: 'az az-sparkles',
            time: '2026-10-14T21:00:00Z',
            date: '2026-10-14'
          }
        ]
      }
    ]
  },
  {
    year: 2025,
    totalContributions: 1254,
    contributionsDelta: 24,
    deployments: 274,
    copilotTasks: 88,
    longestStreakDays: 31,
    currentStreakDays: 0,
    items: buildYearItems(2025, 2025),
    months: [
      {
        label: 'December 2025',
        entries: [
          {
            id: '2025-12-deploys',
            title: 'Deployed 19 releases across 3 Applications',
            description: 'acme-store (11), production-api (8)',
            category: 'deploy',
            severity: 'info',
            icon: 'az az-cloud-upload',
            time: '2025-12-19T17:45:00Z',
            date: '2025-12-19'
          },
          {
            id: '2025-12-tls',
            title: 'Renewed 6 TLS certificates',
            description: 'Automatic renewal is on for *.example.com',
            category: 'security',
            severity: 'success',
            icon: 'az az-shield',
            time: '2025-12-04T09:30:00Z',
            date: '2025-12-04'
          }
        ]
      }
    ]
  },
  {
    year: 2024,
    totalContributions: 980,
    contributionsDelta: 41,
    deployments: 196,
    copilotTasks: 41,
    longestStreakDays: 22,
    currentStreakDays: 0,
    items: buildYearItems(2024, 2024),
    months: [
      {
        label: 'November 2024',
        entries: [
          {
            id: '2024-11-functions',
            title: 'Created 5 Functions and 2 Object Storage buckets',
            description: 'image-resizer and site-assets',
            category: 'function',
            severity: 'info',
            icon: 'az az-code',
            time: '2024-11-15T12:00:00Z',
            date: '2024-11-15'
          }
        ]
      }
    ]
  },
  {
    year: 2023,
    totalContributions: 412,
    contributionsDelta: 0,
    deployments: 84,
    copilotTasks: 0,
    longestStreakDays: 14,
    currentStreakDays: 0,
    items: buildYearItems(2023, 2023),
    months: [
      {
        label: 'March 2023',
        entries: [
          {
            id: '2023-03-joined',
            title: 'Joined Azion and deployed a first Application',
            description: 'First production deploy of staging',
            category: 'deploy',
            severity: 'success',
            icon: 'az az-cloud-upload',
            time: '2023-03-12T15:00:00Z',
            date: '2023-03-12'
          }
        ]
      }
    ]
  }
]

function matchHistory(entry: UserProfileYearActivity): UserProfileYearActivity {
  const history = entry.months.flatMap((month) => month.entries)
  const newest = history.reduce((last, item) => (item.date > last ? item.date : last), '')
  const end = entry.year === 2026 ? newest : `${entry.year}-12-31`
  const byDate = new Map(
    entry.items.filter((item) => item.date <= end).map((item) => [item.date, { ...item }])
  )
  for (const item of history) {
    const day = byDate.get(item.date)
    if (day) day.category = item.category
    else byDate.set(item.date, { date: item.date, count: 3, category: item.category })
  }
  return {
    ...entry,
    items: [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
  }
}

export const sampleYears: UserProfileYearActivity[] = sampleYearsSource.map(matchHistory)
```

## `user-profile-model.ts`

```ts
import type { UserProfileCopy } from './user-profile-copy'

/** Active tab of the user profile page. */
export type UserProfileTab = 'overview' | 'profile' | 'security' | 'notifications' | 'preferences'

/** Category of a platform contribution. */
export type UserProfileContributionCategory = 'deploy' | 'function' | 'security'

/** Colour meaning of a history entry marker. */
export type UserProfileHistorySeverity = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

/** One daily contribution point with its platform category. */
export interface UserProfileContributionPoint {
  /** ISO date (YYYY-MM-DD). */
  date: string
  /** Number of contributions recorded on this day. */
  count: number
  /** Platform category, used by the category filter. */
  category: UserProfileContributionCategory
}

/** One entry of the contribution history. */
export interface UserProfileHistoryEntry {
  /** Stable key. */
  id: string
  /** Past-tense summary of what the user did. */
  title: string
  /** The resources it touched. */
  description: string
  /** Platform category, used by the category filter. */
  category: UserProfileContributionCategory
  /** Marker colour. */
  severity: UserProfileHistorySeverity
  /** Azion icon class of the marker. */
  icon: string
  /** ISO timestamp of the entry. */
  time: string
  /** ISO date (YYYY-MM-DD), matched against the day picked in the graph. */
  date: string
}

/** One month of the contribution history. */
export interface UserProfileHistoryMonth {
  /** Month heading, such as November 2026. */
  label: string
  /** Entries of the month, newest first. */
  entries: UserProfileHistoryEntry[]
}

/** One year of metrics, daily contributions and history. */
export interface UserProfileYearActivity {
  /** Calendar year. */
  year: number
  /** Platform contributions in the year. */
  totalContributions: number
  /** Change against the year before, in percent; 0 hides it. */
  contributionsDelta: number
  /** Application and Function deployments in the year. */
  deployments: number
  /** Completed Agent tasks in the year. */
  copilotTasks: number
  /** Longest run of consecutive active days. */
  longestStreakDays: number
  /** Current run of consecutive active days. */
  currentStreakDays: number
  /** Daily contribution points for the graph. */
  items: UserProfileContributionPoint[]
  /** Month-grouped contribution history. */
  months: UserProfileHistoryMonth[]
}

/** Personal profile, contact and visibility data. */
export interface UserProfileData {
  /** First name. */
  firstName: string
  /** Last name. */
  lastName: string
  /** Profile handle, without the leading at sign. */
  handle: string
  /** Account role shown as a Tag. */
  role: string
  /** Primary email address. */
  email: string
  /** Verified addresses notifications can be sent to. */
  alternateEmails: string[]
  /** ISO 3166-1 alpha-2 country of the phone number. */
  phoneCountry: string
  /** Phone digits. */
  phoneDigits: string
  /** IANA time zone. */
  timezone: string
  /** Show the local time to team members. */
  displayLocalTime: boolean
  /** BCP 47 interface language. */
  language: string
  /** City and country. */
  location: string
  /** Year the user joined the Azion platform. */
  memberSince: string
  /** Short bio. */
  bio: string
  /** Website or GitHub profile URL. */
  websiteUrl: string
  /** Hide the profile and its activity from organization directories. */
  privateProfile: boolean
  /** Count contributions to private accounts in the graph. */
  includePrivateContributions: boolean
}

/** Security state and the organization's SSO and SCIM policy. */
export interface UserProfileSecurityPolicy {
  /** The password is managed by an external SSO or SCIM provider. */
  ssoManaged: boolean
  /** Name of the identity provider. */
  ssoProvider: string
  /** Multi-factor authentication is on for the user. */
  mfaEnabled: boolean
  /** The organization requires multi-factor authentication. */
  mfaEnforced: boolean
  /** Active personal tokens. */
  activeTokensCount: number
  /** ISO timestamp of the last time a personal token was used. */
  lastTokenUsedAt: string
  /** The client that used it, such as the Azion CLI. */
  lastTokenClient: string
}

/** How often a digest is sent. */
export type UserProfileDigestCadence = 'daily' | 'weekly' | 'monthly' | 'off'

/** Where a digest is delivered. */
export type UserProfileDigestChannel = 'email' | 'in-app' | 'both'

/** Where a real-time alert is delivered. */
export type UserProfileAlertChannel = 'both' | 'email' | 'in-app' | 'off'

/** Which deployments raise an alert. */
export type UserProfileDeployAlertChannel = 'failures' | 'all' | 'in-app' | 'off'

/** Notification routing, scheduled digests and real-time alerts. */
export interface UserProfileNotificationSettings {
  /** Default notification address. */
  defaultEmail: string
  /** Application Security Digest cadence. */
  securityDigestCadence: UserProfileDigestCadence
  /** Application Security Digest channel. */
  securityDigestChannel: UserProfileDigestChannel
  /** Platform and Delivery Digest cadence. */
  deliveryDigestCadence: UserProfileDigestCadence
  /** Platform and Delivery Digest channel. */
  deliveryDigestChannel: UserProfileDigestChannel
  /** Account Activity and AI Adoption Digest cadence. */
  activityAiDigestCadence: UserProfileDigestCadence
  /** Account Activity and AI Adoption Digest channel. */
  activityAiDigestChannel: UserProfileDigestChannel
  /** Resources the user watches. */
  watchedResourcesCount: number
  /** Channel for watched resources. */
  watchedResourcesChannel: UserProfileAlertChannel
  /** Channel for mentions. */
  mentionsChannel: UserProfileAlertChannel
  /** Which deployments raise an alert. */
  deployAlertsChannel: UserProfileDeployAlertChannel
  /** Channel for Agent sessions. */
  copilotSessionsChannel: UserProfileAlertChannel
  /** Email when a personal token is created or expires. */
  tokenAlerts: boolean
  /** Show release notes and tips in the console. */
  releaseNotes: boolean
}

/** Console theme and keyboard shortcut preferences. */
export interface UserProfilePreferences {
  /** Console theme. */
  theme: 'system' | 'dark' | 'light'
  /** Keyboard shortcuts on, and their hints shown on buttons and menus. */
  keyboardShortcuts: boolean
}

/** The password fields of the security tab. */
export interface UserProfileSecurityForm {
  /** Current password. */
  currentPassword: string
  /** New password. */
  newPassword: string
  /** New password, typed again. */
  confirmPassword: string
}

/** A field of the profile that must be filled in correctly before a save. */
export type UserProfileCheckedField = 'firstName' | 'lastName' | 'handle' | 'email'

/** The error shown under each profile field that blocks a save. */
export type UserProfileFieldErrors = Partial<Record<UserProfileCheckedField, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function profileFieldErrors(
  profile: UserProfileData,
  copy: UserProfileCopy
): UserProfileFieldErrors {
  const errors: UserProfileFieldErrors = {}
  if (!profile.firstName.trim()) errors.firstName = copy.firstNameRequired
  if (!profile.lastName.trim()) errors.lastName = copy.lastNameRequired
  if (!profile.handle.trim()) errors.handle = copy.handleRequired
  if (!EMAIL_PATTERN.test(profile.email.trim())) errors.email = copy.emailInvalid
  return errors
}

/** Everything the save event hands back. */
export interface UserProfileSavePayload {
  /** The edited profile. */
  profile: UserProfileData
  /** The edited notification settings. */
  notifications: UserProfileNotificationSettings
  /** The edited preferences. */
  preferences: UserProfilePreferences
}

/** What the change-password event hands back. */
export interface UserProfilePasswordChange {
  /** The password the user signs in with today. */
  currentPassword: string
  /** The new password; it meets every requirement and was typed twice. */
  newPassword: string
}

/** One choice of a select or a toggle group. */
export interface UserProfileOption<TValue extends string = string> {
  /** Text of the choice. */
  label: string
  /** Value it writes. */
  value: TValue
}

export const categoryOptions = (
  copy: UserProfileCopy
): UserProfileOption<'all' | UserProfileContributionCategory>[] => [
  { label: copy.categoryAll, value: 'all' },
  { label: copy.categoryDeploy, value: 'deploy' },
  { label: copy.categoryFunction, value: 'function' },
  { label: copy.categorySecurity, value: 'security' }
]

export const timezoneOptions = (copy: UserProfileCopy): UserProfileOption[] => [
  { label: copy.timezoneLosAngeles, value: 'America/Los_Angeles' },
  { label: copy.timezoneNewYork, value: 'America/New_York' },
  { label: copy.timezoneUtc, value: 'UTC' },
  { label: copy.timezoneBerlin, value: 'Europe/Berlin' }
]

export const cadenceOptions = (
  copy: UserProfileCopy
): UserProfileOption<UserProfileDigestCadence>[] => [
  { label: copy.cadenceDaily, value: 'daily' },
  { label: copy.cadenceWeekly, value: 'weekly' },
  { label: copy.cadenceMonthly, value: 'monthly' },
  { label: copy.off, value: 'off' }
]

export const digestChannelOptions = (
  copy: UserProfileCopy
): UserProfileOption<UserProfileDigestChannel>[] => [
  { label: copy.channelEmail, value: 'email' },
  { label: copy.channelBoth, value: 'both' },
  { label: copy.channelInApp, value: 'in-app' }
]

export const alertChannelOptions = (
  copy: UserProfileCopy
): UserProfileOption<UserProfileAlertChannel>[] => [
  { label: copy.channelBoth, value: 'both' },
  { label: copy.channelEmailOnly, value: 'email' },
  { label: copy.channelInAppOnly, value: 'in-app' },
  { label: copy.off, value: 'off' }
]

export const deployAlertOptions = (
  copy: UserProfileCopy
): UserProfileOption<UserProfileDeployAlertChannel>[] => [
  { label: copy.deployFailures, value: 'failures' },
  { label: copy.deployAll, value: 'all' },
  { label: copy.channelInAppOnly, value: 'in-app' },
  { label: copy.off, value: 'off' }
]

type DigestKey = 'security' | 'delivery' | 'activityAi'

export interface UserProfileDigest {
  /** Stable key. */
  key: DigestKey
  /** Digest name. */
  title: string
  /** What the digest summarizes. */
  description: string
  /** Settings field that holds its cadence. */
  cadence: `${DigestKey}DigestCadence`
  /** Settings field that holds its channel. */
  channel: `${DigestKey}DigestChannel`
}

export const digests = (copy: UserProfileCopy): UserProfileDigest[] => [
  {
    key: 'security',
    title: copy.securityDigest,
    description: copy.securityDigestDescription,
    cadence: 'securityDigestCadence',
    channel: 'securityDigestChannel'
  },
  {
    key: 'delivery',
    title: copy.deliveryDigest,
    description: copy.deliveryDigestDescription,
    cadence: 'deliveryDigestCadence',
    channel: 'deliveryDigestChannel'
  },
  {
    key: 'activityAi',
    title: copy.activityAiDigest,
    description: copy.activityAiDigestDescription,
    cadence: 'activityAiDigestCadence',
    channel: 'activityAiDigestChannel'
  }
]

export function pickOption<TValue extends string>(
  options: UserProfileOption<TValue>[],
  value: string,
  fallback: TValue
): TValue {
  return options.find((option) => option.value === value)?.value ?? fallback
}

export function filterHistory(
  months: UserProfileHistoryMonth[],
  category: 'all' | UserProfileContributionCategory,
  date: string | null
): UserProfileHistoryMonth[] {
  return months
    .map((month) => ({
      label: month.label,
      entries: month.entries.filter(
        (entry) =>
          (category === 'all' || entry.category === category) && (!date || entry.date === date)
      )
    }))
    .filter((month) => month.entries.length > 0)
}
```

## `user-profile-copy.ts`

```ts
export const USER_PROFILE_COPY = {
  loadErrorTitle: "Your profile didn't load",
  retry: 'Retry',
  summaryLabel: 'Profile summary',
  tabOverview: 'Overview',
  tabProfile: 'Profile and bio',
  tabSecurity: 'Security and access',
  tabNotifications: 'Notifications',
  tabPreferences: 'Preferences',
  unsavedChanges: 'You have unsaved changes.',
  discard: 'Discard',
  saveChanges: 'Save changes',

  onAzionSince: (year: string) => `On Azion since ${year}`,

  aboutLabel: 'About',
  location: 'Location',
  timeZone: 'Time zone',
  email: 'Email',
  website: 'Website',
  memberSince: 'On Azion since',
  signInSecurityLabel: 'Sign-in security',
  signIn: 'Sign-in',
  signInSso: (provider: string) => `Single sign-on with ${provider}`,
  signInPassword: 'Password',
  mfa: 'Multi-factor authentication',
  mfaOn: 'On',
  mfaOff: 'Off',
  reviewSecurity: 'Review security',

  contributionYear: 'Contribution year',
  metricsLabel: 'Platform contribution metrics',
  contributions: 'Contributions',
  contributionsDelta: 'vs. last year',
  deployments: 'Deployments',
  agentTasks: 'Agent tasks',
  longestStreak: 'Longest streak',
  currentStreak: 'Current streak',
  days: 'days',
  contributionsIn: (year: number) => `Platform contributions in ${year}`,
  contributionsDescription:
    'Deploys, Functions, firewall rules and Agent workflows, one square per day.',
  contributionCategory: 'Contribution category',
  categoryAll: 'All',
  categoryDeploy: 'Deploys',
  categoryFunction: 'Functions',
  categorySecurity: 'Security',
  historyTitle: 'Contribution history',
  showAllDays: 'Show all days',
  historyEmptyTitle: 'No contributions yet',
  historyEmptyDescription: 'Deploys, Functions and firewall changes you make show up here.',
  historyNothingOn: (day: string) => `Nothing in the history on ${day}`,
  historyNoMatchTitle: 'Nothing matches these filters',
  historyNoMatchDescription:
    'The history keeps the larger changes of each month. Pick another day or category, or show everything again.',
  resetFilters: 'Reset filters',

  personalInformation: 'Personal information',
  personalInformationHint:
    'Who you are across the Azion console: in headers, activity and team lists.',
  profilePicture: 'Profile picture',
  profilePictureDescription: 'A small picture next to your name. Shown at 48 pixels or less.',
  upload: 'Upload',
  remove: 'Remove',
  firstName: 'First name',
  lastName: 'Last name',
  handle: 'Handle',
  handleDescription: 'Used for mentions and in your profile link.',
  bio: 'Bio',
  bioDescription: 'A line about what you build on Azion.',
  timeZoneDescription: 'Times in deployments, activity and audit logs use it.',
  timezoneLosAngeles: 'Pacific Time (Los Angeles)',
  timezoneNewYork: 'Eastern Time (New York)',
  timezoneUtc: 'Coordinated Universal Time (UTC)',
  timezoneBerlin: 'Central European Time (Berlin)',
  showLocalTime: 'Show my local time',
  showLocalTimeDescription: 'Team members see the time difference from theirs.',
  language: 'Language',
  languageDescription: 'The language of the console and of the emails Azion sends you.',
  contact: 'Contact and links',
  contactHint: 'How Azion and your team reach you.',
  emailDescription: 'For account recovery and notifications.',
  phone: 'Phone number',
  phoneDescription: 'With the country code.',
  websiteOrGithub: 'Website or GitHub',
  websiteOrGithubDescription: 'Shown on your profile.',
  visibility: 'Contributions and visibility',
  visibilityHint: 'What other members of your organization see.',
  privateProfile: 'Private profile',
  privateProfileDescription:
    'Hide your contribution graph and history from organization directories.',
  privateContributions: 'Count private contributions',
  privateContributionsDescription:
    'Add contributions to private accounts to the graph, without the resource names.',
  firstNameRequired: 'Enter your first name.',
  lastNameRequired: 'Enter your last name.',
  handleRequired: 'Enter a handle.',
  emailInvalid: 'Enter an email address like jane.doe@example.com.',

  password: 'Password',
  passwordHintSso: 'Your organization signs you in through its identity provider.',
  passwordHint: 'Change the password you sign in to the Azion console with.',
  managedBy: (provider: string) => `Managed by ${provider}`,
  managedByDescription:
    "Your password is set and reset in your organization's identity provider (SSO and SCIM), so it can't be changed here.",
  currentPassword: 'Current password',
  newPassword: 'New password',
  newPasswordDescription: "Use one you don't use anywhere else.",
  confirmPassword: 'Confirm new password',
  changePassword: 'Change password',
  currentPasswordRequired: 'Enter your current password.',
  newPasswordInvalid: 'Meet every requirement above.',
  passwordsDiffer: "The passwords don't match.",
  access: 'Sign-in and access',
  accessHint: 'Protect how you sign in and how tools reach your account.',
  mfaEnforcedDescription: 'Your organization requires it, so it stays on.',
  mfaDescription: 'Ask for a code from an authenticator app every time you sign in.',
  mfaRequired: 'Required by your organization',
  mfaOffTitle: 'Turn off multi-factor authentication?',
  mfaOffDescription:
    "You'll sign in with your password alone, and anyone who learns it can get into your account.",
  mfaOffConfirm: 'Turn off',
  personalTokens: 'Personal tokens',
  tokensActive: (count: number) => `${count} active. Last used`,
  tokensFrom: (client: string) => `from ${client}.`,
  manageTokens: 'Manage tokens',

  delivery: 'Delivery',
  deliveryHint: 'Where Azion sends your notification emails.',
  notificationEmail: 'Notification email',
  notificationEmailDescription:
    'Every email below goes here unless your organization routes it elsewhere.',
  digests: 'Scheduled digests',
  digestsHint: 'Summaries of what happened in your accounts, one per area of the platform.',
  securityDigest: 'Application Security Digest',
  securityDigestDescription:
    'Threats the Web Application Firewall blocked, Network Shield mitigations, Bot Manager hits and certificate health.',
  deliveryDigest: 'Platform and Delivery Digest',
  deliveryDigestDescription:
    'Application deploys, Functions error rates, cache offload trends and build status.',
  activityAiDigest: 'Account Activity and AI Adoption Digest',
  activityAiDigestDescription:
    'Team and permission changes, personal token audits and Agent usage across your accounts.',
  digestFrequency: (digest: string) => `${digest} frequency`,
  digestChannel: (digest: string) => `${digest} channel`,
  cadenceDaily: 'Daily',
  cadenceWeekly: 'Weekly',
  cadenceMonthly: 'Monthly',
  off: 'Off',
  channelEmail: 'Email',
  channelBoth: 'Email and in-app',
  channelInApp: 'In-app',
  channelEmailOnly: 'Email only',
  channelInAppOnly: 'In-app only',
  deployFailures: 'Failed deploys only',
  deployAll: 'Every deploy',
  alerts: 'Watched resources and alerts',
  alertsHint: 'What reaches you right away, and where.',
  watchedResources: 'Watched resources',
  watchedResourcesDescription: 'Applications, Functions and firewalls you watch.',
  watchedResourcesLink: (count: number) => `See the ${count} you watch`,
  watchedResourcesChannel: 'Watched resources channel',
  mentions: 'Mentions',
  mentionsDescription:
    'When someone mentions you in an incident note, a review or a deploy approval.',
  mentionsChannel: 'Mentions channel',
  deployAlerts: 'Deployments and builds',
  deployAlertsDescription: 'Application deploys and Functions builds.',
  deployAlertsChannel: 'Deployments and builds alerts',
  agentSessions: 'Agent sessions',
  agentSessionsDescription: 'When a long agent task finishes or waits for your approval.',
  agentSessionsChannel: 'Agent sessions channel',
  tokenAlerts: 'Personal token alerts',
  tokenAlertsDescription: 'An email as soon as a token is created or is about to expire.',
  releaseNotes: 'Release notes and tips',
  releaseNotesDescription: 'New features and tips inside the console.',

  appearance: 'Appearance and keyboard',
  appearanceHint: 'How the Azion console looks and responds for you.',
  theme: 'Theme',
  themeDescription: 'Follow your system, or keep the console light or dark.',
  keyboardShortcuts: 'Keyboard shortcuts',
  keyboardShortcutsDescription:
    'Turn on console shortcuts and show their keys on buttons and menus. Off, the keys are hidden everywhere.'
}

export type UserProfileCopy = typeof USER_PROFILE_COPY
```

## `parts/profile-header.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from '../user-profile-copy'
  import type { UserProfileData } from '../user-profile-model'

  export interface ProfileHeaderProps {
    /** The profile shown in the header. */
    profile: UserProfileData
    /** The profile is loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileHeaderProps>(), { labels: () => ({}) })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const initials = computed(() =>
    `${props.profile.firstName.charAt(0)}${props.profile.lastName.charAt(0)}`.toUpperCase()
  )
  const fullName = computed(() => `${props.profile.firstName} ${props.profile.lastName}`.trim())
  const details = computed(() =>
    [
      { text: props.profile.handle && `@${props.profile.handle}`, dir: 'ltr' },
      { text: props.profile.location, dir: 'auto' },
      {
        text: props.profile.memberSince && copy.value.onAzionSince(props.profile.memberSince),
        dir: 'auto'
      }
    ].filter((detail): detail is { text: string; dir: string } => Boolean(detail.text))
  )
</script>

<template>
  <header
    class="flex min-w-0 items-center gap-(--spacing-sm) @5xl/profile:flex-col @5xl/profile:items-start"
  >
    <Skeleton
      v-if="loading"
      width="3rem"
      height="3rem"
      variant="circle"
    />
    <Avatar
      v-else
      :label="initials"
      :alt="fullName"
      size="large"
    />
    <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
      <Skeleton
        key="skeleton-2"
        v-if="loading"
        width="12rem"
        height="1.25rem"
      />
      <div
        v-else
        class="flex flex-wrap items-center gap-(--spacing-xs)"
      >
        <h1 class="text-heading-sm text-(--text-default) @5xl/profile:text-heading-md">
          {{ fullName }}
        </h1>
        <Tag :label="profile.role" />
      </div>
      <Skeleton
        key="skeleton-3"
        v-if="loading"
        width="16rem"
        height="1rem"
      />
      <ul
        v-else
        class="flex min-w-0 flex-wrap text-body-sm text-(--text-muted) @5xl/profile:flex-col @5xl/profile:gap-(--spacing-2xs)"
      >
        <li
          v-for="(detail, index) in details"
          :key="detail.text"
          :data-listed="index > 0 || null"
          class="not-last:after:px-(--spacing-2xs) not-last:after:content-['·'_/_''] @5xl/profile:not-last:after:hidden @5xl/profile:data-[listed]:hidden"
        >
          <bdi :dir="detail.dir">{{ detail.text }}</bdi>
        </li>
      </ul>
      <p
        v-if="!loading && profile.bio"
        class="hidden text-body-sm text-(--text-default) @5xl/profile:block"
      >
        {{ profile.bio }}
      </p>
    </div>
  </header>
</template>
```

## `parts/profile-about.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from '../user-profile-copy'
  import {
    timezoneOptions,
    type UserProfileData,
    type UserProfileSecurityPolicy,
    type UserProfileTab
  } from '../user-profile-model'

  export interface ProfileAboutProps {
    /** The saved profile. */
    profile: UserProfileData
    /** The security state and the organization's policy. */
    policy: UserProfileSecurityPolicy
    /** The profile is loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileAboutProps>(), { labels: () => ({}) })

  const emit = defineEmits<{ 'open-tab': [event: MouseEvent, tab: UserProfileTab] }>()

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const timezone = computed(
    () =>
      timezoneOptions(copy.value).find((option) => option.value === props.profile.timezone)
        ?.label ?? props.profile.timezone
  )
  const website = computed(() => props.profile.websiteUrl.replace(/^https?:\/\//, ''))
</script>

<template>
  <div class="flex flex-col gap-(--spacing-lg)">
    <KeyValueList
      :aria-label="copy.aboutLabel"
      :loading="loading"
    >
      <KeyValueList.Item
        v-if="profile.location"
        :label="copy.location"
        >{{ profile.location }}</KeyValueList.Item
      >
      <KeyValueList.Item :label="copy.timeZone">{{ timezone }}</KeyValueList.Item>
      <KeyValueList.Item :label="copy.email">{{ profile.email }}</KeyValueList.Item>
      <KeyValueList.Item
        key="key-value-list.item-2"
        v-if="profile.websiteUrl"
        :label="copy.website"
      >
        <Link
          :href="profile.websiteUrl"
          :label="website"
          target="_blank"
          inline
        />
      </KeyValueList.Item>
      <KeyValueList.Item
        key="key-value-list.item-3"
        v-if="profile.memberSince"
        :label="copy.memberSince"
        >{{ profile.memberSince }}</KeyValueList.Item
      >
    </KeyValueList>
    <KeyValueList
      :aria-label="copy.signInSecurityLabel"
      :loading="loading"
    >
      <KeyValueList.Item :label="copy.signIn">
        {{ policy.ssoManaged ? copy.signInSso(policy.ssoProvider) : copy.signInPassword }}
      </KeyValueList.Item>
      <KeyValueList.Item :label="copy.mfa">
        <StatusIndicator
          :severity="policy.mfaEnabled ? 'success' : 'warning'"
          :label="policy.mfaEnabled ? copy.mfaOn : copy.mfaOff"
        />
      </KeyValueList.Item>
    </KeyValueList>
    <div>
      <Button
        type="button"
        :label="copy.reviewSecurity"
        variant="outline"
        size="medium"
        @click="emit('open-tab', $event, 'security')"
      />
    </div>
  </div>
</template>
```

## `parts/profile-overview.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ContributionGraph from '@aziontech/ui/contribution-graph'
  import EmptyState from '@aziontech/ui/empty-state'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import Tag from '@aziontech/ui/tag'
  import Timeline from '@aziontech/ui/timeline'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, ref, watch } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from '../user-profile-copy'
  import {
    categoryOptions,
    filterHistory,
    type UserProfileContributionCategory,
    type UserProfileYearActivity
  } from '../user-profile-model'

  export interface ProfileOverviewProps {
    /** Every year of activity, newest first. */
    years: UserProfileYearActivity[]
    /** The activity is loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileOverviewProps>(), { labels: () => ({}) })

  const selectedYear = defineModel<number>('selectedYear', { required: true })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const category = ref<'all' | UserProfileContributionCategory>('all')
  const selectedDate = ref<string | null>(null)

  const activeYear = computed<UserProfileYearActivity | null>(
    () => props.years.find((entry) => entry.year === selectedYear.value) ?? props.years[0] ?? null
  )
  const yearOptions = computed(() =>
    props.years.map((entry) => ({ label: String(entry.year), value: String(entry.year) }))
  )
  const shownYear = computed(() => activeYear.value?.year ?? selectedYear.value)
  const yearValue = computed({
    get: () => String(shownYear.value),
    set: (value: string) => {
      selectedYear.value = Number(value)
    }
  })

  const graphItems = computed(() => {
    const items = activeYear.value?.items ?? []
    return category.value === 'all'
      ? items
      : items.filter((item) => item.category === category.value)
  })

  const history = computed(() =>
    filterHistory(activeYear.value?.months ?? [], category.value, selectedDate.value)
  )
  const filtered = computed(() => selectedDate.value !== null || category.value !== 'all')

  const { formatDate } = useLocale()
  const formatDay = (iso: string) => formatDate(iso, { dateStyle: 'medium', timeZone: 'UTC' })

  watch(selectedYear, () => {
    selectedDate.value = null
  })

  const graphEl = ref<HTMLElement | null>(null)

  async function showAllDays() {
    selectedDate.value = null
    await nextTick()
    graphEl.value?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus()
  }

  const emptyTitle = computed(() => {
    if (!filtered.value) return copy.value.historyEmptyTitle
    if (selectedDate.value && category.value === 'all')
      return copy.value.historyNothingOn(formatDay(selectedDate.value))
    return copy.value.historyNoMatchTitle
  })

  function resetFilters() {
    selectedDate.value = null
    category.value = 'all'
  }
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <div
      v-if="years.length > 1"
      class="flex"
    >
      <ToggleGroup
        v-if="years.length <= 5"
        v-model="yearValue"
        :options="yearOptions"
        size="small"
        :aria-label="copy.contributionYear"
      />
      <Select
        :options="yearOptions"
        v-else
        v-model="yearValue"
        variant="ghost"
        size="medium"
      >
        <Select.Trigger :aria-label="copy.contributionYear" />
        <Select.Content />
      </Select>
    </div>
    <div
      v-else-if="loading"
      class="flex"
      data-slot="year-loading"
    >
      <Skeleton
        width="12rem"
        height="1.75rem"
      />
    </div>
    <div
      class="grid grid-cols-2 gap-(--layout-group-gap) md:hidden"
      role="group"
      :aria-label="copy.metricsLabel"
      data-slot="metrics-compact"
    >
      <StatTile
        :label="copy.contributions"
        :value="activeYear?.totalContributions ?? 0"
        :delta="activeYear?.contributionsDelta || null"
        :delta-label="copy.contributionsDelta"
        :loading="loading"
      />
      <StatTile
        :label="copy.deployments"
        :value="activeYear?.deployments ?? 0"
        :loading="loading"
      />
      <StatTile
        :label="copy.agentTasks"
        :value="activeYear?.copilotTasks ?? 0"
        :loading="loading"
      />
      <StatTile
        :label="copy.longestStreak"
        :value="activeYear?.longestStreakDays ?? 0"
        :unit="copy.days"
        :loading="loading"
      />
      <StatTile
        class="col-span-2"
        :label="copy.currentStreak"
        :value="activeYear?.currentStreakDays ?? 0"
        :unit="copy.days"
        :loading="loading"
      />
    </div>
    <div class="max-md:hidden">
      <StatTileGroup :aria-label="copy.metricsLabel">
        <StatTile
          :label="copy.contributions"
          :value="activeYear?.totalContributions ?? 0"
          :delta="activeYear?.contributionsDelta || null"
          :delta-label="copy.contributionsDelta"
          :loading="loading"
        />
        <StatTile
          :label="copy.deployments"
          :value="activeYear?.deployments ?? 0"
          :loading="loading"
        />
        <StatTile
          :label="copy.agentTasks"
          :value="activeYear?.copilotTasks ?? 0"
          :loading="loading"
        />
        <StatTile
          :label="copy.longestStreak"
          :value="activeYear?.longestStreakDays ?? 0"
          :unit="copy.days"
          :loading="loading"
        />
        <div class="grid @md/stat-tile-group:@max-3xl/stat-tile-group:col-span-2">
          <StatTile
            :label="copy.currentStreak"
            :value="activeYear?.currentStreakDays ?? 0"
            :unit="copy.days"
            :loading="loading"
          />
        </div>
      </StatTileGroup>
    </div>

    <Card>
      <div class="flex flex-col gap-(--spacing-md)">
        <div class="flex flex-wrap items-start justify-between gap-(--spacing-sm)">
          <div class="flex flex-col gap-(--spacing-2xs)">
            <h2 class="text-heading-xs text-(--text-default)">
              {{ copy.contributionsIn(shownYear) }}
            </h2>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.contributionsDescription }}
            </p>
          </div>
          <ToggleGroup
            v-model="category"
            :options="categoryOptions(copy)"
            size="small"
            :aria-label="copy.contributionCategory"
          />
        </div>

        <div
          ref="graphEl"
          class="min-w-0"
        >
          <ContributionGraph
            v-model:selected-date="selectedDate"
            :items="graphItems"
            :year="shownYear"
            :loading="loading"
            :aria-label="copy.contributionsIn(shownYear)"
          />
        </div>
      </div>
    </Card>

    <Card>
      <div class="flex flex-col gap-(--spacing-md)">
        <div class="flex flex-wrap items-center gap-(--spacing-xs)">
          <h2 class="text-heading-xs text-(--text-default)">{{ copy.historyTitle }}</h2>
          <Tag
            v-if="selectedDate"
            :label="formatDay(selectedDate)"
          />
          <Button
            v-if="selectedDate"
            type="button"
            :label="copy.showAllDays"
            variant="ghost"
            size="small"
            @click="showAllDays"
          />
        </div>

        <EmptyState
          :heading-level="3"
          v-if="!loading && history.length === 0"
          :title="emptyTitle"
          :description="filtered ? copy.historyNoMatchDescription : copy.historyEmptyDescription"
          icon="az az-history"
          size="small"
        >
          <template
            v-if="filtered"
            #actions
          >
            <Button
              type="button"
              :label="copy.resetFilters"
              variant="outline"
              size="small"
              @click="resetFilters"
            />
          </template>
        </EmptyState>
        <Timeline
          v-else
          :loading="loading"
          :loading-count="5"
          time-format="utc"
          :aria-label="copy.historyTitle"
          :heading-level="3"
        >
          <Timeline.Group
            v-for="month in history"
            :key="month.label"
            :label="month.label"
          >
            <Timeline.Item
              v-for="entry in month.entries"
              :key="entry.id"
              :title="entry.title"
              :description="entry.description"
              :severity="entry.severity"
              :icon="entry.icon"
              :time="entry.time"
            />
          </Timeline.Group>
        </Timeline>
      </div>
    </Card>
  </div>
</template>
```

## `parts/profile-bio-tab.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import LanguageSelect from '@aziontech/ui/language-select'
  import PhoneInput from '@aziontech/ui/phone-input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, useId } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from '../user-profile-copy'
  import {
    timezoneOptions,
    type UserProfileData,
    type UserProfileFieldErrors
  } from '../user-profile-model'
  import ProfileSelect from './profile-select.vue'

  export interface ProfileBioTabProps {
    /** The error under each field that blocks a save. */
    errors: UserProfileFieldErrors
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileBioTabProps>(), { labels: () => ({}) })

  const form = defineModel<UserProfileData>('form', { required: true })

  const errorIds = {
    firstName: useId(),
    lastName: useId(),
    handle: useId(),
    email: useId()
  }

  const emit = defineEmits<{
    'upload-avatar': [event: MouseEvent]
    'remove-avatar': [event: MouseEvent]
  }>()

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const initials = computed(() =>
    `${form.value.firstName.charAt(0)}${form.value.lastName.charAt(0)}`.toUpperCase()
  )
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      :label="copy.personalInformation"
      :hint="copy.personalInformationHint"
      anchor="personal-information"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.profilePicture"
            :description="copy.profilePictureDescription"
            variant="compact"
          >
            <div class="flex items-center gap-(--spacing-xs)">
              <Avatar
                :label="initials"
                :alt="`${form.firstName} ${form.lastName}`"
              />
              <Button
                type="button"
                :label="copy.upload"
                variant="outline"
                size="small"
                @click="emit('upload-avatar', $event)"
              />
              <Button
                type="button"
                :label="copy.remove"
                variant="ghost"
                size="small"
                @click="emit('remove-avatar', $event)"
              />
            </div>
          </SettingsRow>
          <SettingsRow :title="copy.firstName">
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.firstName"
                :invalid="Boolean(errors.firstName)"
                :aria-describedby="errors.firstName ? errorIds.firstName : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.firstName"
                autocomplete="off"
              />
              <FieldError
                v-if="errors.firstName"
                :id="errorIds.firstName"
                >{{ errors.firstName }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow :title="copy.lastName">
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.lastName"
                :invalid="Boolean(errors.lastName)"
                :aria-describedby="errors.lastName ? errorIds.lastName : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.lastName"
                autocomplete="off"
              />
              <FieldError
                v-if="errors.lastName"
                :id="errorIds.lastName"
                >{{ errors.lastName }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.handle"
            :description="copy.handleDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.handle"
                :invalid="Boolean(errors.handle)"
                :aria-describedby="errors.handle ? errorIds.handle : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.handle"
              />
              <FieldError
                v-if="errors.handle"
                :id="errorIds.handle"
                >{{ errors.handle }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.bio"
            :description="copy.bioDescription"
            variant="stacked"
          >
            <Textarea
              v-model="form.bio"
              class="w-full"
              :aria-label="copy.bio"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.timeZone"
            :description="copy.timeZoneDescription"
          >
            <ProfileSelect
              v-model="form.timezone"
              :options="timezoneOptions(copy)"
              :aria-label="copy.timeZone"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.showLocalTime"
            :description="copy.showLocalTimeDescription"
            variant="compact"
          >
            <Switch
              v-model="form.displayLocalTime"
              :aria-label="copy.showLocalTime"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.language"
            :description="copy.languageDescription"
          >
            <LanguageSelect
              v-model="form.language"
              size="large"
              class="w-full"
              :aria-label="copy.language"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.contact"
      :hint="copy.contactHint"
      anchor="contact"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.email"
            :description="copy.emailDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.email"
                type="email"
                :invalid="Boolean(errors.email)"
                :aria-describedby="errors.email ? errorIds.email : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.email"
                autocomplete="off"
              />
              <FieldError
                v-if="errors.email"
                :id="errorIds.email"
                >{{ errors.email }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.phone"
            :description="copy.phoneDescription"
          >
            <PhoneInput
              v-model="form.phoneDigits"
              v-model:country="form.phoneCountry"
              size="large"
              :aria-label="copy.phone"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.websiteOrGithub"
            :description="copy.websiteOrGithubDescription"
          >
            <Input
              v-model="form.websiteUrl"
              inputmode="url"
              autocomplete="off"
              size="large"
              class="w-full"
              :aria-label="copy.websiteOrGithub"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.visibility"
      :hint="copy.visibilityHint"
      anchor="visibility"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.privateProfile"
            :description="copy.privateProfileDescription"
            variant="compact"
          >
            <Switch
              v-model="form.privateProfile"
              :aria-label="copy.privateProfile"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.privateContributions"
            :description="copy.privateContributionsDescription"
            variant="compact"
          >
            <Switch
              v-model="form.includePrivateContributions"
              :aria-label="copy.privateContributions"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>
  </div>
</template>
```

## `parts/profile-security-tab.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import PasswordInput from '@aziontech/ui/password-input'
  import { DEFAULT_PASSWORD_REQUIREMENTS } from '@aziontech/ui/password-requirements'
  import PasswordRequirements from '@aziontech/ui/password-requirements-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed, ref, useId, watch } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from '../user-profile-copy'
  import type {
    UserProfilePasswordChange,
    UserProfileSecurityForm,
    UserProfileSecurityPolicy
  } from '../user-profile-model'

  export interface ProfileSecurityTabProps {
    /** The security state and the organization's policy. */
    policy: UserProfileSecurityPolicy
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileSecurityTabProps>(), { labels: () => ({}) })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const form = defineModel<UserProfileSecurityForm>('form', { required: true })

  const emit = defineEmits<{
    'manage-tokens': [event: MouseEvent]
    'change-password': [event: MouseEvent, change: UserProfilePasswordChange]
    'mfa-change': [enabled: boolean]
  }>()

  const currentErrorId = useId()
  const newErrorId = useId()
  const confirmErrorId = useId()

  const submitted = ref(false)
  const confirmingMfaOff = ref(false)

  const currentError = computed(() =>
    submitted.value && !form.value.currentPassword ? copy.value.currentPasswordRequired : ''
  )
  const newError = computed(() =>
    submitted.value &&
    !DEFAULT_PASSWORD_REQUIREMENTS.every((rule) => rule.test.test(form.value.newPassword))
      ? copy.value.newPasswordInvalid
      : ''
  )
  const confirmError = computed(() =>
    submitted.value && form.value.confirmPassword !== form.value.newPassword
      ? copy.value.passwordsDiffer
      : ''
  )

  const mfaOn = ref(props.policy.mfaEnabled)
  watch(
    () => props.policy.mfaEnabled,
    (enabled) => {
      mfaOn.value = enabled
    }
  )

  const mfaEnabled = computed({
    get: () => mfaOn.value,
    set: (enabled: boolean) => {
      if (enabled) setMfa(true)
      else confirmingMfaOff.value = true
    }
  })

  function setMfa(enabled: boolean) {
    mfaOn.value = enabled
    confirmingMfaOff.value = false
    emit('mfa-change', enabled)
  }

  function changePassword(event: MouseEvent) {
    submitted.value = true
    if (currentError.value || newError.value || confirmError.value) return
    emit('change-password', event, {
      currentPassword: form.value.currentPassword,
      newPassword: form.value.newPassword
    })
    form.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
    submitted.value = false
  }
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      :label="copy.password"
      :hint="policy.ssoManaged ? copy.passwordHintSso : copy.passwordHint"
      anchor="password"
    >
      <div class="flex flex-col gap-(--layout-group-gap)">
        <Alert
          v-if="policy.ssoManaged"
          severity="info"
          :title="copy.managedBy(policy.ssoProvider)"
          :label="copy.managedByDescription"
        />
        <Card
          v-if="!policy.ssoManaged"
          :padded="false"
        >
          <Item.List>
            <SettingsRow :title="copy.currentPassword">
              <div class="flex w-full flex-col gap-(--spacing-2xs)">
                <PasswordInput
                  v-model="form.currentPassword"
                  autocomplete="current-password"
                  :disabled="policy.ssoManaged"
                  :invalid="Boolean(currentError)"
                  :aria-describedby="currentError ? currentErrorId : undefined"
                  :aria-label="copy.currentPassword"
                />
                <FieldError
                  v-if="currentError"
                  :id="currentErrorId"
                  >{{ currentError }}</FieldError
                >
              </div>
            </SettingsRow>
            <SettingsRow
              :title="copy.newPassword"
              :description="copy.newPasswordDescription"
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <PasswordInput
                  v-model="form.newPassword"
                  autocomplete="new-password"
                  :disabled="policy.ssoManaged"
                  :invalid="Boolean(newError)"
                  :aria-describedby="newError ? newErrorId : undefined"
                  :aria-label="copy.newPassword"
                />
                <PasswordRequirements
                  v-if="!policy.ssoManaged"
                  :value="form.newPassword"
                />
                <FieldError
                  v-if="newError"
                  :id="newErrorId"
                  >{{ newError }}</FieldError
                >
              </div>
            </SettingsRow>
            <SettingsRow :title="copy.confirmPassword">
              <div class="flex w-full flex-col gap-(--spacing-2xs)">
                <PasswordInput
                  v-model="form.confirmPassword"
                  autocomplete="new-password"
                  :disabled="policy.ssoManaged"
                  :invalid="Boolean(confirmError)"
                  :aria-describedby="confirmError ? confirmErrorId : undefined"
                  :aria-label="copy.confirmPassword"
                />
                <FieldError
                  v-if="confirmError"
                  :id="confirmErrorId"
                  >{{ confirmError }}</FieldError
                >
              </div>
            </SettingsRow>
          </Item.List>
        </Card>
        <div
          v-if="!policy.ssoManaged"
          class="flex justify-end"
        >
          <Button
            type="button"
            :label="copy.changePassword"
            variant="secondary"
            size="medium"
            @click="changePassword"
          />
        </div>
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.access"
      :hint="copy.accessHint"
      anchor="access"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.mfa"
            :description="policy.mfaEnforced ? copy.mfaEnforcedDescription : copy.mfaDescription"
            variant="compact"
          >
            <template #title>
              <span class="flex flex-wrap items-center gap-(--spacing-xs)">
                <span>{{ copy.mfa }}</span>
                <Tag
                  v-if="policy.mfaEnforced"
                  :label="copy.mfaRequired"
                  severity="warning"
                />
              </span>
            </template>
            <Switch
              v-model="mfaEnabled"
              :disabled="policy.mfaEnforced"
              :aria-label="copy.mfa"
            />
            <ConfirmDialog
              v-model:open="confirmingMfaOff"
              :title="copy.mfaOffTitle"
              :description="copy.mfaOffDescription"
              :confirm-label="copy.mfaOffConfirm"
              @confirm="setMfa(false)"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.personalTokens"
            variant="compact"
          >
            <template #description>
              {{ copy.tokensActive(policy.activeTokensCount) }}
              <Timestamp :value="policy.lastTokenUsedAt" />
              {{ copy.tokensFrom(policy.lastTokenClient) }}
            </template>
            <Button
              type="button"
              :label="copy.manageTokens"
              variant="outline"
              size="small"
              @click="emit('manage-tokens', $event)"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>
  </div>
</template>
```

## `parts/profile-notifications-tab.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from '../user-profile-copy'
  import {
    alertChannelOptions,
    cadenceOptions,
    deployAlertOptions,
    digestChannelOptions,
    digests,
    pickOption,
    type UserProfileNotificationSettings
  } from '../user-profile-model'
  import ProfileSelect from './profile-select.vue'

  export interface ProfileNotificationsTabProps {
    /** Verified addresses the user can route notifications to. */
    emails: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileNotificationsTabProps>(), {
    labels: () => ({})
  })

  const form = defineModel<UserProfileNotificationSettings>('form', { required: true })

  const emit = defineEmits<{
    'view-watched': [event: MouseEvent]
  }>()

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))
  const cadenceChoices = computed(() => cadenceOptions(copy.value))
  const digestChannelChoices = computed(() => digestChannelOptions(copy.value))
  const alertChoices = computed(() => alertChannelOptions(copy.value))
  const deployChoices = computed(() => deployAlertOptions(copy.value))
  const digestRows = computed(() => digests(copy.value))

  const emailOptions = computed(() => props.emails.map((email) => ({ label: email, value: email })))
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      :label="copy.delivery"
      :hint="copy.deliveryHint"
      anchor="delivery"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.notificationEmail"
            :description="copy.notificationEmailDescription"
          >
            <ProfileSelect
              v-model="form.defaultEmail"
              :options="emailOptions"
              :aria-label="copy.notificationEmail"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.digests"
      :hint="copy.digestsHint"
      anchor="digests"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            v-for="digest in digestRows"
            :key="digest.key"
            :title="digest.title"
            :description="digest.description"
          >
            <div class="grid w-full grid-cols-2 gap-(--spacing-xs)">
              <ProfileSelect
                :model-value="form[digest.cadence]"
                @update:model-value="
                  form[digest.cadence] = pickOption(cadenceChoices, $event, 'off')
                "
                :options="cadenceChoices"
                :aria-label="copy.digestFrequency(digest.title)"
              />
              <ProfileSelect
                :model-value="form[digest.channel]"
                @update:model-value="
                  form[digest.channel] = pickOption(digestChannelChoices, $event, 'email')
                "
                :options="digestChannelChoices"
                :aria-label="copy.digestChannel(digest.title)"
              />
            </div>
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.alerts"
      :hint="copy.alertsHint"
      anchor="alerts"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow :title="copy.watchedResources">
            <template #description>
              {{ copy.watchedResourcesDescription }}
              <Link
                href="#watched-resources"
                inline
                @click.prevent="emit('view-watched', $event)"
                >{{ copy.watchedResourcesLink(form.watchedResourcesCount) }}</Link
              >
            </template>
            <ProfileSelect
              :model-value="form.watchedResourcesChannel"
              @update:model-value="
                form.watchedResourcesChannel = pickOption(alertChoices, $event, 'off')
              "
              :options="alertChoices"
              :aria-label="copy.watchedResourcesChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.mentions"
            :description="copy.mentionsDescription"
          >
            <ProfileSelect
              :model-value="form.mentionsChannel"
              @update:model-value="form.mentionsChannel = pickOption(alertChoices, $event, 'off')"
              :options="alertChoices"
              :aria-label="copy.mentionsChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.deployAlerts"
            :description="copy.deployAlertsDescription"
          >
            <ProfileSelect
              :model-value="form.deployAlertsChannel"
              @update:model-value="
                form.deployAlertsChannel = pickOption(deployChoices, $event, 'off')
              "
              :options="deployChoices"
              :aria-label="copy.deployAlertsChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.agentSessions"
            :description="copy.agentSessionsDescription"
          >
            <ProfileSelect
              :model-value="form.copilotSessionsChannel"
              @update:model-value="
                form.copilotSessionsChannel = pickOption(alertChoices, $event, 'off')
              "
              :options="alertChoices"
              :aria-label="copy.agentSessionsChannel"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.tokenAlerts"
            :description="copy.tokenAlertsDescription"
            variant="compact"
          >
            <Switch
              v-model="form.tokenAlerts"
              :aria-label="copy.tokenAlerts"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.releaseNotes"
            :description="copy.releaseNotesDescription"
            variant="compact"
          >
            <Switch
              v-model="form.releaseNotes"
              :aria-label="copy.releaseNotes"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>
  </div>
</template>
```

## `parts/profile-preferences-tab.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import ThemeSwitcher from '@aziontech/ui/theme-switcher'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from '../user-profile-copy'
  import type { UserProfilePreferences } from '../user-profile-model'

  export interface ProfilePreferencesTabProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfilePreferencesTabProps>(), { labels: () => ({}) })

  const form = defineModel<UserProfilePreferences>('form', { required: true })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.appearance"
    :hint="copy.appearanceHint"
    anchor="appearance"
  >
    <Card :padded="false">
      <Item.List>
        <SettingsRow
          :title="copy.theme"
          :description="copy.themeDescription"
          variant="compact"
        >
          <ThemeSwitcher
            v-model="form.theme"
            :aria-label="copy.theme"
          />
        </SettingsRow>
        <SettingsRow
          :title="copy.keyboardShortcuts"
          :description="copy.keyboardShortcutsDescription"
          variant="compact"
        >
          <Switch
            v-model="form.keyboardShortcuts"
            :aria-label="copy.keyboardShortcuts"
          />
        </SettingsRow>
      </Item.List>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/profile-select.vue`

```ts
<script setup lang="ts">
  import Select from '@aziontech/ui/select'

  import type { UserProfileOption } from '../user-profile-model'

  export interface ProfileSelectProps {
    /** Choices of the select. */
    options: UserProfileOption[]
    /** Accessible name of the trigger. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<ProfileSelectProps>(), { ariaLabel: '' })

  const model = defineModel<string>({ required: true })

  const labelOf = (value: string) =>
    props.options.find((option) => option.value === value)?.label ?? value
</script>

<template>
  <Select
    :options="options"
    v-model="model"
    size="large"
    class="w-full"
    :display-value="labelOf"
  >
    <Select.Trigger :aria-label="ariaLabel || undefined" />
    <Select.Content />
  </Select>
</template>
```
