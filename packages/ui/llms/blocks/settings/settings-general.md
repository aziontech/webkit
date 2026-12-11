# SettingsGeneral (`settings/settings-general`)

> The general settings page of an organization, saved as one unit: a small page heading, then three `SettingsGroup`s of flush `Card`s of rows. Organization holds the required Organization name, the read-only Organization ID as a `CopyText`, an optional Website in an `InputGroup` with an `https://` addon, and the Accent color as a `ColorSwatchPicker` whose title carries an Upgrade to Pro `Tag`. Appearance holds the Theme as a `ThemePicker` (Light, Dark and System cards that preview the console in each theme) and Keyboard shortcuts as a `Switch`; both apply on change through `v-model:theme` and `v-model:keyboard-shortcuts` and are not part of Save. Language and region holds Language (`LanguageSelect`), Time zone, Date format and Week starts on (`Select`). The floating `SaveBar` with Discard and Save rises once a saved field changes (`useUnsavedChanges`); Save checks the name and the website, a successful save confirms with a `Settings saved.` toast, and a rejected one says the settings weren't saved in the bar beside Save, which retries. The page fetches nothing: `loading` and `error` drive the first load (Retry emits `retry`), `saving` and `saveError` the save (Save emits `submit`). A page body for ConsoleLayout. Built from `PageHeader`, `SettingsGroup`, `SettingsRow`, `Card`, `Item`, `Input`, `InputGroup`, `FieldError`, `CopyText`, `Tag`, `ColorSwatchPicker`, `ThemePicker`, `Switch`, `LanguageSelect`, `Select`, `SaveBar`, `Kbd`, `Alert`, `Skeleton` and `Button`.

- Surface: app
- Source: `blocks/settings/settings-general/settings-general.vue` in `@aziontech/ui`
- MCP: `get_block("settings/settings-general")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ColorSwatchPicker](../../components/color-swatch-picker.md), [CopyText](../../components/copy-text.md), `FieldError`, [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [LanguageSelect](../../components/language-select.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [ThemePicker](../../components/theme-picker.md), [Toast](../../components/toast.md), `use-shortcuts`, `use-unsaved-changes`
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

Organization name is a large required `Input`; its row carries `required`, so the title shows the neutral Required `Tag` (REQ-2). Organization ID is a `CopyText`: the value in the code face with its copy button, read only, so it never looks like a field. Website is an `InputGroup` with an `https://` addon and `dir="ltr"`, optional and empty until set. Accent color is a `ColorSwatchPicker` of six swatches ordered by hue, named by `aria-label`; it depends on sales, so its title carries an accent `small` `Tag` labelled Upgrade to Pro (UPGRADE-1).

### D. Appearance — `ThemePicker`, `Switch` (required)

Theme is a `ThemePicker` in a `variant="stacked"` row: three cards, Light, Dark and System, each drawing the console in that theme. Keyboard shortcuts is a `Switch` in a `variant="compact"` row. Both are models (`v-model:theme`, `v-model:keyboard-shortcuts`) the app applies the moment they change; they stay out of Save and the dirty check, and the group hint says so.

### E. Language and region — `LanguageSelect`, `Select` (required)

Language is a large `LanguageSelect`; Time zone, Date format and Week starts on are large `Select`s. Time zones are named zones with IANA ids as values, without fixed UTC offsets; each date format shows a sample date in its label.

### F. Save — `SaveBar`, `Button`, `Kbd` (required)

One floating `SaveBar` (its default variant) with an outlined Discard and the primary Save rises once the form differs from what was saved, while a save runs, or after one fails. Save checks the name (required) and the website (a domain, when filled), moves focus to the first field in error, and emits `submit`. A rejected save says "The settings weren't saved." with the reason in the bar's leading slot, beside the Save that retries. The keycap inside Save shows ⌘ S while shortcuts are on.

### G. First load — `Skeleton`, `Alert` (Loading and Error)

Loading puts three `Card`s of `Skeleton` rows in place of the groups (`aria-busy`); Error puts a danger `Alert` with Retry there. The heading stays in both.

## Data

The page takes the saved settings and the requests' state through props and emits the values; it fetches nothing and fakes no save. `GeneralSettings`, `GeneralSettingsErrors` and `SettingsGeneralProps` are exported from `settings-general.vue`, and `sample.ts` holds the settings the page opens on when `settings` is left out. The choice lists (accent colours, time zones, date formats, week starts) stay in the parts.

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

