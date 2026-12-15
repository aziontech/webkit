# SettingsGeneral (`settings/settings-general`)

> The general settings page of an organization, saved as one unit: a small page heading, then three `SettingsGroup`s of flush `Card`s of rows. Organization holds the required Organization name, the read-only Organization ID as a `CopyText`, an optional Website in an `InputGroup` with an `https://` addon, and the Accent color as a `ColorSwatchPicker` whose title carries an Upgrade to Pro `Tag`. Appearance holds the Theme as a `ThemePicker` (Light, Dark and System cards that preview the console in each theme) and Keyboard shortcuts as a `Switch`; both apply on change through `v-model:theme` and `v-model:keyboard-shortcuts` and are not part of Save. Language and region holds Language (`LanguageSelect`), Time zone, Date format and Week starts on (`Select`). The floating `SaveBar` with Discard and Save rises once a saved field changes, and leaving with edits asks first (`useLeaveGuard`); Save checks the name and the website, a successful save confirms with a `Settings saved.` toast, and a rejected one says the settings weren't saved in the bar beside Save, which retries. The page fetches nothing: `loading` and `error` drive the first load (Retry emits `retry`), `saving` and `saveError` the save (Save emits `submit`). A page body for ConsoleLayout. Built from `PageHeader`, `SettingsGroup`, `SettingsRow`, `Card`, `Item`, `Input`, `InputGroup`, `FieldError`, `CopyText`, `Tag`, `ColorSwatchPicker`, `ThemePicker`, `Switch`, `LanguageSelect`, `Select`, `SaveBar`, `Kbd`, `ConfirmDialog`, `Alert`, `Skeleton` and `Button`.

- Surface: app
- Source: `blocks/settings/settings-general/settings-general.vue` in `@aziontech/ui`
- MCP: `get_block("settings/settings-general")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ColorSwatchPicker](../../components/color-swatch-picker.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), `FieldError`, [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [LanguageSelect](../../components/language-select.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [ThemePicker](../../components/theme-picker.md), [Toast](../../components/toast.md), `use-leave-guard`, `use-shortcuts`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-states`

## Asked as

organization general settings; general settings page; workspace settings; organization name and id; accent color setting; appearance settings; theme setting with previews; language and region settings; time zone and date format; configurações gerais; configurações da organização; aparência e tema; idioma e região; configuración general; configuración de la organización

The general settings page of an organization: what it is called, how the console looks for the person reading it, and how times and dates read. The reader opens it to rename the organization, copy its ID, or set its language and region, changes one or two values and saves them as one unit. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header, the breadcrumbs, the ⌘K palette and the `<main>`.

## When to use

- Use settings-general for the first page of an organization's settings: its name, ID, website and accent colour, the theme, and the language and region.
- An onboarding step that asks for the same values can reuse its parts; the accent row is a `ColorSwatchPicker` and the theme row a `ThemePicker`.

## When not to use

- The signed-in person's own profile (name, email, password, sign-in): use `settings/settings-form` (Profile) or `account/account-user-profile`.
- Topics the reader commits one at a time: use `settings/settings-form` (SavePerGroup or SavePerCard).
- The settings of one resource, with anchored sections: use `edit/edit-resource`.
- Switching the theme from the account menu: the shell keeps `ThemeSwitcher`, the compact control.

## Building blocks

### A. Page heading — `PageHeader` (required)

A `PageHeader` at `size="small"` opens the form column (`layout-column-form`) with "General" and one sentence of purpose. Its `title-id` names the `form` through `aria-labelledby`.

### B. Groups — `SettingsGroup`, `Card`, `Item`, `SettingsRow` (required)

Three `SettingsGroup`s, each with a `hint` and an `anchor` over a flush `Card :padded="false"` whose `Item.List` holds one `SettingsRow` per setting: Organization, Appearance, and Language and region. They share one `fieldset` with a visually hidden `legend`.

