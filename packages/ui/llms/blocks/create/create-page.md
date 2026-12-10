# CreatePage (`create/create-page`)

> The page a first-level resource is created on in one screen: its own creation header with no sidebar, a centred form column opening with a small page heading, then stacked sections, each a heading with a Hint over a flush Card of field rows, and a raised commit card centred at the bottom that the form scrolls under, carrying an optional leading slot plus Cancel and the submit Button. The same page covers a resource with a General section, a Tags section (`TagEditor`) and a collapsed Advanced section, and an action whose submit label follows what it does: Save stores the new resource, Purge runs one. A long create such as Create service groups `Item` rows under small headings under the same centred bar. Fields flag required or invalid only after the submit Button is pressed, and each error clears as soon as its field is edited. CreateZone imports a zone file into a Records section with Remove per row and Discard import, and CreateOrganization picks the organization's marble mark color and shows its owner and first workspace. Built from `PageHeader`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `AppHeader`, `IconButton`, `Breadcrumb`, `Avatar`, `Card`, `Item`, `Input`, `FieldError`, `Switch`, `RadioGroup` (`variant="card"`), `Textarea`, `Alert`, `MultiSelect`, `NumberInput`, `Select`, `Tag`, `toast` and `Button`.

- Surface: app
- Source: `blocks/create/create-page/create-page.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-page")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [RadioGroup](../../components/radio-group.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [TagEditor](../../components/tag-editor.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), `use-escape-to-cancel`, `use-file-picker`, `use-shortcuts`, `use-unsaved-changes`, `utils/focus-invalid`
- Skills: `azion-ui-create-surface`, `azion-ui-form`, `azion-ui-errors`, `azion-ui-layout`

## Asked as

create page; create resource page; create zone; full page create form; top-level create page; new resource form; creation page; página de criação; criar recurso; formulário de criação; single page create; create purge; create service page; criação em uma página; sectioned form; single column form; form with sections; formulário em seções; formulário de uma coluna; import zone file; create dns zone; importar arquivo de zona; create organization; new organization form; organization mark; criar organização; one page create; create form page

The page a first-level resource is created on when everything it needs fits on one screen. The user arrives from the module's `Create <Object>` button, answers the required fields at the top, leaves the defaulted ones folded under Advanced, and commits from a bar that never scrolls away. The page has its own URL, its own creation header and no sidebar, so it survives a reload and the back button, and leaving it returns to the list.

## When to use

- Use create-page only to create a first-level resource on one page; its settings page is edit-resource (`edit/edit-resource`).
- The resource is one the sidebar routes to (a domain, a service, a purge) and the user came only to create it (`skills/azion-ui-create-surface`).
- Its fields fit in a few sections without depending on each other's answers step by step.
- An action that takes a form and runs once, whose submit names what it does (Save, Purge, Deploy).

## When not to use

- The fields split into steps that unlock in order, or one answer adds a step: use `create/create-wizard`.
- The resource binds another one and then deploys: use `create/create-wizard` (CreateAndDeploy).
- Deploying a repository, a template or an uploaded folder: start at `create/create-hub` and deploy with `create/create-deploy-template` (ImportFromGit covers a Git import).
- The thing is created inside another resource (a record in a zone, a rule in an application): use `create/create-drawer`.
- The settings page of an existing resource, with the save bar that mounts only after a change: use `edit/edit-resource`.
- Never put a create form in a dialog.

## Building blocks

### A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)

`AppHeader` with no sidebar: a small outlined `IconButton` back to the module ("Back to domains"), the `Brand` linking home, a `Breadcrumb` of the module and the page title, and the account `AppHeaderAccount` on the right. The breadcrumb's last item repeats the create button's label exactly.

### B. Page heading — `PageHeader` (required)

`PageHeader size="small"` at the top of the centred single-column form (`layout-column-form-single`, the narrow create measure: one stack of fields), titled with the create label and described in one sentence of what the resource is. Its `title-id` labels the `form`. One section gap separates it from the first band.

### C. Sections — `SettingsGroup`, `Card`, `Item` (required)

Each band is a `SettingsGroup` with a title and a `hint` (the glyph that reveals guidance on hover or focus) over a flush `Card :padded="false"` whose content is an `Item.List` of rows. Required fields go in the first band, General. The last band is Advanced: `collapsible`, `icon="az az-settings"`, closed by default (`v-model:open`), holding only fields the endpoint does not require, that already carry its default and that are not the point of the form.

### D. Field rows — `SettingsRow`, `Input`, `FieldError` (required)

A `SettingsRow` per field: its title names the field and its description carries the guidance, so the control takes an `aria-label` instead of a separate label. A large `Input` sits right at the fixed cell width; every field row sets `stackable`, so on a phone the control moves under the copy at full width and the description wraps in full. Each required control takes `required` from the first render. On submit, an empty required field or a value the endpoint rejects gets `:invalid` and a `FieldError` that says what to enter. Editing the field clears its own message. A wide control (textarea, radio choice cards) uses `variant="stacked"` so it takes the full measure below the name.

### E. Switch rows — `Switch` (optional)

On/off settings use `SettingsRow variant="compact"` with a `Switch` hard right at its natural size, named by an `aria-label` that matches the row title, e.g. "Enable DNSSEC".

### F. Tags — `TagEditor` (optional)

A Tags band between the required fields and Advanced: a padded `Card` holding one `TagEditor` bound with `v-model:tags`, with key suggestions. Submit calls its `validate()` with the other fields, and the values carry only the tags that have a key. Never a comma-separated text field.

### G. Commit bar — `SaveBar`, `Button` (required)

`SaveBar variant="centered"`, a raised card centred at the bottom of the form that stays on screen while the form scrolls under it, at every width. It is the last child of the scrolling region, so the last field always scrolls clear of it. Its `#leading` slot holds what sits at the start, when there is something: an outlined Import `Button` and one muted line on the domain form, nothing on the others. On a phone the muted line hides, so Import keeps its label beside Cancel and Save; the Domain name description already says a paste imports. Its `#actions` slot holds outlined Cancel and the primary submit, both medium `Button`s. The submit is the form's only `type="submit"`. A long create uses the same bar.