| Event     | Payload           | When                                                          |
| --------- | ----------------- | ------------------------------------------------------------- |
| `submit`  | `(event, values)` | Save (also the retry after a failed save) with a valid draft. |
| `retry`   | `(event)`         | Retry after a failed first load.                              |
| `discard` | `(event)`         | Discard; the draft is already back to `settings`.             |

To go live, render the page from a route that owns the requests, bind `theme` and `keyboard-shortcuts` to the app's own preferences, and delete `sample.ts` and its import.

## Do

- Keep preferences that apply immediately (Theme, Keyboard shortcuts) out of Save, and say so in the group hint.
- Mark a required row with `required` on its `SettingsRow`, which shows the Required tag after its title.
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

- `Saved` — primary (the code below)
- `Loading` — The first load: three cards of Skeleton rows in place of the groups, the heading kept.
- `Error` — The settings did not load: a danger Alert with Retry replaces the groups; Retry emits `retry`.
- `SaveError` — The server rejects the save: the save bar says the settings weren't saved with the reason beside Save, which retries; the edited time zone stays in place.

Each variant is the same screen in another state: `get_block("settings/settings-general", { variant })`, or the file under `blocks/settings/settings-general/variants/`.

## Code (`Saved`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import type { ThemePickerValue } from '@aziontech/ui/theme-picker'
  import { toast } from '@aziontech/ui/toast'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, nextTick, reactive, watch } from 'vue'

  import AppearanceGroup from './parts/appearance-group.vue'
  import OrganizationGroup from './parts/organization-group.vue'
  import RegionGroup from './parts/region-group.vue'
  import { sampleGeneralSettings } from './sample'

  /** The saved general settings of an organization, and the values a save sends. */
  export interface GeneralSettings {
    /** The organization's name, shown in the switcher and on invoices. */
    organizationName: string
    /** The organization's id; read only. */
    organizationId: string
    /** The organization's website, without the protocol; empty when not set. */
    website: string
    /** The accent colour value. */
    accentColor: string
    /** The console language, a BCP 47 tag. */
    language: string
    /** The IANA time zone times are shown in. */
    timezone: string
    /** The date format value: month-day-year, day-month-year or year-month-day. */
    dateFormat: string
    /** The first day of the week: sunday, monday or saturday. */
    weekStart: string
  }

  /** The message under each field that a save checks; empty when the field is fine. */
  export interface GeneralSettingsErrors {
    /** Organization name is empty. */
    organizationName: string
    /** Website is not a domain. */
    website: string
  }

  export interface SettingsGeneralProps {
    /** The saved settings; the form opens on them and Discard returns to them. Left out, the sample renders. */
    settings?: GeneralSettings
    /** Unsaved edits the form opens with on top of the settings, so it starts dirty. */
    defaultDraft?: Partial<GeneralSettings>
    /** The first load is in flight: Skeleton rows stand in for the groups. */
    loading?: boolean
    /** Why the first load failed, shown in a danger Alert with Retry in place of the groups. */
    error?: string
    /** The save is in flight: the fieldset and Discard lock and Save spins. */
    saving?: boolean
    /** Why the save failed, shown in the save bar beside Save, which retries; the edits are kept. */
    saveError?: string
  }

  const props = withDefaults(defineProps<SettingsGeneralProps>(), {
    settings: undefined,
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: GeneralSettings]
    retry: [event: MouseEvent]
    discard: [event: MouseEvent]
  }>()

  /** The theme of this browser; applied on change, outside Save. */
  const theme = defineModel<ThemePickerValue>('theme', { default: 'system' })
  /** Keyboard shortcuts on or off for this browser; applied on change, outside Save. */
  const keyboardShortcuts = defineModel<boolean>('keyboardShortcuts', { default: true })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const saved = computed<GeneralSettings>(() => props.settings ?? sampleGeneralSettings)
  const form = reactive<GeneralSettings>({ ...saved.value })
  const errors = reactive<GeneralSettingsErrors>({ organizationName: '', website: '' })
  const SAVE_TOAST = 'general-settings-save'
  const domainPattern = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i

  const {
    isDirty: dirty,
    commit,
    discard: restore
  } = useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  Object.assign(form, props.defaultDraft)

  watch(
    () => JSON.stringify(saved.value),
    () => {
      Object.assign(form, saved.value)
      commit()
    }
  )

  const validate = () => {
    errors.organizationName = form.organizationName.trim() ? '' : 'This field is required.'
    const website = form.website.trim()
    errors.website =
      !website || domainPattern.test(website) ? '' : 'Enter a domain, such as example.com.'
    return !(errors.organizationName || errors.website)
  }

  const submit = (event: Event) => {
    if (props.saving || !dirty.value) return
    if (!validate()) {
      const first = errors.organizationName ? 'organizationName' : 'website'
      nextTick(() => document.getElementById(`general-${first}`)?.focus())
      return
    }
    toast.dismiss(SAVE_TOAST)
    emit('submit', event, { ...form })
  }

  const failed = computed(() => props.saveError !== '' && !props.saving)

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now || props.saveError) return
      commit()
      toast.success('Settings saved.', { id: SAVE_TOAST })
    }
  )

  const discard = (event: MouseEvent) => {
    restore()
    Object.assign(errors, { organizationName: '', website: '' })
    emit('discard', event)
  }