### C. Organization — `Input`, `FieldError`, `CopyText`, `InputGroup`, `ColorSwatchPicker`, `Tag` (required)

Organization name is a large required `Input`; its row carries `required`, so the title ends in `*` (REQ-1), with no Required tag. Organization ID is a `CopyText`: the value in the code face with its copy button, read only, so it never looks like a field. Website is an `InputGroup` with an `https://` addon and `dir="ltr"`, optional and empty until set. Accent color is a `ColorSwatchPicker` of six swatches ordered by hue, named by `aria-label`; it depends on sales, so its title carries an accent `small` `Tag` labelled Upgrade to Pro (UPGRADE-1).

### D. Appearance — `ThemePicker`, `Switch` (required)

Theme is a `ThemePicker` in a `variant="stacked"` row: three cards, Light, Dark and System, each drawing the console in that theme. Keyboard shortcuts is a `Switch` in a `variant="compact"` row. Both are models (`v-model:theme`, `v-model:keyboard-shortcuts`) the app applies the moment they change; they stay out of Save and the dirty check, and the group hint says so.

### E. Language and region — `LanguageSelect`, `Select` (required)

Language is a large `LanguageSelect`; Time zone, Date format and Week starts on are large `Select`s. Time zones are named zones with IANA ids as values, without fixed UTC offsets; each date format shows a sample date in its label.

### F. Save — `SaveBar`, `Button`, `Kbd` (required)

One floating `SaveBar` (its default variant) with an outlined Discard and the primary Save rises once the form differs from what was saved, while a save runs, or after one fails. Save checks the name (required) and the website (a domain, when filled), moves focus to the first field in error, and emits `submit`. A rejected save says "The settings weren't saved." with the reason in the bar's leading slot, beside the Save that retries. The keycap inside Save shows ⌘ S while shortcuts are on.

### G. First load — `Skeleton`, `Alert` (Loading and Error)

Loading puts three `Card`s of `Skeleton` rows in place of the groups (`aria-busy`); Error puts a danger `Alert` with Retry there. The heading stays in both.

### H. Unsaved changes — `ConfirmDialog` (required)

Leaving with edits opens the unsaved-changes `ConfirmDialog` from `useLeaveGuard`: Keep editing stays on the page, Discard drops the draft and lets the navigation go.

## Data

The page takes the saved settings and the requests' state through props and emits the values; it fetches nothing and fakes no save. `GeneralSettings`, `GeneralSettingsErrors`, `SettingsGeneralProps` and `SettingsGeneralLabels` are exported from `settings-general.vue`, and `sample.ts` holds the settings the page opens on when `settings` is left out. Every visible string, the choice labels included (accent colours, time zones, date formats, week starts), lives in `general-copy.ts`; `labels` replaces it key by key and reaches every group. The choice values stay in the parts. Leaving with edits asks first: the page guards itself with `useLeaveGuard`, so an app that calls `installLeaveGuard(router)` once gets the unsaved-changes dialog (Keep editing, Discard) on every navigation, and the page also exposes `confirmLeave()` for a router the app guards by hand.

| Prop                | Type                            | What it does                                                                                                                  |
| ------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `settings`          | `GeneralSettings`               | The saved values the form opens on and compares against; a new value resets the form to it.                                   |
| `defaultDraft`      | `Partial<GeneralSettings>`      | Unsaved edits the form opens with on top of `settings`, so it starts dirty.                                                   |
| `loading`           | `boolean`                       | The first load is in flight: Skeleton rows replace the groups.                                                                |
| `error`             | `string`                        | Why the first load failed, in a danger Alert with Retry.                                                                      |
| `saving`            | `boolean`                       | The save is in flight: the fieldset and Discard disable and Save spins. When it ends with no `saveError`, the toast confirms. |
| `saveError`         | `string`                        | Why the save failed, in the save bar beside Save; the draft stays dirty.                                                      |
| `theme`             | `'light' \| 'dark' \| 'system'` | `v-model:theme`, the theme of this browser; default `system`.                                                                 |
| `keyboardShortcuts` | `boolean`                       | `v-model:keyboard-shortcuts`, shortcuts on or off for this browser; default on.                                               |
| `labels`            | `SettingsGeneralLabels`         | Copy that replaces the English defaults of `general-copy.ts`, key by key.                                                     |

