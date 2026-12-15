# CreatePage (`create/create-page`)

> The page a first-level resource is created on in one screen: its own creation header with no sidebar, a centred form column opening with a small page heading, then stacked sections, each a heading with a Hint over a flush Card of field rows, and a raised commit card centred at the bottom that the form scrolls under, carrying an optional leading slot plus Cancel and the submit Button. The same page covers a resource with a General section, a Tags section (`TagEditor`) and a collapsed Advanced section, and an action whose submit label follows what it does: Save stores the new resource, Purge runs one. A long create such as Create service groups `Item` rows under small headings under the same centred bar. Fields flag required or invalid only after the submit Button is pressed, and each error clears as soon as its field is edited. A failed request shows a danger Alert with Retry; after Create the app replaces the route with the new resource and toasts its name, and Cancel and Back register with the app-wide leave guard (`useLeaveGuard`). CreateZone imports a zone file into a Records section with Remove per row and Discard import, and CreateOrganization picks the organization's marble mark color and shows its owner and first workspace. The Create domain fields are the default content of the page's default slot: another resource passes its own sections there with `values`, `validate` and the copy props (`title`, `description`, `breadcrumb`, `backLabel`, `account`, `errorTitle`), and Save then emits `create`. Built from `PageHeader`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `AppHeader`, `IconButton`, `Breadcrumb`, `Avatar`, `Card`, `Item`, `Field`, `Input`, `Switch`, `RadioGroup` (`variant="card"`), `Textarea`, `Alert`, `MultiSelect`, `NumberInput`, `Select`, `Tag`, `StatusIndicator`, `toast` and `Button`.

- Surface: app
- Source: `blocks/create/create-page/create-page.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-page")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [Field](../../components/field.md), `FieldDescription`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [MultiSelect](../../components/multi-select.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [RadioGroup](../../components/radio-group.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [TagEditor](../../components/tag-editor.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), `use-escape-to-cancel`, `use-file-picker`, `use-leave-guard`, `use-shortcuts`, `utils/focus-invalid`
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

### A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)

`AppHeader` with no sidebar: a small outlined `IconButton` back to the module ("Back to domains"), the `Brand` linking home, a `Breadcrumb` of the module and the page title, and the account `AppHeaderAccount` on the right. The breadcrumb's last item repeats the create button's label exactly.

The brand links to `homeHref` (default `/home`) and the module crumb to `listHref` (default `/domains`); pass the app's own routes so every link lands on a real page. The account avatar emits `account` with the click, so the app opens its account settings.

### B. Page heading — `PageHeader` (required)

`PageHeader size="small"` at the top of the centred single-column form (`layout-column-form-single`, the narrow create measure: one stack of fields), titled with the create label and described in one sentence of what the resource is. Its `title-id` labels the `form`. One section gap separates it from the first band.

### C. Sections — `SettingsGroup`, `Card`, `Item` (required)

Each band is a `SettingsGroup` with a title and a `hint` (the glyph that reveals guidance on hover or focus) over a flush `Card :padded="false"` whose content is an `Item.List` of rows. Required fields go in the first band, General. The last band is Advanced: `collapsible`, `icon="az az-settings"`, closed by default (`v-model:open`), holding only fields the endpoint does not require, that already carry its default and that are not the point of the form.

### D. Field rows — `SettingsRow`, `Field`, `Input` (required)

A `SettingsRow` per field: its title names the field and its description carries the guidance, so the control takes an `aria-label` instead of a separate label. A large `Input` sits right at the fixed cell width; every field row sets `stackable`, so on a phone the control moves under the copy at full width and the description wraps in full. Each required control takes `required` from the first render. A validated control sits in a `Field` inside the row (the row title stays the label, so no `Field.Label`): on submit, an empty required field or a value the endpoint rejects sets the `Field`'s `invalid` and shows a `Field.Error` that says what to enter, and the `Field` ties the message to the control. The `MultiSelect` of HTTP ports reads the `Field` the same way. Editing the field clears its own message. A wide control (textarea, radio choice cards) uses `variant="stacked"` so it takes the full measure below the name.

### E. Switch rows — `Switch` (optional)

On/off settings use `SettingsRow variant="compact"` with a `Switch` hard right at its natural size, named by an `aria-label` that matches the row title, e.g. "Enable DNSSEC". Its description stays one short sentence; a second step goes in the row's `hint` (DNSSEC: "After you enable it, add the key tag and digest to your domain provider.").

### F. Tags — `TagEditor` (optional)

A Tags band between the required fields and Advanced: a padded `Card` holding one `TagEditor` bound with `v-model:tags`, with key suggestions. Submit calls its `validate()` with the other fields, and the values carry only the tags that have a key. Never a comma-separated text field.

### G. Commit bar — `SaveBar`, `Button` (required)

`SaveBar variant="centered"`, a raised card centred at the bottom of the form that stays on screen while the form scrolls under it, at every width. It is the last child of the scrolling region, so the last field always scrolls clear of it. Its `#leading` slot holds what sits at the start, when there is something: an outlined Import `Button` and one muted line on the domain form, nothing on the others. On a phone the muted line hides, so Import keeps its label beside Cancel and Save; the Domain name description already says a paste imports. Its `#actions` slot holds outlined Cancel and the primary submit, both medium `Button`s. The submit is the form's only `type="submit"`. A long create uses the same bar.