### H. Failed request — `Alert` (required)

When the request fails, a danger `Alert` under the page heading, above the first section and scrolled into view, names what failed ("Could not create the domain."), says why, and carries Retry. It stays until the next request ends, and it is mounted again after each one, so a second identical failure is announced again. Nothing is reported only in a toast.

### I. Leaving with typed work — `useUnsavedChanges`, `ConfirmDialog` (required)

Cancel and the header Back both leave the page, so both ask first once the form differs from what it opened with: `useUnsavedChanges(() => form)` tracks it, Cancel and Back `await guard.confirmLeave()` before the page emits `cancel`, and one `ConfirmDialog v-bind="guard.dialogProps"` asks "Unsaved changes" with Keep editing and Discard changes. A clean form leaves at once, with no dialog, and the browser's own prompt covers a reload or a tab close while dirty. In a router app pair it with `onBeforeRouteLeave(() => guard.confirmLeave())` so a link or the browser Back asks too. Escape runs the same Cancel path through `useEscapeToCancel(onCancel)`.

### J. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`. `Kbd` hides itself inside a button on a touch screen and greys with a disabled button.

## Data

The block keeps the form as a local draft, validates it and emits `submit` with the values; it sends no request. `CreatePageValues` and `CreatePageProps` are exported from `create-page.vue`. The page owns the request: it sets `loading` while it runs, and on failure sets `error`, which the block shows in a danger `Alert` with Retry under the page heading; on success the page shows the toast and opens the new domain.

| Prop            | Type                        | What it does                                                                        |
| --------------- | --------------------------- | ----------------------------------------------------------------------------------- |
| `defaultValues` | `Partial<CreatePageValues>` | The values the form starts from: Name and Domain name empty, DNSSEC off, Active on. |
| `loading`       | `boolean`                   | The create request is in flight; the `fieldset` locks and Save spins.               |
| `error`         | `string`                    | Why the request failed, shown in the danger `Alert` with Retry under the heading.   |

| Event    | Payload           | When                                                                               |
| -------- | ----------------- | ---------------------------------------------------------------------------------- |
| `submit` | `(event, values)` | Save on a valid form, and Retry in the error `Alert`; `values` are trimmed.        |
| `cancel` | `(event)`         | Cancel in the bar or the header Back, once the user confirms leaving a dirty form. |

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import CreatePage, { type CreatePageValues } from './create-page.vue'

  const { mutate, pending, error } = useCreateDomain()
  const create = async (_event: Event, values: CreatePageValues) => {
    await mutate(values)
    toast.success(`${values.domain} created.`)
  }
</script>

<template>
  <CreatePage
    :loading="pending"
    :error="error ? 'The service did not answer. Check your connection and try again.' : ''"
    @submit="create"
    @cancel="router.back()"
  />
