# CreateDrawer (`create/create-drawer`)

> The right-side form drawer every item created or edited inside a resource opens, such as a domain, a record, an environment, a variable or a rule: a panel header with the title, a muted one-line description and the close button; a disabled-while-saving fieldset of `SettingsGroup` bands, each a heading with a hint glyph over its stacked `Field` components; and one submit button in the footer that reads Add, or Save when the drawer edits, so it never repeats the name of the trigger that opened it; required fields carry the Required marker from the start, an empty submit marks them invalid with a `Field.Error` under each, the button shows its loading state while the save is in flight, a successful save closes the drawer with a toast naming the item, and a failed save keeps the values with a danger Alert and Try again above the footer. Its state resets each time it opens, so the content stays in place while it closes. Add domain opens from under Domains on the resource’s Settings tab, from a domain row menu to edit it, and from Add environment in the resource environment menu. The Environment select lists every environment, says when choosing one connects it to the resource, and ends in a Create environment action row. Choosing Bring my own domain drops the free-domain addon and reveals the Certificate select, preselecting a certificate that already covers the address. Built from `SettingsGroup`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field` (with `InputGroup`), `RadioGroup` (`variant="card"`), `Field` with `Field.Description` and `Field.Error` around `Select`, `NumberInput`, `Input`, `Textarea`, `Link`, `Alert` and `Button`. The same drawer comes in three more shapes, each a variant: ItemRows, an Origins page inside a resource whose Add origin drawer groups `Item` rows in flush `Card`s under `SettingsGroup` headings, like Add domain; NestedDrawer, an Add page drawer on a resource's Custom pages whose Connector select creates the missing connector of that same resource in a second, medium drawer stacked above it and selects it back; and DeploymentSettings, the drawer that creates a Deployment Setting from a Build and deployment settings panel. CreateEnvironment is the Create environment drawer, on its own or stacked above Add domain; FunctionInstance adds, edits or deletes a function instance whose arguments are a `SchemaForm` with a Fields or JSON (`CodeEditor`) `ToggleGroup`. The variants add `PageHeader`, `SettingsRow`, `Card`, `Item`, `Switch`, `Textarea`, `SchemaForm`, `CodeEditor` and `ToggleGroup`.

- Surface: app
- Source: `blocks/create/create-drawer/create-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-drawer")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, `DropdownMenuGroup`, `DropdownMenuItem`, `DropdownMenuRoot`, `DropdownMenuTrigger`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [RadioGroup](../../components/radio-group.md), [SchemaForm](../../components/schema-form.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`, `utils/pem`, `utils/resource-error`
- Skills: `azion-ui-create-surface`, `azion-ui-navigation`, `azion-ui-form`, `azion-ui-errors`

## Asked as

create domain; add domain; create domain form; add domain drawer; edit domain; new domain; create drawer; custom domain; criar domínio; adicionar domínio; novo domínio; create in drawer; add record; add environment; criar em gaveta; form drawer; side drawer form; add item drawer; edit drawer; dns record form; nested resource form; gaveta de formulário; adicionar registro; formulário lateral; add origin drawer; form in drawer; formulário em gaveta; nested drawer; stacked drawers; drawer on drawer; create related item; create option in select; child form; gaveta aninhada; gavetas empilhadas; criar item relacionado; add page; create connector in drawer; build and deployment; build deployment settings; deployment settings; deployment defaults; deploy configuration; workload deployment defaults; build settings; configurações de build; configurações de deploy; implantação; create deployment settings; deployment settings drawer; criar configuração de deploy; certificate; upload certificate; tls certificate; pem; certificate expiry; certificado; importar certificado; certificado tls; create environment; environment form; ip allowlist; branch tracking; function instance; function arguments; schema form in drawer; criar ambiente; instância de função; edit loading; load error in drawer; carregando instância

