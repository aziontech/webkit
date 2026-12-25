# CreatePage (`create/create-page`)

> The page a first-level resource is created on in one screen: its own creation header with no sidebar, a centred form column opening with a small page heading, then stacked sections, each a heading with a Hint over a flush Card of field rows, and a raised commit card centred at the bottom that the form scrolls under, carrying an optional leading slot plus Cancel and the submit Button. The same page covers a resource with a General section, a Tags section (`TagEditor`) and a collapsed Advanced section, and an action whose submit label follows what it does: Save stores the new resource, Purge runs one. A long create such as Create service groups `Item` rows under small headings under the same centred bar. Fields flag required or invalid only after the submit Button is pressed, and each error clears as soon as its field is edited. A failed request shows a danger Alert with Try again; after Create the app replaces the route with the new resource and toasts its name, and Cancel and Back register with the app-wide leave guard (`useLeaveGuard`). CreateZone imports a zone file into a Records section with Remove per row and Discard import, and CreateOrganization picks the organization's marble mark color and shows its owner and first workspace. The Create domain fields are the default content of the page's default slot: another resource passes its own sections there with `values`, `validate` and the copy props (`title`, `description`, `breadcrumb`, `backLabel`, `account`, `errorTitle`), and Save then emits `create`. Built from `PageHeader`, `SettingsGroup`, `SettingsRow`, `SaveBar`, `AppHeader`, `IconButton`, `Breadcrumb`, `Avatar`, `Card`, `Item`, `Field`, `Input`, `Switch`, `RadioGroup` (`variant="card"`), `Textarea`, `Alert`, `MultiSelect`, `NumberInput`, `Select`, `Tag`, `StatusIndicator`, `toast` and `Button`.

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

Prop: `defaultValues`, `loading`, `error`, `labels`, `title`, `description`, `breadcrumb`, `backLabel`, `account`, `homeHref`, `listHref`, `errorTitle`, `values`, `validate`.

Event: `submit`, `create`, `cancel`, `account`.

### Your own fields

The Create domain fields (`parts/create-domain-fields.vue`) are the default content of the page's default slot. Another first-level resource reuses the page by passing its own sections in that slot (`#default="{ disabled }"`, where `disabled` is true while `loading`), its reactive `values` for the leave guard, a `validate` that flags its fields, and the copy props; Save then emits `create` instead of `submit`, and the page still owns the header, the heading, the failed-request `Alert`, the leave guard, the shortcuts and the commit bar.

Every prop, event and type, with the go-live code: [create-page/api.md](create-page/api.md#data).

## After Create

- **Land on the resource.** On success the page calls `router.replace` to the new resource's page (`/<product>/:id`, its first tab; a versioned resource opens its draft version, `/<product>/:id/versions/:versionId`), inside `leaveWithoutAsking` from `@aziontech/ui/use-leave-guard` so the leave guard does not ask about a form that was just saved. `replace`, so the browser Back never returns to the filled create form. Never `router.back()`.
- **Name it in the toast.** One success toast, `"<name> created."`, raised after the navigation. It carries no Open action: the user is already on the resource.
- **Cancel** goes to the page the flow came from when the list passed it as `?from=` (only a same-origin path that starts with `/` and not `//`), otherwise to the product list; with typed work the leave guard asks first.
- **A failed create stays.** The values stay in the form, the `Alert` names the failure and Try again submits again.

## Live on API v6

In full on the API page: [create-page/api.md](create-page/api.md#live-on-api-v6).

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
- `CreateOrganization` — Create organization: General with Name and a Mark picked from six compact RadioGroup card colors (three per row on a phone, one row of six from the small breakpoint) built from semantic tokens, each a marble Avatar seeded by the name, and an In the header preview that follows the name and the color; an Owner row with the signed-in user's Avatar, an Owner Tag and an Active StatusIndicator; First workspace with its name prefilled; and a collapsed Advanced section of Selects. A name already in use is invalid on submit; Save shows its loading state and confirms in a success toast that names the organization, and a failed request shows the danger Alert with Try again under the page title, keeping the values.
- `CreatePurge` — Create purge: a Target section whose wide row chooses the Purge type with RadioGroup choice cards (the purge always evicts from the cache layer, the one layer API v6 offers), an Arguments section whose monospace Textarea follows the chosen type, a warning Alert, and a bar with only Cancel and Purge, which shows its loading state and confirms in a toast; a failed request shows the danger Alert with Try again under the page title, keeping the values.
- `CreateService` — A long create, Create service, under a small PageHeader, in five groups of Item rows (General, Delivery settings, Origins, Cache expiration policies and Debug rules, each under an h2) under the centred commit card with Cancel and Save: Name and Address empty, HTTP port 80 preselected, HTTPS ports disabled until a protocol with HTTPS is chosen, and the host header prefilled with ${host}.
- `RequiredFields` — Create service after Save on the empty form: Name and Address turn invalid with This field is required. under them, and typing into either clears its own error.

Each variant is the same screen in another state: `get_block("create/create-page", { variant })`, or the file under `blocks/create/create-page/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-page`, or read every file on [create-page/code.md](create-page/code.md).

- `blocks/create/create-page/create-page.vue` (`Default`)
- `blocks/create/create-page/domain-validation.ts`
- `blocks/create/create-page/lib/page-copy.ts`
- `blocks/create/create-page/parts/create-domain-fields.vue`