### H. Failed request — `Alert` (required)

When the request fails, a danger `Alert` under the page heading, above the first section and scrolled into view, names what failed ("Could not create the domain."), says why, and carries Retry. It stays until the next request ends, and it is mounted again after each one, so a second identical failure is announced again. A failed create is reported only in this `Alert`, never in a toast: the values stay in the form and Retry submits them again.

### I. Leaving with typed work — `useLeaveGuard`, `ConfirmDialog` (required)

Cancel and the header Back both leave the page, so both ask first once the form differs from what it opened with: `useLeaveGuard(() => form)` (`@aziontech/ui/use-leave-guard`) tracks it (with your own fields, the `values` you pass), taking the form as its baseline once mounted, Cancel and Back `await guard.confirmLeave()` before the page emits `cancel`, and one `ConfirmDialog v-bind="guard.dialogProps"` asks "Unsaved changes" with Keep editing and Discard changes. A clean form leaves at once, with no dialog, and the browser's own prompt covers a reload or a tab close while dirty. `useLeaveGuard` registers the form with the app-wide route guard the app installs once with `installLeaveGuard(router)`, so a link, a crumb or the browser Back asks too, with no `onBeforeRouteLeave` in the page. Escape runs the same Cancel path through `useEscapeToCancel(onCancel)`.

### J. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`. `Kbd` hides itself inside a button on a touch screen and greys with a disabled button.

## Data

The block keeps the form as a local draft, validates it and emits `submit` with the values; it sends no request. `CreatePageValues` and `CreatePageProps` are exported from `create-page.vue`. The page owns the request: it sets `loading` while it runs, and on failure sets `error`, which the block shows in a danger `Alert` with Retry under the page heading; on success the page lands on the new domain and toasts its name (After Create).

| Prop                   | Type                        | What it does                                                                                                                        |
| ---------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `defaultValues`        | `Partial<CreatePageValues>` | The values the form starts from: Name and Domain name empty, DNSSEC off, Active on.                                                 |
| `loading`              | `boolean`                   | The create request is in flight; the `fieldset` locks and Save spins.                                                               |
| `error`                | `string`                    | Why the request failed, shown in the danger `Alert` with Retry under the heading.                                                   |
| `labels`               | `CreatePageLabels`          | Copy that replaces the English defaults of `lib/page-copy.ts`, key by key.                                                          |
| `title`, `description` | `string`                    | The heading and the line under it (empty reads Create domain). The title also names the form, the fieldset and the submit shortcut. |
| `breadcrumb`           | `BreadcrumbItemData[]`      | The trail beside the brand: the list, then the page title (left out, the module crumb at `listHref`, then the title).               |
| `backLabel`            | `string`                    | The name of the header Back (empty reads Back to domains).                                                                          |
| `account`              | `string`                    | The signed-in account, the avatar label.                                                                                            |
| `homeHref`, `listHref` | `string`                    | Where the header `Brand` leads (default `/home`) and where the module crumb leads (default `/domains`).                             |
| `errorTitle`           | `string`                    | The title of the failed-request `Alert`.                                                                                            |
| `values`               | `object`                    | With your own fields: the values they edit, which the leave guard watches.                                                          |
| `validate`             | `() => boolean`             | With your own fields: checks and flags them; false stops the submit and focuses the first invalid field.                            |