</script>

<template>
  <form
    class="flex flex-1 flex-col"
    aria-labelledby="general-settings-title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        title="General"
        description="Name the organization, choose how the console looks, and set its language, time zone and date format."
        size="small"
        title-id="general-settings-title"
      />
      <Transition
        mode="out-in"
        enter-active-class="animate-content-enter motion-reduce:animate-none"
      >
        <div
          v-if="loading"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)"
          role="status"
          aria-busy="true"
          aria-label="Loading the general settings"
        >
          <Card
            v-for="group in 3"
            :key="group"
          >
            <template #default>
              <div class="flex flex-col gap-(--spacing-md)">
                <Skeleton
                  v-for="row in 3"
                  :key="row"
                  height="2.5rem"
                />
              </div>
            </template>
          </Card>
        </div>
        <div
          v-else-if="error"
          class="layout-section-start"
        >
          <Alert severity="danger">
            {{ error }}
            <template #actions>
              <Button
                type="button"
                label="Retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>
        </div>
        <fieldset
          v-else
          class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="saving"
        >
          <legend class="sr-only">General settings</legend>
          <OrganizationGroup
            :form="form"
            :errors="errors"
            :saving="saving"
          />
          <AppearanceGroup
            v-model:theme="theme"
            v-model:keyboard-shortcuts="keyboardShortcuts"
          />
          <RegionGroup
            :form="form"
            :saving="saving"
          />
        </fieldset>
      </Transition>
    </div>

    <Transition
      enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty || saving || failed"
        shortcut="meta+s"
        @save="submit"
      >
        <template v-if="!failed">You have unsaved changes.</template>
        <template
          v-if="failed"
          #leading
        >
          <i
            class="az az-circle-alert mt-0.5 shrink-0 text-body-sm text-(--danger-mark)"
            aria-hidden="true"
          />
          <p
            role="alert"
            class="min-w-0 text-body-sm text-(--text-default)"
          >
            <span class="text-label-sm">The settings weren't saved.</span>
            {{ saveError }}
          </p>
        </template>
        <template #actions>
          <Button
            type="button"
            label="Discard"
            variant="outline"
            size="medium"
            :disabled="saving || !dirty"
            @click="discard"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :loading="saving"
            :disabled="!dirty"
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
          >
            Save
            <span
              v-if="shortcutsEnabled"
              class="pointer-coarse:hidden"
              aria-hidden="true"
              data-testid="shortcut-hint"
            >
              <Kbd
                meta
                size="small"
                >S</Kbd
              >
            </span>
          </Button>
        </template>
      </SaveBar>
    </Transition>
  </form>
</template>
```

## `sample.ts`

```ts
import type { GeneralSettings } from './settings-general.vue'

export const sampleGeneralSettings: GeneralSettings = {
  organizationName: 'Acme Inc.',
  organizationId: '58126',
  website: '',
  accentColor: 'blue',
  language: 'en',
  timezone: 'UTC',
  dateFormat: 'month-day-year',
  weekStart: 'sunday'
}
```
