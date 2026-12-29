# SettingsForm (`settings/settings-form`)

> A settings page for an account or a project, in three save strategies: one save for the whole form, one per group, or one per card; Profile is the full account page. Use it for settings read as rows of a label and a control. For the settings of one resource use `edit/edit-resource`.

- Surface: app
- Source: `blocks/settings/settings-form/settings-form.vue` in `@aziontech/ui`
- MCP: `get_block("settings/settings-form")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyButton](../../components/copy-button.md), [Field](../../components/field.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [LanguageSelect](../../components/language-select.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Subheader](../../components/subheader.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [ThemePicker](../../components/theme-picker.md), [Toast](../../components/toast.md), `use-color-mode`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `use-unsaved-changes`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-ux-heuristics`

## Asked as

account settings form; organization or account settings; save all; single save for the page; sticky footer save; save as one unit; cancel and save footer; salvar tudo; rodapé fixo com salvar; formulário de conta; save per group; save per section; preferences page; grouped settings save; section save button; independent groups; salvar por grupo; preferências; salvar por seção; save per card; card with its own save; project settings; configuration cards; independent saves; long settings page; settings page; settings page with a form; página de configurações; salvar por card; configurações do projeto; salvar cada seção; account settings; account profile; profile page; user profile; my profile; my account; organization settings; company information; login settings; danger zone; configurações da conta; perfil; página de perfil; minha conta; configuración de la cuenta

The place the user goes to change how an account or a project behaves. They scan a few topics, change one or two values, and commit them knowing exactly what the save covers. The block is one layout with three save strategies: one save for a form that is one logical unit, one save per group, or one save per card on a long configuration page. The Profile variant is the full account profile page, the layout every account settings page (billing details, credentials, users, teams) follows. The save model follows how the page is partitioned, not the container. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header, the breadcrumbs, the ⌘K palette and the `<main>`.

## When to use

- Use settings-form for account or organization settings (profile, preferences, notifications), choosing SaveAll, SavePerGroup or SavePerCard.
- Account-level settings read as rows of a label, a description and a control (Profile, Preferences, Notifications): SaveAll.
- Topics on one page that the user commits independently, such as General and Notifications: SavePerGroup.
- A long configuration page where each topic needs an explanation and its own commit, such as Preview Toolbar and Deployment Protection: SavePerCard.
- The signed-in account's full profile page, with its sections, MFA link, source control and Delete account: Profile.

## When not to use

- The settings tab or settings page of one resource, with anchored sections and an unsaved-changes bar: use `edit/edit-resource`.
- Changing the plan: use `account/account-change-plan-drawer`.
- Creating a resource: use `create/create-page` or `create/create-drawer`.
- Walking every submit outcome (invalid fields, server rejection): use `state/state-form-validation`.
- Deleting the account or a resource from a settings page: open `edit/edit-delete-dialog` (its SettingsRow variant) from an outlined row.

## Building blocks

- A. Page heading — `PageHeader` (required)
- B. Setting sections — `Subheader`, `Card`, `Item` (required)
- C. Setting rows — `SettingsRow`, `Field`, `Input`, `Select`, `LanguageSelect`, `Switch` (required)
- D. Save — `SaveBar`, `Button` (required)
- E. Profile sections — `SettingsRow`, `Card`, `Item`, `Input`, `Select`, `Switch`, `Button` (Profile only)
- F. Shortcut keycap — `Kbd` (optional)