The right-side drawer that adds or edits something that only exists inside another resource: a domain, a DNS record, an environment, a variable, a rule. The user is working on the resource behind it and must keep it in view, so the form slides over the page instead of replacing it. They fill a few sections, press the one commit button and land back where they were, with the new item in the list. The drawer opens over a console page: ItemRows and NestedDrawer draw that page as a page body for `ConsoleLayout` (the layout owns the rail, the header and the `main`).

## When to use

- The item belongs to a resource that is already open (a domain on a workload, a record in a zone, a rule, an origin or a custom page item on a resource), per the surface rule in `skills/azion-ui-create-surface`.
- Editing that same item from its row menu; the drawer opens on its values and saves them.
- A first-level tuple normally created in bulk, such as variables, the one exception the surface rule allows.
- A select needs another item of the same resource that may not exist yet, such as the connector a custom page item is fetched from: the NestedDrawer shape creates it in a second drawer (`parts/nested-form-drawer.vue`) and selects it back.
- A form needs a resource that does not exist yet, first-level ones included, such as the digital certificate of a workload being created: offer `Create certificate` in the field, and the drawer holds that resource's own create form (`large` over a page, `medium` over a drawer) and selects it back. The reader never leaves the form to create it.

## When not to use

- A resource the sidebar routes to: create it on a page with `create/create-page`, or `create/create-wizard` when it needs several pages.
- A blocking yes or no question, or a destructive guard: use `edit/edit-delete-dialog`.
- Deploying what exists: use `create/create-deploy-drawer`, which commits a deployment rather than a record.
- Binding a whole resource that may be reused or created in a create flow: use `create/create-resource-picker`.
- A missing resource whose creation takes several steps, such as a project imported from a repository: open its create page in a new tab and give the field a `Refresh` option.
- Editing the settings of the resource itself: use `edit/edit-resource`.

## Building blocks

- A. Trigger — `Button` (required)
- B. Drawer frame — `Drawer`, `DrawerContent` (required)
- C. Panel header — `PanelHeader`, `DrawerTitle` (required)
- D. Sections — `PanelBody`, `SettingsGroup` (required)
- E. Environment select — `Field`, `Select` (required)
- F. Domain source — `Field`, `RadioGroup` (required)
- G. Domain name — `Field`, `InputGroup` (required)
- H. Certificate — `Field`, `Select`, `FieldDescription` (optional)
- I. Context alert — `Alert` (optional)
- J. Footer — `PanelFooter`, `Button` (required)
- K. Certificate import — `SettingsGroup`, `Field`, `Button`, `PanelFooter` (optional)
- L. Discard guard — `ConfirmDialog` (required)
- M. Shortcut keycap — `Kbd` (optional)
- N. Nested drawer — `Drawer`, `Select`, `ConfirmDialog`, `Alert` (optional)