</template>
```

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

Each form ends in one create request, sent by the page that renders the block when the form
submits; the block validates and shows the pending and failed states.

| Variant / event           | API v6 (per the review)                   | Method                      |
| ------------------------- | ----------------------------------------- | --------------------------- |
| CreatePurge submit        | the purge endpoint, one request per purge | `POST`, path not pinned yet |
| CreateService submit      | the resource's create endpoint            | `POST`, path not pinned yet |
| CreateZone submit         | the zone's create endpoint                | `POST`, path not pinned yet |
| CreateOrganization submit | the organization's create endpoint        | `POST`, path not pinned yet |
| Cancel, Back              | leave the route                           | none                        |

CreatePurge maps its form onto the purge request:

| Form field  | v6 field (per the review)                           | Notes                                                                                     |
| ----------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `layer`     | the purge layer; its enum is `cache` only           | fixed to `cache`, so the form has no Layer control; a second layer brings the choice back |
| `type`      | the purge type (Cache key, URL, Wildcard)           | value names not pinned yet                                                                |
| `arguments` | the list of keys, URLs or expressions, one per line | name not pinned yet                                                                       |

A create route with no create endpoint, or no form the API can fill, has no guideline or
`state/*` block yet; the gap is in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

## Do

- Put every required field in the first band; never inside Advanced, so a failed submit always points at something on screen.
- Validate on submit only, then clear each message as soon as its field is edited.
- Give every control an `aria-label` that repeats its row title.
- Keep Cancel and the submit in the same bar, submit last, and name the submit after what it does (Save, Purge, Deploy).
- Lock the whole `fieldset` and every control with one `loading` flag while the request is in flight, and put `:loading` on the submit.
- On success, show a toast that names the resource and opens it; on failure, show the danger `Alert` of section H with Retry and keep the values (`skills/azion-ui-errors`). Every submit in this block models the request: Default, CreateZone, CreatePurge, CreateService and CreateOrganization.

## Don't

- Don't show the sidebar on this page, or open it as a modal over the list.
- Don't stretch the commit bar across the page or build the centred card by hand; it is `SaveBar variant="centered"`.
- Don't print the band's guidance as a paragraph under its title; use the `hint`.
- Don't mark fields invalid before the first submit; `required` is set from the start and draws no colour.
- Don't make Save deploy, publish or charge as a side effect; creating is not deploying.
- Don't add a validation summary at the top; each message sits at its field.
- Don't squeeze a textarea or radio group into the right-hand cell; stack the row.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/page-copy.ts`; pass `labels` with any key (`{ createDomain: 'Criar domínio' }`) to replace it. The CreateZone, CreateOrganization, CreatePurge and CreateService forms take the same `labels`.
- **Title and breadcrumb:** the create label, verb first with the entity's capitalization, e.g. "Create domain". Identical to the button that opened the page.
- **Description:** one sentence on what the resource is, e.g. "A domain holds the DNS records that answer authoritatively for a hostname."
- **Section titles:** the domain, not the widget, e.g. "General", "Target", "Delivery settings", "Advanced".
- **Row descriptions:** a full sentence with a period, saying what the value does, e.g. "Identifies the domain in this list. It is not the hostname."
- **Submit:** one verb, e.g. "Save", "Purge", "Deploy". Cancel is always exactly "Cancel".
- **Required message:** "This field is required."
- **Invalid message:** what to enter, with an example, e.g. "Enter a valid domain name. Example: example.com."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no parentheses in labels, no "please".

## Accessibility

- **Escape on the page = Cancel.** `useEscapeToCancel(onCancel)` runs the same path as the Cancel button: a clean form leaves at once, an edited one opens the Unsaved changes dialog. It stays inert while the create request is in flight, while an IME is composing, when another handler already used the key, while a menu, listbox, popover, tooltip or dialog is open (the open Select or DatePicker closes first, and Escape on the Unsaved changes dialog only keeps editing) and when focus is in a control that uses Escape itself (an open combobox, a search field). Edit and settings pages are places, not tasks: Escape stays inert there.
- **The page opens with the cursor in the first field.** `onMounted` focuses Name (CreatePurge: the chosen Purge type card), so a keyboard user types at once.
- **⌘ Enter and ⌘ S submit (`Ctrl` off Apple).** The bar reads as a save bar, so ⌘ S saves too instead of opening the browser's Save page dialog. `useShortcuts` binds `meta+enter` and `meta+s` to the form's `requestSubmit()`, the same path as the bar's submit button, from any field and from the Purge list textarea, where a bare Enter only adds a line. It stays inert while the request is in flight and lists the action (Create domain, Purge…) in the `?` dialog. The submit button carries `aria-keyshortcuts` and an `aria-hidden` `Kbd` that prints the platform's key.
- One `main` landmark holding one `form`, labelled by the `PageHeader` title through `aria-labelledby`, with `novalidate` so the page's own messages replace the browser's.
- A `fieldset` with a visually hidden `legend` groups the sections.
- Each message is tied to its control with `aria-describedby` and appears only on submit; `required` and `invalid` are announced through the control's own state.
- The collapsed Advanced region is `inert` while closed, so keyboard focus never lands in hidden fields.
- The back `IconButton` and the account trigger have `aria-label`s; decorative icons carry `aria-hidden="true"`.
- Focus order follows reading order: header, heading, General, Tags, Advanced toggle, then the bar's Cancel and Save (CreateZone adds Import before them).

## States

- Default: the Create domain page at rest (no `defaultValues`, not `loading`); General holds Name and Domain name, Tags holds a `TagEditor` (key and value tags with key suggestions, checked on submit with `validate()`; never a comma-separated text field), Advanced is collapsed, the bar shows Cancel and Save. `loading` locks the form and spins Save, and `error` shows the danger `Alert` of section H with Retry. Importing a zone file belongs to CreateZone, not to this page.
- CreateZone: Create zone after a zone file is imported; a Records section lists each imported record (type `Tag`, value, TTL) with a Remove `IconButton` per row and Discard import in the card footer; each removal and the discard confirm in a toast with Undo, which puts the records back. Import in the bar and a paste into Domain name both read a BIND zone file, skip the SOA and nameserver records, fill an empty Name and Domain name from `$ORIGIN`, and confirm in a toast; a file with no records raises an error toast. The list previews the first 50 records with an "and N more" line, and a re-import skips records already listed.
- CreateOrganization: General with Name and a Mark color chosen from six compact `RadioGroup` cards (`variant="card"`, three per row on a phone and one row of six from the small breakpoint) (each color built from semantic tokens: primary, warning, danger, success, info and the text grays, never palette primitives), each an `Avatar` with `pattern="marble"` seeded by the name in that color's `colors`, above an In the header preview drawn the same way, an Owner `Item` with Owner and Active `Tag`s, First workspace and a collapsed Advanced of `Select`s; a name already in use is invalid on submit, and the request ends in a success toast, or in the danger `Alert` of section H with Retry.
- CreatePurge: a Target band of radio choice cards for the Purge type (the layer is always the cache, so it has no control), an Arguments textarea that follows the type, a warning alert and a bar with Cancel and Purge.
- CreateService: a long create with a small `PageHeader` (Create service, breadcrumb Services / Create service) and five groups of rows, each under an `h2`, under the same centred `SaveBar` with Cancel and Save.
- RequiredFields: Create service after Save on the empty form; Name and Address show "This field is required." until edited.

## Related

- `create/create-wizard` — the same job split into steps.
- `create/create-drawer` — create inside a resource without leaving it.
- `settings/settings-form` — the edit page that reuses these sections.
- `state/state-form-validation` — required and invalid states on submit.
- `view/view-table` — the list whose `Create <Object>` button opens this page.
- `SettingsRow` — the field row every section is built from; see `skills/azion-ui-form`.

## Variants

- `Default` — primary (the code below)
- `CreateZone` — Create zone after importing a zone file: Import sits in the bar's leading slot (pasting a zone file into Domain name does the same), Name and Domain name take the zone origin, and a Records section lists each imported record with its type Tag, value and TTL, a Remove per row and a Discard import action in the card footer. The SOA and the nameservers are never imported; each import and failure confirms in a toast, and each Remove and Discard import in a toast with Undo. The Records section previews the first 50 records with an 'and N more' line, and a re-import skips records already listed.
- `CreateOrganization` — Create organization: General with Name and a Mark picked from six compact RadioGroup card colors (three per row on a phone, one row of six from the small breakpoint) built from semantic tokens, each a marble Avatar seeded by the name, and an In the header preview that follows the name and the color; an Owner row with the signed-in user's Avatar and Owner and Active Tags; First workspace with its name prefilled; and a collapsed Advanced section of Selects. A name already in use is invalid on submit; Save shows its loading state and confirms in a success toast, and a failed request raises an error toast with Retry.
- `CreatePurge` — Create purge: a Target section whose wide row chooses the Purge type with RadioGroup choice cards (the purge always evicts from the cache layer, the one layer API v6 offers), an Arguments section whose monospace Textarea follows the chosen type, a warning Alert, and a bar with only Cancel and Purge, which shows its loading state and confirms in a toast (or an error toast with Retry).
- `CreateService` — A long create, Create service, under a small PageHeader, in five groups of Item rows (General, Delivery settings, Origins, Cache expiration policies and Debug rules, each under an h2) under the centred commit card with Cancel and Save: Name and Address empty, HTTP port 80 preselected, HTTPS ports disabled until a protocol with HTTPS is chosen, and the host header prefilled with ${host}.
- `RequiredFields` — Create service after Save on the empty form: Name and Address turn invalid with This field is required. under them, and typing into either clears its own error.

Each variant is the same screen in another state: `get_block("create/create-page", { variant })`, or the file under `blocks/create/create-page/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import TagEditor, { type TagEditorTag } from '@aziontech/ui/tag-editor'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'

  import { type CreatePageDomainErrors, validateDomainForm } from './domain-validation'
  import { PAGE_COPY, type PageCopy } from './lib/page-copy'

  /** The values of the Create domain form. */
  export interface CreatePageValues {
    /** What the domain is called in the list. */
    name: string
    /** The root hostname it answers for. */
    domain: string
    /** Whether DNSSEC signs its answers. */
    dnssec: boolean
    /** Whether it answers authoritative DNS queries. */
    active: boolean
    /** Key and value tags of the domain; a tag with an empty key is left out. */
    tags: { key: string; value: string }[]
  }

  /** The page's own copy; any key replaces the English default. */
  export type CreatePageLabels = Partial<PageCopy>

  export interface CreatePageProps {
    /** The values the form starts from; each field falls back to empty, DNSSEC off and Active on. */
    defaultValues?: Partial<CreatePageValues>
    /** The create request is in flight; the form locks and Save spins. */
    loading?: boolean
    /** Why the create request failed, shown in an inline error with Retry under the page title. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CreatePageLabels
  }

  const props = withDefaults(defineProps<CreatePageProps>(), {
    defaultValues: () => ({}),
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: CreatePageValues]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.domains, href: '/domains' },
    { label: copy.value.createDomain }
  ])

  const form = reactive<Omit<CreatePageValues, 'tags'> & { tags: TagEditorTag[] }>({
    name: '',
    domain: '',
    dnssec: false,
    active: true,
    ...props.defaultValues,
    tags: (props.defaultValues.tags ?? []).map((tag) => ({ ...tag }))
  })
  const tagKeySuggestions = ['team', 'environment', 'owner', 'cost-center']
  const tagEditorEl = ref<InstanceType<typeof TagEditor> | null>(null)
  const errors = reactive<CreatePageDomainErrors>({
    name: '',
    nameKind: 'required',
    domain: '',
    domainKind: 'required'
  })
  const advancedOpen = ref(false)

  const validate = () => {
    const fieldsValid = validateDomainForm(form, errors, copy.value)
    const tagsValid = tagEditorEl.value?.validate() ?? true
    return fieldsValid && tagsValid
  }

  const values = (): CreatePageValues => ({
    ...form,
    name: form.name.trim(),
    domain: form.domain.trim(),
    tags: form.tags
      .filter((tag) => tag.key.trim() && !tag.markedForRemoval)
      .map((tag) => ({ key: tag.key.trim(), value: tag.value.trim() }))
  })

  const guard = useUnsavedChanges(() => form, {
    enabled: () => !props.loading
  })
  const discardDialog = guard.dialogProps
  const discardLabels = guard.labels

  const onCancel = async (event: MouseEvent | KeyboardEvent) => {
    if (await guard.confirmLeave()) emit('cancel', event)
  }

  useEscapeToCancel(onCancel, { enabled: () => !props.loading })

  const formEl = ref<HTMLFormElement | null>(null)
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  useShortcuts(
    ['meta+enter', 'meta+s'].map((keys) => ({
      keys,
      label: () => copy.value.createDomain,
      group: () => copy.value.shortcutGroup,
      element: formEl,
      when: () => !props.loading,
      handler: () => formEl.value?.requestSubmit()
    }))
  )

  onMounted(() => nameEl.value?.focus())

  const submit = (event: Event) => {
    if (props.loading) return
    if (!validate()) {
      focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, values())
  }

  const attempt = ref(0)

  watch(
    () => props.loading,
    (now, before) => {
      if (before && !now) attempt.value += 1
    }
  )

  watch([() => props.error, attempt], async ([next]) => {
    if (!next) return
    await nextTick()
    formEl.value?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'nearest' })
  })
</script>

<template>
  <div class="flex h-dvh flex-col bg-(--bg-canvas)">
    <AppHeader :aria-label="copy.console">
      <AppHeader.Start>
        <IconButton
          icon="az az-chevron-left"
          :aria-label="copy.backToDomains"
          variant="outline"
          size="small"
          @click="onCancel"
        />
        <AppHeader.Brand
          href="/home"
          :aria-label="copy.home"
        >
          <Brand
            variant="default"
            size="small"
          />
        </AppHeader.Brand>
        <div class="min-w-0 max-sm:hidden">
          <Breadcrumb :items="breadcrumb" />
        </div>
      </AppHeader.Start>
      <AppHeader.Center />
      <AppHeader.End>
        <AppHeaderAccount
          :name="copy.account"
          :aria-label="copy.accountSettings"
        />
      </AppHeader.End>
    </AppHeader>

    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-labelledby="create-domain-title"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex min-h-0 flex-1 flex-col overflow-auto">
          <div
            class="layout-column-form-single layout-boundary-inline flex flex-1 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              :title="copy.createDomain"
              :description="copy.domainDescription"
              size="small"
              title-id="create-domain-title"
            />

            <Alert
              v-if="error"
              :key="attempt"
              class="mt-(--layout-section-gap)"
              severity="danger"
              :title="copy.domainError"
              :label="error"
              :action-label="copy.retry"
              @action="submit"
            />
            <fieldset
              :disabled="loading"
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
            >
              <legend class="sr-only">{{ copy.createDomain }}</legend>

              <SettingsGroup
                :label="copy.general"
                :hint="copy.domainGeneralHint"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        required
                        stackable
                        :title="copy.nameTitle"
                        :description="copy.domainNameDescription"
                      >
                        <Input
                          ref="nameEl"
                          v-model="form.name"
                          size="large"
                          class="w-full"
                          :aria-label="copy.nameTitle"
                          :placeholder="copy.domainNamePlaceholder"
                          autocomplete="off"
                          required
                          :invalid="!!errors.name"
                          :aria-describedby="errors.name ? 'create-domain-name-message' : undefined"
                          @update:model-value="errors.name = ''"
                        />
                        <FieldError
                          v-if="errors.name"
                          id="create-domain-name-message"
                          >{{ errors.name }}</FieldError
                        >
                      </SettingsRow>
                      <SettingsRow
                        required
                        stackable
                        :title="copy.domainName"
                        :description="copy.domainHostDescription"
                      >
                        <Input
                          v-model="form.domain"
                          size="large"
                          class="w-full"
                          :aria-label="copy.domainName"
                          :placeholder="copy.domainPlaceholder"
                          autocomplete="off"
                          required
                          :invalid="!!errors.domain"
                          :aria-describedby="
                            errors.domain ? 'create-domain-domain-message' : undefined
                          "
                          @update:model-value="errors.domain = ''"
                        />
                        <FieldError
                          v-if="errors.domain"
                          id="create-domain-domain-message"
                          >{{ errors.domain }}</FieldError
                        >
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <SettingsGroup
                :label="copy.tags"
                :hint="copy.tagsHint"
              >
                <Card>
                  <template #default>
                    <TagEditor
                      ref="tagEditorEl"
                      v-model:tags="form.tags"
                      :key-suggestions="tagKeySuggestions"
                      :disabled="loading"
                      :aria-label="copy.domainTags"
                    />
                  </template>
                </Card>
              </SettingsGroup>

              <SettingsGroup
                :label="copy.advanced"
                v-model:open="advancedOpen"
                icon="az az-settings"
                collapsible
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.dnssec"
                        :description="copy.domainDnssecDescription"
                        variant="compact"
                      >
                        <Switch
                          v-model="form.dnssec"
                          :aria-label="copy.enableDnssec"
                        />
                      </SettingsRow>
                      <SettingsRow
                        :title="copy.active"
                        :description="copy.domainActiveDescription"
                        variant="compact"
                      >
                        <Switch
                          v-model="form.active"
                          :aria-label="copy.active"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>
            </fieldset>
          </div>
          <SaveBar variant="centered">
            <template #actions>
              <Button
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                @click="onCancel"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="loading"
                :aria-keyshortcuts="
                  shortcutsEnabled
                    ? `${toAriaKeyshortcuts('meta+enter')} ${toAriaKeyshortcuts('meta+s')}`
                    : undefined
                "
              >
                {{ copy.save }}
                <Kbd
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </template>
          </SaveBar>
        </div>
      </form>
    </main>
    <ConfirmDialog
      v-bind="discardDialog"
      data-testid="unsaved-changes-dialog"
    >
      <template #actions>
        <Button
          :label="discardLabels.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="discardLabels.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
```

## `domain-validation.ts`

```ts
import type { PageCopy } from './lib/page-copy'

/** Why a field shows its message: an empty required field, a value the endpoint rejects, or guidance. */
export type CreatePageErrorKind = 'helper' | 'invalid' | 'required'

/** The messages of the Name and Domain name fields. */
export interface CreatePageDomainErrors {
  /** The message under Name; empty while the field is valid. */
  name: string
  /** Why Name shows its message. */
  nameKind: CreatePageErrorKind
  /** The message under Domain name; empty while the field is valid. */
  domain: string
  /** Why Domain name shows its message. */
  domainKind: CreatePageErrorKind
}

const NAME_MAX = 50
const DOMAIN_PATTERN = /^(?=.{4,253}$)((?!-)[a-zA-Z0-9-]{0,62}[a-zA-Z0-9]\.)+[a-zA-Z]{2,63}$/

export function validateDomainForm(
  form: { name: string; domain: string },
  errors: CreatePageDomainErrors,
  copy: PageCopy
): boolean {
  const name = form.name.trim()
  if (!name) {
    errors.nameKind = 'required'
    errors.name = copy.required
  } else if (name.length > NAME_MAX) {
    errors.nameKind = 'invalid'
    errors.name = copy.nameTooLong(NAME_MAX)
  } else {
    errors.name = ''
  }

  const domain = form.domain.trim()
  if (!domain) {
    errors.domainKind = 'required'
    errors.domain = copy.required
  } else if (!DOMAIN_PATTERN.test(domain)) {
    errors.domainKind = 'invalid'
    errors.domain = copy.invalidDomain
  } else {
    errors.domain = ''
  }

  return !errors.name && !errors.domain
}
```

## `lib/page-copy.ts`

```ts
export const PAGE_COPY = {
  console: 'Console',
  home: 'Azion home',
  accountSettings: 'Account settings',
  account: 'name@example.com',
  shortcutGroup: 'Page',
  cancel: 'Cancel',
  save: 'Save',
  retry: 'Retry',
  undo: 'Undo',
  required: 'This field is required.',
  requestFailed: 'The service did not answer. Check your connection and try again.',
  tryAgain: 'Try again.',
  general: 'General',
  advanced: 'Advanced',
  nameTitle: 'Name',
  active: 'Active',
  dnssec: 'DNSSEC',
  enableDnssec: 'Enable DNSSEC',
  domainName: 'Domain name',
  domainPlaceholder: 'example.com',
  nameTooLong: (max: number) => `Use at most ${max} characters.`,
  invalidDomain: 'Enter a valid domain name. Example: example.com.',
  created: (name: string) => `${name} created.`,

  domains: 'Domains',
  createDomain: 'Create domain',
  backToDomains: 'Back to domains',
  domainDescription: 'A domain holds the DNS records that answer authoritatively for a hostname.',
  domainError: 'Could not create the domain.',
  domainGeneralHint:
    'The two fields this endpoint requires: what the domain is called here, and the hostname it answers for.',
  domainNameDescription: 'Identifies the domain in this list. It is not the hostname.',
  domainNamePlaceholder: 'My domain',
  domainHostDescription: 'The root hostname this domain answers for, without a subdomain.',
  tags: 'Tags',
  tagsHint:
    'Labels for ownership, cost and search. The same keys across resources keep them easy to find.',
  domainTags: 'Domain tags',
  domainDnssecDescription:
    "Signs this domain's answers so a resolver can detect cache poisoning and spoofing. Completing the setup also means adding the Key Tag and Digest at your domain provider.",
  domainActiveDescription:
    'When active, the domain answers authoritative DNS queries for its hostname.',

  services: 'Services',
  createService: 'Create service',
  backToServices: 'Back to services',
  serviceDescription: 'A service answers requests on its domains and forwards them to its origins.',
  serviceError: 'Could not create the service.',
  serviceNameDescription: 'Give a unique and descriptive name to identify the service.',
  serviceNamePlaceholder: 'My Service',
  deliverySettings: 'Delivery settings',
  protocolUsage: 'Protocol usage',
  httpPorts: 'HTTP ports',
  selectPorts: 'Select ports',
  httpPortsMissing: 'Select at least one HTTP port.',
  httpsPorts: 'HTTPS ports',
  httpsPortsDescription: 'Applies when the service serves HTTPS traffic.',
  origins: 'Origins',
  originType: 'Origin type',
  originTypeDescription: "The origin type is pre-defined and can't be customized.",
  singleOrigin: 'Single Origin',
  protocolPolicy: 'Protocol policy',
  protocolPolicyDescription: 'Select the protocol used between the cache servers and the origin.',
  address: 'Address',
  addressDescription: 'Define an origin for the content in FQDN format or an IPv4/IPv6 address.',
  hostHeader: 'Host header',
  hostHeaderDescription: 'Identify a virtualhost sent in the Host header to the origin.',
  debugRules: 'Debug rules',
  debugRulesDescription:
    'Rules that were successfully executed will be listed in the request logs and in the trace of each event.',
  protocolHttp: 'HTTP support',
  protocolHttpDescription: 'Use only the HTTP protocol. Select from the available HTTP ports.',
  protocolHttps: 'HTTP and HTTPS support',
  protocolHttpsDescription:
    'Use both HTTP and HTTPS protocols. Select from the available HTTP and HTTPS ports.',
  protocolHttp3: 'HTTP/3 support',
  protocolHttp3Description:
    'Use both HTTP and HTTPS protocols and enable HTTP/3 support. Only available for HTTP port 80 and HTTPS port 443.',
  defaultPort: (port: string) => `${port}, default`,
  policyPreserve: 'Preserve HTTP/HTTPS',
  policyHttp: 'Enforce HTTP',
  policyHttps: 'Enforce HTTPS',
  cacheOverride: 'Override cache settings',
  cacheHonor: 'Honor cache policies',
  browserCacheHonorDescription:
    'Honor cache policies from the origin or define a new maximum cache TTL for browsers.',
  cacheHonorDescription:
    "Honor cache policies from the origin or define a new maximum TTL for the cache. If a TTL isn't received from the origin, cache will be maintained at a default TTL.",
  cacheExpiration: 'Cache expiration policies',
  browserCacheSettings: 'Browser cache settings',
  maximumTtl: 'Maximum TTL',
  inSeconds: 'In seconds.',
  browserMaxTtl: 'Browser maximum TTL in seconds',
  cacheSettings: 'Cache Settings',
  cacheMaxTtl: 'Cache maximum TTL in seconds',
  maximumTtlDescription:
    'In seconds. Enable dynamic acceleration in the Main settings tab to use values lower than 60 seconds. A secondary cache requires a cache TTL equal to or greater than 3 seconds.',

  cache: 'Cache',
  createPurge: 'Create purge',
  backToCache: 'Back to Cache',
  purgeDescription:
    'Evict cached objects from every location. Each one is fetched from your origin again on its next request.',
  purge: 'Purge',
  purgeError: 'Could not start the purge.',
  target: 'Target',
  targetHint: 'How this purge identifies the objects it evicts from the cache.',
  purgeType: 'Purge type',
  purgeTypeDescription: 'How the arguments below identify the objects.',
  cacheKey: 'Cache key',
  cacheKeyNoun: 'cache key',
  cacheKeyDescription: 'The exact keys objects were cached under, including any @@ variations.',
  cacheKeyPlaceholder: 'www.example.com/images/image.jpg@@cookie_name=value',
  cacheKeyHelper: 'One cache key per line, without the protocol.',
  url: 'URL',
  urlNoun: 'URL',
  urlDescription: 'Every cached variation of each address.',
  urlPlaceholder: 'www.example.com/index.html\nwww.example.com/styles/main.css',
  urlHelper: 'One URL per line, without the protocol.',
  wildcard: 'Wildcard',
  wildcardNoun: 'wildcard expression',
  wildcardDescription: 'Everything that matches a pattern, where an asterisk matches any path.',
  wildcardPlaceholder: 'www.example.com/images/*',
  wildcardHelper: 'One expression per line. An asterisk matches any sequence of characters.',
  argumentsTitle: 'Arguments',
  argumentsHint: (noun: string) => `The ${noun}s to purge, one per line.`,
  listTitle: 'List',
  listHeading: (label: string) => `${label} List`,
  listAriaLabel: (label: string) => `${label} list`,
  purgeWarning:
    'A purge cannot be undone. A broad one briefly raises the traffic that reaches your origin, while the cache fills again.',
  lineAt: (line: number) => `Line ${line}`,
  theArgument: 'The argument',
  lineProtocol: (at: string) => `${at} starts with a protocol. Remove it.`,
  lineNoAsterisk: (at: string) => `${at} has no asterisk. Select URL to purge an exact address.`,
  lineAsterisk: (at: string) => `${at} contains an asterisk. Select Wildcard to purge a pattern.`,
  purgeStarted: (count: number) =>
    count === 1 ? 'Purge started for 1 entry.' : `Purge started for ${count} entries.`,

  organizations: 'Organizations',
  createOrganization: 'Create organization',
  backToConsole: 'Back to console',
  organizationDescription:
    'An organization is the outermost space you work in: it owns the workspaces and every resource deployed in them.',
  organizationError: 'Could not create the organization.',
  organizationGeneralHint:
    'The mark identifies the organization in the header and the switcher, next to its name.',
  organizationNameDescription: "Usually your company's name. Everyone you invite sees it.",
  organizationNamePlaceholder: 'Acme Studio',
  organizationNameTaken: 'You already belong to an organization with this name.',
  mark: 'Mark',
  markDescription: 'How the organization is identified in the header and the switcher.',
  organizationMark: 'Organization mark',
  inTheHeader: 'In the header',
  newOrganization: 'New organization',
  markOrange: 'Orange',
  markYellow: 'Yellow',
  markRed: 'Red',
  markGreen: 'Green',
  markBlue: 'Blue',
  markGray: 'Gray',
  markLabel: (color: string) => `${color} mark`,
  owner: 'Owner',
  ownerHint: 'You create it, so you own it. Only an owner can delete an organization.',
  firstWorkspace: 'First workspace',
  workspaceHint:
    'A workspace groups the resources of one context, such as a team, an environment or a kind of application.',
  workspaceDescription:
    "Where the organization's first workloads and resources live. You can add more workspaces once the organization exists.",
  workspaceName: 'Workspace name',
  defaultWorkspace: 'Default workspace',
  organizationAdvancedHint:
    'Stored with the organization and used to shape what we recommend inside it.',
  companySize: 'Company size',
  size1to10: '1 to 10 people',
  size11to50: '11 to 50 people',
  size51to200: '51 to 200 people',
  size201to1000: '201 to 1,000 people',
  sizeOver1000: 'More than 1,000 people',
  industry: 'Industry',
  industryEcommerce: 'Ecommerce and retail',
  industryFinancial: 'Financial services',
  industryMedia: 'Media and streaming',
  industrySaas: 'Software and technology',
  industryGaming: 'Gaming',
  industryOther: 'Other',
  selectOption: 'Select an option',
  organizationCreated: (workspace: string) =>
    `You are now in it, as its owner. ${workspace} is ready for your first deploy.`,

  edgeDns: 'Edge DNS',
  createZone: 'Create zone',
  backToEdgeDns: 'Back to Edge DNS',
  zoneDescription: 'A zone holds the DNS records that answer authoritatively for a domain.',
  zoneError: 'Could not create the zone.',
  zoneGeneralHint:
    'The two fields a zone requires: what the zone is called here, and the domain it answers for.',
  zoneNameDescription: 'Identifies the zone in this list. It is not the domain.',
  zoneNamePlaceholder: 'My zone',
  zoneDomainDescription: 'The root domain, without a subdomain. Paste a zone file to import it.',
  records: 'Records',
  recordsHint: (source: string) =>
    `Read from ${source} and created with the zone, except the SOA and the nameservers, which the provider keeps.`,
  importedRecords: 'Imported records',
  recordTtl: (ttl: number) => `· TTL ${ttl}`,
  removeRecord: (type: string, name: string) => `Remove ${type} record ${name}`,
  moreRecords: (count: number) => `and ${count} more`,
  recordsToCreate: (count: number) =>
    count === 1 ? '1 record to create' : `${count} records to create`,
  discardImport: 'Discard import',
  importLabel: 'Import',
  pasteHint: 'or paste zone file contents in Domain name',
  zoneDnssecDescription:
    "Signs this zone's answers so a resolver can detect cache poisoning and spoofing. Completing the setup also means adding the Key Tag and Digest at your domain provider.",
  zoneActiveDescription: 'When active, the zone answers authoritative DNS queries for the domain.',
  importedFromSource: (count: number, source: string) =>
    count === 1 ? `Imported 1 record from ${source}.` : `Imported ${count} records from ${source}.`,
  zoneOrigin: (origin: string) => `Zone origin ${origin}.`,
  noRecordsFound: (file: string) => `No records found in “${file}”.`,
  noRecordsDescription: 'Expected a zone file in the BIND form, like www IN CNAME example.com.',
  quotedFile: (name: string) => `“${name}”`,
  pastedZoneFile: 'the pasted zone file',
  recordRemoved: (type: string, name: string) => `${type} record ${name} removed.`,
  recordsDiscarded: (count: number) =>
    count === 1 ? '1 imported record discarded.' : `${count} imported records discarded.`,
  zoneCreated: (domain: string) => `${domain} zone created.`
}

export type PageCopy = typeof PAGE_COPY
```