What each part takes: [settings-form/api.md](settings-form/api.md#building-blocks).

## Data

The SaveAll form takes the saved profile and the save request's state through props and emits the values; it fetches nothing and fakes no save. `SettingsFormProfile` and `SettingsFormProps` are exported from `settings-form.vue`, and `sample.ts` holds the values the preview and the variants pass, and the page never imports it: with no `profile` the form opens blank, and the Profile page hides Client ID and disables Delete account until an account is there. The form keeps its own draft; `profile` is the baseline that Discard returns to, and a new `profile` resets the form to it. The SavePerGroup, SavePerCard and Profile variants work the same way: they fetch nothing and fake no save. SavePerGroup takes `general` and `notifications`, SavePerCard takes `previewToolbar` and `deploymentProtection`, each an object of that card's `values`, `defaultDraft`, `loading` and `error`, and both emit `submit(event, { group | card, values })`. Profile takes `profile`, `loading` and `error` for the first load (Try again emits `retry`), `saving` and `saveError` for the save (Save emits `submit(event, values)`), and `deleting` and `deleteError` for Delete account (the confirmed dialog emits `delete`, stays open while `deleting` is set, shows `deleteError` in place of the warning, and closes when `deleting` ends with no error). Its optional `countries` (`CountryOption[]`) replaces the Country choices, and its optional `sourceControls` (`ProfileSourceControl[]` from `lib/profile-account.ts`) lists the providers with their connections; left out, GitHub, GitLab and Bitbucket show as not connected. The SaveAll Timezone choices are named zones (Pacific Time, Eastern Time, Central European Time and so on) without fixed UTC offsets, which would be wrong for half the year. Profile guards leaving with `useLeaveGuard`: an app that calls `installLeaveGuard(router)` once gets the unsaved-changes dialog on every navigation, and Profile also exposes `confirmLeave()`, which, while the form holds edits, opens the unsaved-changes dialog (Keep editing, Discard) and resolves `true` when the page may be left, for a router the app guards by hand.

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

## Do

- Pick the save strategy from how the page is partitioned: one logical unit gets one save.
- Disable only the fieldset being saved; the other groups or cards stay editable.
- Drive Save's `:loading` and the fieldset's `disabled` from one `submitting` flag.
- Validate on submit only, show the error at the field it belongs to, and move focus to the first field in error.
- Keep every control in a row at the same size, and every row title in sentence case.
- Explain a card's effect in an info `Alert` at the top of the card, before its fields.
- In Profile, keep preferences that apply immediately (Appearance) and external connections (Source control) out of Save, and say so in their section hints; put destructive actions in the last section, behind a type-to-confirm `ConfirmDialog`.

## Don't

- Don't render a `Sidebar`, `AppHeader`, `Command` palette or `<main>` in the page; `ConsoleLayout` owns them.
- Don't mix a page-level `SaveBar` with per-card Save buttons on the same page.
- Don't put Save in the page heading or float it beside a single field.
- Don't flag empty required fields before the user presses Save.
- Don't add an error summary block or an `Alert` for field validation; the field's own state is the feedback.
- Don't put a consequence or a constraint in the row title; it goes in the description or the `Alert`.
- Don't toast a field-level server rejection; it goes to an `Alert` in the owning section with the row's control invalid.

## Copy

- **Translate or reword through `labels`:** every string lives in `form-copy.ts`; pass `labels` with any key (`{ fullName: 'Nome completo' }`) to replace it.
- **Page title:** the page's name, e.g. "Profile"; description: one sentence with a period, e.g. "Define and manage personal account preferences."
- **Breadcrumb** (the route meta `ConsoleLayout` reads): the parent, then the page title exactly, e.g. "Account settings" › "Profile".
- **Choices:** sentence case and no parentheses, e.g. "Team default", "Standard protection".
- **Section heading:** a short topic noun, e.g. "General", "Notifications".
- **Row title:** names the setting in one to three words, e.g. "Timezone"; description: one sentence with a period, e.g. "Times across the app are shown in this zone."
- **Save:** exactly "Save" for the footer and every group or card; Discard is exactly "Discard", never "Cancel": it restores the saved values and the reader stays on the page.
- **Errors:** what is wrong plus what to do, e.g. "Enter a valid email address."
- **Docs link:** names the topic, e.g. "Learn more about the Preview Toolbar".
- **Profile:** section hints are one sentence on what the group affects ("The company that owns the account, as it appears on every invoice."); optional fields say it in the description ("Optional. Apartment, suite or floor."); the destructive row uses one verb for the title and the button ("Delete personal account" with "Delete account", never "Remove"); the save bar reads "You have unsaved changes."; the load failure reads "The profile could not be loaded. Nothing was changed; try again." with "Try again"; the app confirms the deletion itself once `deleting` ends
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The `form` is named by the `PageHeader` title through `aria-labelledby` and uses `novalidate`; the title is the page's only `h1`.
- Each group is a real `fieldset`; SaveAll gives it a visually hidden `legend` ("Profile settings").
- Every control has an `aria-label` that repeats its row title; errors are linked with `aria-describedby` only while they show.
- Disabling the `fieldset` while saving takes every control out of interaction at once; Save announces its loading state.
- Focus order follows reading order: the rows from top to bottom, then Discard and Save.
- `⌘ S` (`Ctrl S` off Apple) saves while the form has unsaved changes, the same as Save, and stops the browser's own save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap. The Profile variants answer it the same way.
- The save-per-card and save-per-group variants have no `SaveBar` and bind no `⌘ S`: each card or group keeps its own Save button.

## States

- SaveAll: `profile` as an app passes it; Profile with General, Preferences and Notifications in one fieldset; the floating `SaveBar` with Discard and Save mounts on the first edit.
- Saving: `loading` with an edit in `defaultDraft`; the whole fieldset and Discard are disabled and Save shows its loading state.
- SaveError: `error` with an edit in `defaultDraft`; the server rejects the save; the save bar says the profile wasn't saved with the reason beside Save, and the form stays dirty with every entry.
- SavePerGroup: Preferences split into General and Notifications cards, each with its own secondary Save, disabled until that card changes.
- SavingOneGroup: General has an edit in flight (`loading` with a `defaultDraft`), its rows disabled while Notifications stays editable.
- SavePerCard: Project settings with Preview Toolbar and Deployment Protection cards, each with an info `Alert`, its fields and its own Save.
- SavingOneCard: Preview Toolbar has an edit in flight, its selects disabled while Deployment Protection stays editable.
- Profile: the profile filled from the account (Billing emails empty and required), save bar hidden until a saved field changes. `saveError` shows the failure toast with Try again; an empty Account name or a malformed billing address walks the field errors. Delete account opens the type-to-confirm dialog.
- ProfileLoading: the first load; `Skeleton` cards in place of the sections.
- ProfileError: the account did not load; a danger Alert with Try again.

## Related

- `edit/edit-resource`: settings of one resource, with anchored sections.
- `account/account-mfa-settings`: where Profile's Manage MFA row leads.
- `state/state-form-validation`: every outcome of a submit.
- `state/state-async-submit`: a save that runs long and reports back later.
- `edit/edit-delete-dialog`: the delete row a settings page can end with.
- `SettingsRow`: the row this form is made of; see `skills/azion-ui-form` for the ItemGroup settings and Card with independent saves types.

## Variants

- `SaveAll` — primary (the files below)
- `Saving` — Use while the whole form saves: the fields and Discard lock and Save spins.
- `SaveError` — Use when the save was rejected: the save bar gives the reason beside Save, which retries, and every entry stays.
- `SavePerGroup` — Use when one page holds topics the user commits apart: each group has its own Save, off until that group changes.
- `SavingOneGroup` — Use while one group saves: its rows lock and its Save spins, and the other group stays editable.
- `SavePerCard` — Use on a long configuration page where each topic needs an explanation: titled cards, each with its fields and its own Save.
- `SavingOneCard` — Use while one card saves: its fields lock and its Save spins, and the other card stays editable.
- `Profile` — Use for the full profile page of the signed-in account: company, address, sign-in, source control, theme and Delete account.
- `ProfileLoading` — Use on the profile's first load: skeleton cards in place of the sections, the heading kept.
- `ProfileError` — Use when the account did not load: an alert with Try again replaces the profile sections.

Each variant is the same screen in another state: `get_block("settings/settings-form", { variant })`, or the file under `blocks/settings/settings-form/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add settings/settings-form`, or read every file on [settings-form/code.md](settings-form/code.md).

- `blocks/settings/settings-form/settings-form.vue` (`SaveAll`)
- `blocks/settings/settings-form/sample.ts`
- `blocks/settings/settings-form/countries.ts`
- `blocks/settings/settings-form/form-copy.ts`
- `blocks/settings/settings-form/composables/use-form-copy.ts`
- `blocks/settings/settings-form/lib/profile-group.ts`
- `blocks/settings/settings-form/lib/profile-account.ts`
- `blocks/settings/settings-form/lib/source-controls-copy.ts`