What each part takes: [create-drawer/api.md](create-drawer/api.md#building-blocks).

## Data

The block takes its option lists, its starting values and the save state through props and emits the values; it fetches and saves nothing. `CreateDrawerProps`, `CreateDrawerValues`, `CreateDrawerEnvironment` and `CreateDrawerCertificate` are exported from `create-drawer.vue`, and `sample.ts` holds the environments and certificates the block renders when those props are left out.

The variant drawers in `parts/` (AddRecord, Certificate, CreateEnvironment, DeploymentSettings, FunctionInstance) hold to the same contract: `v-model:open`, a `loading` prop for the save in flight (CreateEnvironment adds `environment-loading` and `v-model:environment-open` for its nested drawer, and takes `environments`; FunctionInstance takes `instances`, `functions`, `error` and `saving` in place of `loading`, and emits a `delete` `(event, record)` from each row that the app confirms), and a `submit` event with the form submit event first and the values second (`AddRecordValues`, `DeploymentSettingsValues`, a `FunctionInstanceRecord` whose `id` is empty for a new one; CreateEnvironment also emits `create-environment` with `(event, values)`). FunctionInstance also takes `v-model:edit-key` (the instance open for Edit), emits `edit` with the instance when a row opens it and `retry` after a failed load, and takes `instance-loading` (skeletons hold the form, Save disabled with its reason) and `instance-error`, a message or a typed error that picks its state by status (a danger `Alert` with Try again replaces the form; a 401 or 403 says the person cannot edit the instance and a 404 or 410 that it no longer exists, both without Try again); when `instance-loading` turns false the form fills from `instances`, so fetch an instance the list holds only as a summary before it can be edited, and never let a half-loaded form be saved. They never close themselves after a save or announce it: the app runs the request, closes the drawer, updates its records and shows the success toast; a failure leaves the drawer open with the values kept. The variant files simulate that request for the preview.

Prop: `environments`, `connectedEnvironments`, `certificates`, `defaultValues`, `title`, `description`, `submitLabel`, `mode`, `open` (`v-model:open`), `defaultOpen`, `environmentOpen` (`v-model:environment-open`), `loading`, `error`.

Event: `submit`, `update:open`, `update:environmentOpen`.

The `trigger` slot replaces the Add button (an environment menu, a row menu) and receives `open` to call.

Every prop, event and type, with the go-live code: [create-drawer/api.md](create-drawer/api.md#data).

## The list it adds to

The drawer never lists the items it creates: the list lives on the screen the drawer opens over, and the drawer only adds or edits one row of it. Pair it with the list block that holds the item:

- A version child or a resource's item (a domain, an origin, a record, a variable): `view/view-table` on the tab, a flush `Card` with a `DataTable`. Its heading action opens this drawer (`mode="create"`); a row's menu holds Edit, which opens the same drawer with `default-values` set to the row and `mode="edit"`, and Delete, which asks in a `ConfirmDialog` that names the item and what deleting it does, commits with `Delete <object>` (Delete origin) and removes the row with a toast "<name> deleted.". After a save the app updates the list's rows and closes the drawer.
- An ordered program of rules: `view/view-rule-list` with `edit/edit-rule-builder` as its drawer (the EditRule state of that block).

## Do

- Open on a blank form every time, or on the edited item's values, and clear every error on open.
- Lock the `fieldset` and pass `:disabled` to every control from the same flag while saving; release it on success and on failure.
- Validate on submit only: a required field shows the Required marker from the start, and turns `invalid` with a `Field.Error` only after Save is pressed with it empty.
- Close the drawer on success and show the new item in the list behind it, with a toast that names it (every variant does).
- On a failed save keep the drawer open with the values, release the fieldset and show a danger `Alert` with Try again above the footer (SaveError).
- Stack a second, medium drawer for a missing item of the same resource, such as a connector for a custom page item, through `parts/nested-form-drawer.vue`, and select the new one back into the parent.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't create in a dialog, or open a page for an item that lives inside a resource.
- Don't leave Cancel out of the footer, and don't put it after the commit button.
- Don't flag fields while the user is still typing, or colour a required field before a failed submit.
- Don't hide a required field inside a collapsed section.
- Don't reset the form on close; the content would jump while the drawer slides out.
- Don't deploy or publish as a side effect of Save.

## Copy

In full on the API page: [create-drawer/api.md](create-drawer/api.md#copy).

## Accessibility

- The drawer traps focus while open, moves it to the first field on open and returns it to the trigger on close.
- **⌘ Enter submits the drawer (`Ctrl Enter` off Apple).** `useShortcuts` binds `meta+enter` to the drawer form's `requestSubmit()`, with the form as the shortcut's element, so with two drawers stacked only the top one submits. It stays inert while saving; the submit button carries `aria-keyshortcuts` and an `aria-hidden` `Kbd`, and the `?` dialog lists the action under Drawer.
- The `form` has an `aria-label` that matches the title; `DrawerTitle` names the dialog.
- Every select trigger is described by its `Field.Description` (or its `Field.Error`) through the `Field`, so the consequence is read with the value.
- Required fields carry the Required marker from the start; an error is a `Field.Error` with `role="alert"` and the control is `aria-invalid`.
- The choice cards are a radio group named by the Domain source label; each card's title and description are the radio's name and description.
- The loading button keeps its label and announces the busy state; the disabled `fieldset` keeps keyboard users out of the form while saving.
- Escape, Cancel, the close button and the overlay all dismiss; none of them submit. With typed input they open the Unsaved changes `alertdialog` first, focused on Keep editing; Escape there closes only the alert and the drawer keeps the form.

## States

- Default: Add domain opened from the resource's Settings tab, blank, on the free domain option; `loading` spins the button while the page saves.
- AddEnvironment: the same form opened from the environment menu (the `trigger` slot), titled and saved as Add environment (`title`).
- EditDomain: opened from a domain row menu on www.example.com (`defaultValues`, `title`, `mode="edit"`, so the footer reads Save), with the Certificate select showing the covering wildcard.
- AddRecord: the DNS zone record form; Name and Value carry the Required marker from the start and turn invalid only after an empty Add record.
- ItemRows: Add origin on the Origins page of the storefront resource, a large drawer whose sections are `SettingsGroup` headings over `Item` rows in flush cards, saved together by one Add.
- NestedDrawer: Add page on the storefront resource's Custom pages, with a Connector select whose Create connector footer option opens `NestedFormDrawer`, a second, medium drawer with Name and Address under a General heading; Create adds the connector, closes the child and selects it back into the page.
- DeploymentSettings: the drawer that creates a Deployment Setting, with General and Routing and policy sections.
- Certificate: Create certificate opened with shop.example.com pasted as a server certificate: the details panel reads Issued to shop.example.com, Issued by Example Test CA and the expiry with the days left; the private key is empty, so Save flags it.
- CreateEnvironment: Create environment with General, Settings, Protection and Branch tracking sections; the IP allowlist and Branch tracking switches each reveal their fields, a duplicate name or an invalid address is flagged only after Create environment. Opened from Add domain's Environment select it stacks at medium size above that drawer and selects the new environment back.
- SaveError: Add domain after a failed save (`error` set, `defaultOpen`, `defaultValues`): the drawer stays open with acme-store and Production kept, the fieldset released, and a danger Alert with Try again above the footer.
- FunctionInstance: Add function instance (or Edit from a row) with a Function `Select` over `functions`, a Name, and the arguments as a `SchemaForm` built from the chosen function's args schema (its JSON schema `properties`) with a Fields or JSON `ToggleGroup`; a function with no schema properties shows the JSON `CodeEditor` only. The JSON editor marks a parse error, and required arguments are flagged only after submit. `error` keeps the drawer open with a danger `Alert` and Try again. Each row has Edit and Delete; the variant confirms Delete in a `ConfirmDialog` before it removes the row. The sample functions render only when `functions` is left out.
- InstanceLoading: Edit function instance while the instance loads (`edit-key`, `instance-loading`): skeletons in a busy status region hold the form and Save is disabled with its reason.
- InstanceError: the same drawer after the load failed (`instance-error`): a danger Alert with Try again replaces the form; Try again emits `retry`, and the form fills from `instances` once loading ends. A typed error with status 401 or 403 shows that the person cannot edit the instance, and 404 or 410 that it no longer exists, both in a bordered `EmptyState` without Try again.

## Related

- `view/view-table`: the list a create drawer usually opens over.
- `detail/detail-resource`: where Add actions on a resource's tabs open this drawer.
- `create/create-page`: the page a first-level resource creates on instead.
- `create/create-deploy-drawer`: the drawer that deploys rather than creates.
- `state/state-form-validation`: the submit-time validation this drawer follows.
- `SettingsGroup`: the band each section is built from; see `skills/azion-ui-form` for fields and validation.

## Variants

`Default` (primary) · `AddEnvironment` · `EditDomain` · `AddRecord` · `ItemRows` · `NestedDrawer` · `DeploymentSettings` · `Certificate` · `CreateEnvironment` · `FunctionInstance` · `InstanceLoading` · `InstanceError` · `SaveError`. What each one shows: [create-drawer/api.md](create-drawer/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-drawer`, or read every file on [create-drawer/code.md](create-drawer/code.md).