| Event     | Payload           | When                                                          |
| --------- | ----------------- | ------------------------------------------------------------- |
| `submit`  | `(event, values)` | Save (also the retry after a failed save) with a valid draft. |
| `retry`   | `(event)`         | Retry after a failed first load.                              |
| `discard` | `(event)`         | Discard; the draft is already back to `settings`.             |

To go live, render the page from a route that owns the requests, bind `theme` and `keyboard-shortcuts` to the app's own preferences, and delete `sample.ts` and its import.

## Do

- Keep preferences that apply immediately (Theme, Keyboard shortcuts) out of Save, and say so in the group hint.
- Mark a required row with `required` on its `SettingsRow`, which puts `*` after its title.
- Validate on Save only, show the error at its field and move focus to the first field in error.
- Pass accent colours that read on both themes, and name every swatch.

## Don't

- Don't render a `Sidebar`, `AppHeader`, `Command` palette or `<main>` in the page; `ConsoleLayout` owns them.
- Don't use `ThemeSwitcher` on this page; it is the compact control of the account menu.
- Don't show the Organization ID in an editable field.
- Don't write your own "Required" word or tag after a title; `required` on the row draws it.

## Copy

- **Page title:** "General"; description: one sentence with a period.
- **Group headings:** "Organization", "Appearance", "Language and region".
- **Row titles:** one to three words in sentence case ("Organization name", "Week starts on"); descriptions one sentence with a period; an optional field says "Optional." in its description.
- **Save:** exactly "Save" and "Discard"; the toast reads "Settings saved."; the failure reads "The settings weren't saved." with the reason.
- **Errors:** what is wrong plus what to do: "This field is required.", "Enter a domain, such as example.com."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The `form` is named by the page title and uses `novalidate`; the groups share one `fieldset` with a hidden `legend`.
- Every control has an `aria-label` matching its row title; errors link through `aria-describedby` only while they show.
- Theme and Accent color are radio groups: one tab stop each, arrow keys move the choice, and each option has a name.
- The save failure is a `role="alert"` paragraph in the save bar.

## States

- Saved: the saved settings and no save bar; an edit raises the bar with Discard and Save, and while `saving` the fieldset and Discard disable and Save spins.
- Loading: `loading`; Skeleton cards in place of the groups.
- Error: `error`; a danger Alert with Retry in place of the groups.
- SaveError: `saveError` with an edited time zone (`defaultDraft`); the reason beside Save, which retries.

## Related

- `settings/settings-form`: the account profile and the other save strategies.
- `account/account-user-profile`: the person's own profile and preferences.

## Variants

- `Saved` — primary (the files below)
- `Loading` — The first load: three cards of Skeleton rows in place of the groups, the heading kept.
- `Error` — The settings did not load: a danger Alert with Retry replaces the groups; Retry emits `retry`.
- `SaveError` — The server rejects the save: the save bar says the settings weren't saved with the reason beside Save, which retries; the edited time zone stays in place.

Each variant is the same screen in another state: `get_block("settings/settings-general", { variant })`, or the file under `blocks/settings/settings-general/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add settings/settings-general`.

- `blocks/settings/settings-general/settings-general.vue` (`Saved`)
- `blocks/settings/settings-general/sample.ts`
- `blocks/settings/settings-general/general-copy.ts`
- `blocks/settings/settings-general/parts/organization-group.vue`
- `blocks/settings/settings-general/parts/appearance-group.vue`
- `blocks/settings/settings-general/parts/region-group.vue`