| Event     | Payload           | When                                                                               |
| --------- | ----------------- | ---------------------------------------------------------------------------------- |
| `submit`  | `(event, values)` | Save on a valid form, and Retry in the error `Alert`; `values` are trimmed.        |
| `create`  | `(event)`         | Save on valid fields of the default slot; the app already holds their `values`.    |
| `cancel`  | `(event)`         | Cancel in the bar or the header Back, once the user confirms leaving a dirty form. |
| `account` | `(event)`         | The account avatar in the header is clicked.                                       |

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
    <SettingsGroup label="General">…</SettingsGroup>
  </template>
</CreatePage>
```

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
  import { useRoute, useRouter } from 'vue-router'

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

## After Create

- **Land on the resource.** On success the page calls `router.replace` to the new resource's page (`/<product>/:id`, its first tab; a versioned resource opens its draft version, `/<product>/:id/versions/:versionId`), inside `leaveWithoutAsking` from `@aziontech/ui/use-leave-guard` so the leave guard does not ask about a form that was just saved. `replace`, so the browser Back never returns to the filled create form. Never `router.back()`.
- **Name it in the toast.** One success toast, `"<name> created."`, raised after the navigation. It carries no Open action: the user is already on the resource.
- **Cancel** goes to the page the flow came from when the list passed it as `?from=` (only a same-origin path that starts with `/` and not `//`), otherwise to the product list; with typed work the leave guard asks first.
- **A failed create stays.** The values stay in the form, the `Alert` names the failure and Retry submits again.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

Each form ends in one create request, sent by the page that renders the block when the form
submits; the block validates and shows the pending and failed states. The variant parts
(`CreatePurgeForm`, `CreateZoneForm`, `CreateServiceForm`, `CreateOrganizationForm`) take the same
`loading` and `error` as the default page and emit `submit` (`event`, `values`, typed by
`CreatePurgeValues`, `CreateZoneValues`, `CreateServiceValues` and `CreateOrganizationValues`) and
`cancel`; the variant files stand in for the request and its toast.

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
- On success, replace the route with the new resource's page and raise one toast that names it (`"<name> created."`, no Open action); on failure, show the danger `Alert` of section H with Retry and keep the values (`skills/azion-ui-errors`). Every submit in this block models the request: Default, CreateZone, CreatePurge, CreateService and CreateOrganization.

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

- **Translate or reword through `labels`:** every string lives in `lib/page-copy.ts`; pass `labels` with any key (`{ createDomain: 'Criar domínio' }`) to replace it. The CreateZone, CreateOrganization, CreatePurge and CreateService forms take the same `labels`.
- **Point the links at your routes:** `home-href` (default `/home`) sets the Home crumb of every form, and `list-href` the module crumb of CreateZone (`/edge-dns`) and CreateService (`/services`); the block links nowhere else.
- **Title and breadcrumb:** the create label, verb first in sentence case, e.g. "Create domain". Identical to the button that opened the page.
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

