# SettingsForm API (`settings/settings-form`)

> The sections of [SettingsForm](../settings-form.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page heading — `PageHeader` (required)

A `PageHeader` at `size="small"` opens the form column (`layout-column-form`) with the page name and one sentence of purpose. Its `title-id` names the `form` through `aria-labelledby`. No actions in the heading: saving lives at the bottom.

### B. Setting sections — `Subheader`, `Card`, `Item` (required)

Each topic is a section with a `Subheader` at `size="small"` (so every topic is an `h2` under the page `h1`) over a flush `Card :padded="false"` whose content is an `Item.List`. Sections stack at the section step; the heading and its card sit at the group gap. In SaveAll the sections share one `fieldset` with a visually hidden `legend`; in SavePerGroup and SavePerCard each card holds its own `fieldset`.

### C. Setting rows — `SettingsRow`, `Field`, `Input`, `Select`, `LanguageSelect`, `Switch` (required)

One `SettingsRow` per setting, with a `title` and a one-sentence `description`. Text and choices take a large full-width `Input` or `Select`; a yes-or-no setting is a `Switch` in a `variant="compact"` row. Each control has an `aria-label` matching the row title. Required controls take `required` from the start; a validated control sits in a `Field` inside the row (the row title stays the label, so no `Field.Label`), and a failed Save sets the `Field`'s `invalid` and shows a `Field.Error` that says what to fix; the `Field` ties the message to the control. SavePerCard uses stacked `Field`s (a `Field.Label` over its control) under an info `Alert` instead of rows.

### D. Save — `SaveBar`, `Button` (required)

SaveAll ends with one floating `SaveBar` (its default variant) holding an outlined Discard and the primary Save, both medium. The bar is mounted only once the form differs from what was saved (or while a save runs), and slides up when it appears (`translate-y-2` and opacity, `motion-reduce:transition-none`), as `azion-ui-create-surface` asks of a settings page: a clean page shows no bar and reserves no height. While saving, the `fieldset` and Discard are disabled and Save takes `:loading`. Save is disabled while nothing differs from what was saved, which only happens in the instant the bar leaves (`useUnsavedChanges` tracks the baseline and `commit()` moves it on a successful save). Discard puts back the last saved values and clears the errors, a failed save's message included, so the next edit starts clean. A successful save shows a `Profile saved.` success toast; a rejected one says `The profile wasn't saved.` with the reason in the `SaveBar`'s leading slot (a danger icon and an `alert`), beside the Save that retries, and leaves the form dirty; no toast, which would land on the bar it points to. In SavePerGroup and SavePerCard there is no `SaveBar`: each group or card is its own `form` with its own baseline (`useUnsavedChanges`, through the block's `useCardSave`), and its `Card` footer carries a secondary submit Save for that card only, disabled until that card differs from what was saved. Save emits `submit` with the card's values; the card's `loading` locks its fieldset and spins its Save, and when `loading` falls with no `error` the card's values become its baseline and a toast naming the card confirms; with an `error` an error toast with Try again says the card wasn't saved and the edits stay. A dirty card asks the browser to confirm a reload or a tab close. SavePerCard puts an optional docs `Link` on the footer's start.

### E. Profile sections — `SettingsRow`, `Card`, `Item`, `Input`, `Select`, `Switch`, `Button` (Profile only)

The Profile variant adds `SettingsGroup`, `Textarea`, `Tag`, `ConfirmDialog`, `Skeleton` and `Alert` to these parts.

The Profile variant stacks one `SettingsGroup` per group (General, Company information, Address information, Login settings, Source control, Appearance, Danger zone), each with a `hint` and an `anchor` over a flush `Card` whose `Item.List` holds the rows. Client ID is plain text in the code face with a ghost `CopyButton` beside it and no field border (read-only, so it never looks like the editable fields around it; support asks for it); the source-control actions that open the provider carry the external-link glyph and say (opens in a new tab); Billing emails is a three-row `Textarea` that starts empty (an editable contact field never carries sample data) and is required; address rows use `postal-code`, `address-line1` and `address-line2` autocomplete. Country lists every ISO 3166-1 country, named in the page locale through `Intl.DisplayNames` (`countries.ts`), with lower-case alpha-2 codes as values; pass `countries` to narrow or rename them. State or region and City are text fields (`address-level1`, `address-level2`), because no list covers every country; choosing another country clears both. Appearance holds only the theme. Requiring MFA is not a switch here: `account/account-mfa-settings` owns it, and the Multi-factor authentication row links there with `Manage MFA`. Source-control providers are `Item`s with `Item.Media`, a success `Tag` (`Active`) when connected, and `Manage` or `Connect` opening the provider in a new tab. The unsaved-changes `SaveBar` rises with a motion-reduced transition once the form differs from the saved copy. The danger Delete account opens a `variant="danger"` `ConfirmDialog` with a warning `Alert` and the typed confirmation from `confirmation-phrase` (`Type <account name> to confirm.`); its confirm stays disabled until the typed name matches exactly. ProfileLoading draws the sections it stands in for (`parts/profile-loading.vue`, `aria-busy`): a heading bar over a flush `Card` whose `SettingsRow`s hold a title and description skeleton at the start and a field-sized skeleton at the end, so the rows line up when the content arrives; ProfileError puts a danger `Alert` with Try again there; the heading stays in both.

### F. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`. The keycap sits in a `pointer-coarse:hidden` wrapper: a touch phone has no key to press, so the full-width button shows only its label there.

## Data

The SaveAll form takes the saved profile and the save request's state through props and emits the values; it fetches nothing and fakes no save. `SettingsFormProfile` and `SettingsFormProps` are exported from `settings-form.vue`, and `sample.ts` holds the values the preview and the variants pass, and the page never imports it: with no `profile` the form opens blank, and the Profile page hides Client ID and disables Delete account until an account is there. The form keeps its own draft; `profile` is the baseline that Discard returns to, and a new `profile` resets the form to it. The SavePerGroup, SavePerCard and Profile variants work the same way: they fetch nothing and fake no save. SavePerGroup takes `general` and `notifications`, SavePerCard takes `previewToolbar` and `deploymentProtection`, each an object of that card's `values`, `defaultDraft`, `loading` and `error`, and both emit `submit(event, { group | card, values })`. Profile takes `profile`, `loading` and `error` for the first load (Try again emits `retry`), `saving` and `saveError` for the save (Save emits `submit(event, values)`), and `deleting` for Delete account (the confirmed dialog emits `delete` and closes when `deleting` ends). Its optional `countries` (`CountryOption[]`) replaces the Country choices, and its optional `sourceControls` (`ProfileSourceControl[]` from `lib/profile-account.ts`) lists the providers with their connections; left out, GitHub, GitLab and Bitbucket show as not connected. The SaveAll Timezone choices are named zones (Pacific Time, Eastern Time, Central European Time and so on) without fixed UTC offsets, which would be wrong for half the year. Profile guards leaving with `useLeaveGuard`: an app that calls `installLeaveGuard(router)` once gets the unsaved-changes dialog on every navigation, and Profile also exposes `confirmLeave()`, which, while the form holds edits, opens the unsaved-changes dialog (Keep editing, Discard) and resolves `true` when the page may be left, for a router the app guards by hand.

| Prop | Type | What it does |
| --- | --- | --- |
| `profile` | `SettingsFormProfile` | The saved values the form opens on and compares against; the save bar mounts only once the draft differs. Left out, the form opens blank. |
| `defaultDraft` | `Partial<SettingsFormProfile>` | Unsaved edits the form opens with on top of `profile`, so it starts dirty (a draft restored from storage). |
| `loading` | `boolean` | The save is in flight: the fieldset and Discard disable and Save spins. When it turns off with no `error`, the draft becomes the saved baseline and the `Profile saved.` toast shows. |
| `error` | `string` | Why the save failed, shown after `The profile wasn't saved.` in the save bar beside Save, which retries; the draft stays dirty. |
| `labels` | `SettingsFormLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save (also the retry after a failed save) with a valid draft; `values` is the whole profile. |
| `discard` | `(event)` | Discard; the draft is already back to `profile`. |

To go live, render the form from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useProfile } from '@/api'
  import SettingsForm, { type SettingsFormProfile } from './settings-form.vue'

  const { data: profile, update } = useProfile()
  const saving = ref(false)
  const saveError = ref('')

  const save = async (_event: Event, values: SettingsFormProfile) => {
    saving.value = true
    saveError.value = ''
    try {
      await update(values)
    } catch {
      saveError.value = "The request didn't reach the server. Your changes are kept."
    } finally {
      saving.value = false
    }
  }
</script>

<template>
  <SettingsForm
    v-if="profile"
    :profile="profile"
    :loading="saving"
    :error="saveError"
    @submit="save"
  />
</template>
```

Then delete `sample.ts`; the page never imports it.
