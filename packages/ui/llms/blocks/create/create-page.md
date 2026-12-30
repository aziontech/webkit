# CreatePage (`create/create-page`)

> The page a first-level resource is created on when its fields fit on one screen: a creation header, stacked sections and a commit card that stays in view. Use it from the Create button of a list. When the fields split into ordered steps, use `create/create-wizard`; inside another resource, `create/create-drawer`.

- Surface: app
- Source: `blocks/create/create-page/create-page.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-page")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [Field](../../components/field.md), `FieldDescription`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [RadioGroup](../../components/radio-group.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [TagEditor](../../components/tag-editor.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), `use-entry-focus`, `use-escape-to-cancel`, `use-file-picker`, `use-leave-guard`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-create-surface`, `azion-ui-form`, `azion-ui-errors`, `azion-ui-layout`

## Asked as

create page; create resource page; create zone; full page create form; top-level create page; new resource form; creation page; página de criação; criar recurso; formulário de criação; single page create; create purge; create service page; criação em uma página; sectioned form; single column form; form with sections; formulário em seções; formulário de uma coluna; import zone file; create dns zone; importar arquivo de zona; create organization; new organization form; organization mark; criar organização; one page create; create form page

The page a first-level resource is created on when everything it needs fits on one screen. The user arrives from the module's `Create <object>` button, answers the required fields at the top, leaves the defaulted ones folded under Advanced, and commits from a bar that never scrolls away. The page has its own URL, its own creation header and no sidebar, so it survives a reload and the back button, and leaving it returns to where the user came from. After Create the user lands on the new resource, never back on this page (see After Create).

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

- A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)
- B. Page heading — `PageHeader` (required)
- C. Sections — `SettingsGroup`, `Card`, `Item` (required)
- D. Field rows — `SettingsRow`, `Field`, `Input` (required)
- E. Switch rows — `Switch` (optional)
- F. Tags — `TagEditor` (optional)
- G. Commit bar — `SaveBar`, `Button` (required)
- H. Failed request — `Alert` (required)
- I. Leaving with typed work — `useLeaveGuard`, `ConfirmDialog` (required)
- J. Shortcut keycap — `Kbd` (optional)