- Default: the Create domain page at rest (no `defaultValues`, not `loading`); General holds Name and Domain name, Tags holds a `TagEditor` (key and value tags with key suggestions, checked on submit with `validate()`; never a comma-separated text field), Advanced is collapsed, the bar shows Cancel and Save. `loading` locks the form and spins Save, and `error` shows the danger `Alert` of section H with Retry. Importing a zone file belongs to CreateZone, not to this page. With its own sections in the default slot, the same page creates another first-level resource (Your own fields).
- CreateZone: Create zone after a zone file is imported; a Records section lists each imported record (type `Tag`, value, TTL) with a Remove `IconButton` per row and Discard import in the card footer; each removal and the discard confirm in a toast with Undo, which puts the records back. Import in the bar and a paste into Domain name both read a BIND zone file, skip the SOA and nameserver records, fill an empty Name and Domain name from `$ORIGIN`, and confirm in a toast; a file with no records raises an error toast. The list previews the first 50 records with an "and N more" line, and a re-import skips records already listed.
- CreateOrganization: General with Name and a Mark color chosen from six compact `RadioGroup` cards (`variant="card"`, three per row on a phone and one row of six from the small breakpoint) (each color built from semantic tokens: primary, warning, danger, success, info and the text grays, never palette primitives), each an `Avatar` with `pattern="marble"` seeded by the name in that color's `colors`, above an In the header preview drawn the same way, an Owner `Item` with an Owner `Tag` and an Active `StatusIndicator`, First workspace and a collapsed Advanced of `Select`s; a name already in use is invalid on submit, and the request ends in a success toast that names the organization, or in the danger `Alert` of section H with Retry.
- CreatePurge: a Target band of radio choice cards for the Purge type (the layer is always the cache, so it has no control), an Arguments textarea that follows the type, a warning alert and a bar with Cancel and Purge.
- CreateService: a long create with a small `PageHeader` (Create service, breadcrumb Services / Create service) and five groups of rows, each a `SettingsGroup`, in the same `CreationFrame` as the other forms (page offset, section gap and centred `SaveBar` with Cancel and Save).
- RequiredFields: Create service after Save on the empty form; Name and Address show "This field is required." until edited.

## Related

- `create/create-wizard`: the same job split into steps.
- `create/create-drawer`: create inside a resource without leaving it.
- `settings/settings-form`: the edit page that reuses these sections.
- `state/state-form-validation`: required and invalid states on submit.
- `view/view-table`: the list whose `Create <object>` button opens this page.
- `SettingsRow`: the field row every section is built from; see `skills/azion-ui-form`.

## Variants

- `Default` — primary (the files below)
- `CreateZone` — Create zone after importing a zone file: Import sits in the bar's leading slot (pasting a zone file into Domain name does the same), Name and Domain name take the zone origin, and a Records section lists each imported record with its type Tag, value and TTL, a Remove per row and a Discard import action in the card footer. The SOA and the nameservers are never imported; each import and failure confirms in a toast, and each Remove and Discard import in a toast with Undo. The Records section previews the first 50 records with an 'and N more' line, and a re-import skips records already listed.
- `CreateOrganization` — Create organization: General with Name and a Mark picked from six compact RadioGroup card colors (three per row on a phone, one row of six from the small breakpoint) built from semantic tokens, each a marble Avatar seeded by the name, and an In the header preview that follows the name and the color; an Owner row with the signed-in user's Avatar, an Owner Tag and an Active StatusIndicator; First workspace with its name prefilled; and a collapsed Advanced section of Selects. A name already in use is invalid on submit; Save shows its loading state and confirms in a success toast that names the organization, and a failed request shows the danger Alert with Retry under the page title, keeping the values.
- `CreatePurge` — Create purge: a Target section whose wide row chooses the Purge type with RadioGroup choice cards (the purge always evicts from the cache layer, the one layer API v6 offers), an Arguments section whose monospace Textarea follows the chosen type, a warning Alert, and a bar with only Cancel and Purge, which shows its loading state and confirms in a toast; a failed request shows the danger Alert with Retry under the page title, keeping the values.
- `CreateService` — A long create, Create service, under a small PageHeader, in five groups of Item rows (General, Delivery settings, Origins, Cache expiration policies and Debug rules, each under an h2) under the centred commit card with Cancel and Save: Name and Address empty, HTTP port 80 preselected, HTTPS ports disabled until a protocol with HTTPS is chosen, and the host header prefilled with ${host}.
- `RequiredFields` — Create service after Save on the empty form: Name and Address turn invalid with This field is required. under them, and typing into either clears its own error.

Each variant is the same screen in another state: `get_block("create/create-page", { variant })`, or the file under `blocks/create/create-page/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add create/create-page`.

- `blocks/create/create-page/create-page.vue` (`Default`)
- `blocks/create/create-page/domain-validation.ts`
- `blocks/create/create-page/lib/page-copy.ts`
- `blocks/create/create-page/parts/create-domain-fields.vue`