What each part takes: [create-page/api.md](create-page/api.md#building-blocks).

## Data

The block keeps the form as a local draft, validates it and emits `submit` with the values; it sends no request. `CreatePageValues` and `CreatePageProps` are exported from `create-page.vue`. The page owns the request: it sets `loading` while it runs, and on failure sets `error`, which the block shows in a danger `Alert` with Try again under the page heading; on success the page lands on the new domain and toasts its name (After Create).

| Prop | Type | What it does |
| --- | --- | --- |
| `defaultValues` | `Partial<CreatePageValues>` | The values the form starts from: Name and Domain name empty, DNSSEC off, Active on. |
| `loading` | `boolean` | The create request is in flight; the `fieldset` locks and Save spins. |
| `error` | `string` | Why the request failed, shown in the danger `Alert` with Try again under the heading. |
| `labels` | `CreatePageLabels` | Copy that replaces the English defaults of `lib/page-copy.ts`, key by key. |
| `title`, `description` | `string` | The heading and the line under it (empty reads Create domain). The title also names the form, the fieldset and the submit shortcut. |
| `breadcrumb` | `BreadcrumbItemData[]` | The trail beside the brand: the list, then the page title (left out, the module crumb at `listHref`, then the title). |
| `backLabel` | `string` | The name of the header Back (empty reads Back to domains). |
| `account` | `string` | The signed-in account, the avatar label; empty, a neutral avatar. |
| `homeHref`, `listHref` | `string` | Where the header `Brand` leads (default `/home`) and where the module crumb leads (default `/domains`). |
| `errorTitle` | `string` | The title of the failed-request `Alert`. |
| `values` | `object` | With your own fields: the values they edit, which the leave guard watches. |
| `validate` | `() => boolean` | With your own fields: checks and flags them; false stops the submit and focuses the first invalid field. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save on a valid form, and Try again in the error `Alert`; `values` are trimmed. |
| `create` | `(event)` | Save on valid fields of the default slot; the app already holds their `values`. |
| `cancel` | `(event)` | Cancel in the bar or the header Back, once the user confirms leaving a dirty form. |
| `account` | `(event)` | The account avatar in the header is clicked. |

| Slot | Props | What it does |
| --- | --- | --- |
| `default` | `{ disabled: boolean }` | Your own sections in place of the Create domain fields; Save then emits `create`. |

### Your own fields

The Create domain fields (`parts/create-domain-fields.vue`) are the default content of the page's default slot. Another first-level resource reuses the page by passing its own sections in that slot (`#default="{ disabled }"`, where `disabled` is true while `loading`), its reactive `values` for the leave guard, a `validate` that flags its fields, and the copy props; Save then emits `create` instead of `submit`, and the page still owns the header, the heading, the failed-request `Alert`, the leave guard, the shortcuts and the commit bar.

```vue
<CreatePage
  title="Create bucket"
  description="A bucket holds the objects an application serves."
  :breadcrumb="[{ label: 'Buckets', href: '/buckets' }, { label: 'Create bucket' }]"
  back-label="Back to buckets"
  :values="bucket"
  :validate="validateBucket"
  :loading="pending"
  :error="error"
  @create="createBucket"
  @cancel="toList"
>
  <template #default="{ disabled }">
    <SettingsGroup label="General"><Input v-model="bucket.name" aria-label="Name" :disabled="disabled" /></SettingsGroup>
  </template>
</CreatePage>
```

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
  import { useRoute, useRouter } from 'vue-router'

  import { useCreateDomain } from '@/api'
  import CreatePage, { type CreatePageValues } from './create-page.vue'

  const route = useRoute()
  const router = useRouter()
  const { mutate, pending, error } = useCreateDomain()
  const create = async (_event: Event, values: CreatePageValues) => {
    const domain = await mutate(values)
    await leaveWithoutAsking(() => router.replace(`/domains/${domain.id}`))
    toast.success(`${values.name} created.`)
  }
  const from = typeof route.query.from === 'string' ? route.query.from : ''
  const cancel = () =>
    router.push(from.startsWith('/') && !from.startsWith('//') ? from : '/domains')
</script>

<template>
  <CreatePage
    :loading="pending"
    :error="error ? 'The service did not answer. Check your connection and try again.' : ''"
    @submit="create"
    @cancel="cancel"
  />
</template>
```

### The other create forms

Each form ends in one create request, sent by the page that renders the block when the form submits; the block validates and shows the pending and failed states. The variant parts (`CreatePurgeForm`, `CreateZoneForm`, `CreateServiceForm`, `CreateOrganizationForm`) take the same `loading` and `error` as the default page and emit `submit` (`event`, `values`, typed by `CreatePurgeValues`, `CreateZoneValues`, `CreateServiceValues` and `CreateOrganizationValues`) and `cancel`; the variant files stand in for the request and its toast. `CreatePurgeValues` always carries `layer: 'cache'`, so the form has no Layer control. `CreateZoneForm` takes `default-values` (`CreateZoneValues`, the records included; left out, it starts blank) and `records-source`, the file name its Records hint shows. `CreateOrganizationForm` takes `owner` (`CreateOrganizationOwner`, the name and email of the signed-in user; left out, the Owner section is hidden) and `taken-names`, the organizations the user already belongs to: one of them is refused on submit. All four take `account`, the avatar label; empty shows a neutral avatar. `sample.ts` holds the sample records, account and owner; no form reads it, the variants pass it as props.

## After Create

- **Land on the resource.** On success the page calls `router.replace` to the new resource's page (`/<product>/:id`, its first tab; a versioned resource opens its draft version, `/<product>/:id/versions/:versionId`), inside `leaveWithoutAsking` from `@aziontech/ui/use-leave-guard` so the leave guard does not ask about a form that was just saved. `replace`, so the browser Back never returns to the filled create form. Never `router.back()`.
- **Name it in the toast.** One success toast, `"<name> created."`, raised after the navigation. It carries no Open action: the user is already on the resource.
- **Cancel** goes to the page the flow came from when the list passed it as `?from=` (only a same-origin path that starts with `/` and not `//`), otherwise to the product list; with typed work the leave guard asks first.
- **A failed create stays.** The values stay in the form, the `Alert` names the failure and Try again submits again.

## Do

- Put every required field in the first band; never inside Advanced, so a failed submit always points at something on screen.
- Validate on submit only, then clear each message as soon as its field is edited.
- Give every control an `aria-label` that repeats its row title.
- Keep Cancel and the submit in the same bar, submit last, and name the submit after what it does (Save, Purge, Deploy).
- Lock the whole `fieldset` and every control with one `loading` flag while the request is in flight, and put `:loading` on the submit.
- On success, replace the route with the new resource's page and raise one toast that names it (`"<name> created."`, no Open action); on failure, show the danger `Alert` of section H with Try again and keep the values (`skills/azion-ui-errors`). Every submit in this block models the request: Default, CreateZone, CreatePurge, CreateService and CreateOrganization.

## Don't

- Don't show the sidebar on this page, or open it as a modal over the list.
- Don't stretch the commit bar across the page or build the centred card by hand; it is `SaveBar variant="centered"`.
- Don't print the band's guidance as a paragraph under its title; use the `hint`.
- Don't mark fields invalid before the first submit; `required` is set from the start and draws no colour.
- Don't make Save deploy, publish or charge as a side effect; creating is not deploying.
- Don't `router.back()` after Create or Cancel: Back would land on the filled form or outside the console.
- Don't add a validation summary at the top; each message sits at its field.
- Don't squeeze a textarea or radio group into the right-hand cell; stack the row.

## Copy

In full on the API page: [create-page/api.md](create-page/api.md#copy).

## Accessibility

- **Escape on the page = Cancel.** `useEscapeToCancel(onCancel)` runs the same path as the Cancel button: a clean form leaves at once, an edited one opens the Unsaved changes dialog. It stays inert while the create request is in flight, while an IME is composing, when another handler already used the key, while a menu, listbox, popover, tooltip or dialog is open (the open Select or DatePicker closes first, and Escape on the Unsaved changes dialog only keeps editing) and when focus is in a control that uses Escape itself (an open combobox, a search field). Edit and settings pages are places, not tasks: Escape stays inert there.
- **The page opens with the cursor in the first field.** `useEntryFocus` focuses Name (CreatePurge: the chosen Purge type card), so a keyboard user types at once. On a touch screen no field takes focus on arrival, so the on-screen keyboard stays closed until the reader taps a field.
- **⌘ Enter and ⌘ S submit (`Ctrl` off Apple).** The bar reads as a save bar, so ⌘ S saves too instead of opening the browser's Save page dialog. `useShortcuts` binds `meta+enter` and `meta+s` to the form's `requestSubmit()`, the same path as the bar's submit button, from any field and from the Purge list textarea, where a bare Enter only adds a line. It stays inert while the request is in flight and lists the action (Create domain, Purge…) in the `?` dialog. The submit button carries `aria-keyshortcuts` and an `aria-hidden` `Kbd` that prints the platform's key.
- One `main` landmark holding one `form`, labelled by the `PageHeader` title through `aria-labelledby`, with `novalidate` so the page's own messages replace the browser's.
- A `fieldset` with a visually hidden `legend` groups the sections.
- Each message is tied to its control with `aria-describedby` and appears only on submit; `required` and `invalid` are announced through the control's own state.
- The collapsed Advanced region is `inert` while closed, so keyboard focus never lands in hidden fields.
- The back `IconButton` and the account trigger have `aria-label`s; decorative icons carry `aria-hidden="true"`.
- Focus order follows reading order: header, heading, General, Tags, Advanced toggle, then the bar's Cancel and Save (CreateZone adds Import before them).

## States

- Default: the Create domain page at rest (no `defaultValues`, not `loading`); General holds Name and Domain name, Tags holds a `TagEditor` (key and value tags with key suggestions, checked on submit with `validate()`; never a comma-separated text field), Advanced is collapsed, the bar shows Cancel and Save. `loading` locks the form and spins Save, and `error` shows the danger `Alert` of section H with Try again. Importing a zone file belongs to CreateZone, not to this page. With its own sections in the default slot, the same page creates another first-level resource (Your own fields).
- CreateZone: Create zone after a zone file is imported; a Records section lists each imported record (type `Tag`, value, TTL) with a Remove `IconButton` per row and Discard import in the card footer; each removal and the discard confirm in a toast with Undo, which puts back what was removed and keeps anything imported since. Import in the bar and a paste into Domain name both read a BIND zone file, skip the SOA and nameserver records, keep a quoted `;`, read `$TTL` and record TTLs with units (`1h30m`), lines that reuse the previous owner and values grouped in parentheses, fill an empty Name and Domain name from `$ORIGIN`, and confirm in a toast; a file with no records raises an error toast. The list previews the first 50 records with an "and N more" line, and a re-import skips records already listed.
- CreateOrganization: General with Name and a Mark color chosen from six compact `RadioGroup` cards (`variant="card"`, three per row on a phone and one row of six from the small breakpoint) (each color built from semantic tokens: primary, warning, danger, success, info and the text grays, never palette primitives), each an `Avatar` with `pattern="marble"` seeded by the name in that color's `colors`, above an In the header preview drawn the same way, an Owner `Item` with an Owner `Tag` and an Active `StatusIndicator`, First workspace and a collapsed Advanced of `Select`s; a name already in use is invalid on submit, and the request ends in a success toast that names the organization, or in the danger `Alert` of section H with Try again.
- CreatePurge: a Target band of radio choice cards for the Purge type (the layer is always the cache, so it has no control), an Arguments textarea that follows the type, a warning alert and a bar with Cancel and Purge.
- CreateService: a long create with a small `PageHeader` (Create service, breadcrumb Services / Create service) and five groups of rows, each a `SettingsGroup`, in the same `CreationFrame` as the other forms (page offset, section gap and centred `SaveBar` with Cancel and Save). The groups are General, Delivery settings, Origins, Cache expiration policies and Debug rules; HTTP port 80 is preselected, HTTPS ports are disabled until a protocol with HTTPS is chosen, and the host header is prefilled with `${host}`.
- RequiredFields: Create service after Save on the empty form; Name and Address show "This field is required." until edited.

## Related

- `create/create-wizard`: the same job split into steps.
- `create/create-drawer`: create inside a resource without leaving it.
- `settings/settings-form`: the edit page that reuses these sections.
- `state/state-form-validation`: required and invalid states on submit.
- `view/view-table`: the list whose `Create <object>` button opens this page.
- `SettingsRow`: the field row every section is built from; see `skills/azion-ui-form`.

## Variants

`Default` (primary) · `CreateZone` · `CreateOrganization` · `CreatePurge` · `CreateService` · `RequiredFields`. What each one shows: [create-page/api.md](create-page/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-page`, or read every file on [create-page/code.md](create-page/code.md).
