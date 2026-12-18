# CreateDrawer (`create/create-drawer`)

> The right-side form drawer every item created or edited inside a resource opens, such as a domain, a record, an environment, a variable or a rule: a panel header with the title, a muted one-line description and the close button; a disabled-while-saving fieldset of `SettingsGroup` bands, each a heading with a hint glyph over its stacked `Field` components; and one submit button in the footer that reads Add, or Save when the drawer edits, so it never repeats the name of the trigger that opened it; required fields carry the Required marker from the start, an empty submit marks them invalid with a `Field.Error` under each, the button shows its loading state while the save is in flight, a successful save closes the drawer with a toast naming the item, and a failed save keeps the values with a danger Alert and Retry above the footer. Its state resets each time it opens, so the content stays in place while it closes. Add domain opens from under Domains on the resource’s Settings tab, from a domain row menu to edit it, and from Add environment in the resource environment menu. The Environment select lists every environment, says when choosing one connects it to the resource, and ends in a Create environment action row. Choosing Bring my own domain drops the free-domain addon and reveals the Certificate select, preselecting a certificate that already covers the address. Built from `SettingsGroup`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field` (with `InputGroup`), `RadioGroup` (`variant="card"`), `Field` with `Field.Description` and `Field.Error` around `Select`, `NumberInput`, `Input`, `Textarea`, `Link`, `Alert` and `Button`. The same drawer comes in three more shapes, each a variant: ItemRows, an Origins page inside a resource whose Add origin drawer groups `Item` rows in flush `Card`s under `SettingsGroup` headings, like Add domain; NestedDrawer, an Add page drawer on a resource's Custom pages whose Connector select creates the missing connector of that same resource in a second, medium drawer stacked above it and selects it back; and DeploymentSettings, the drawer that creates a Deployment Setting from a Build and deployment settings panel. CreateEnvironment is the Create environment drawer, on its own or stacked above Add domain; FunctionInstance adds, edits or deletes a function instance whose arguments are a `SchemaForm` with a Fields or JSON (`CodeEditor`) `ToggleGroup`. The variants add `PageHeader`, `SettingsRow`, `Card`, `Item`, `Switch`, `Textarea`, `SchemaForm`, `CodeEditor` and `ToggleGroup`.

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

### A. Trigger — `Button` (required)

An outlined medium `Button` where the list lives: under the section on the resource's Settings tab, a heading action, or a row menu entry for edit. Its label is the drawer's title. The footer button reads **Add** (or **Save** when the drawer edits an item, `mode="edit"`), never the trigger's label, so the page's Add domain button and the drawer's submit never share an accessible name.

### B. Drawer frame — `Drawer`, `DrawerContent` (required)

`Drawer` at `size="large"`, the standard drawer, for every shape; only the nested child steps down to `medium`. It portals over the page with an overlay and holds one `form` with an `aria-label` equal to the title. State resets each time the drawer opens, never on close, so the content stays in place while it slides out. Typed work is never lost by accident: `useLeaveGuard(() => form)` from `@aziontech/ui/use-leave-guard` (enabled while the drawer is open, so a route change asks too) takes the form as its baseline on every open (`commit()` after the reset), the `Drawer` is bound with `:open` and `@update:open`, and a dismissal while the form differs from that baseline asks first in a `ConfirmDialog` (`v-bind="guard.dialogProps"`, Unsaved changes) with Keep editing (`guard.keepEditing`, focused) and a danger Discard changes (`guard.discardAndLeave`). A clean form closes at once; a successful save closes without asking. A nested drawer guards its own form the same way. Every form drawer gets this by default: `composables/use-drawer-guard.ts` wraps `useLeaveGuard` (enabled only while the drawer is open and not saving) and returns the guard and the `@update:open` handler, and the primary drawer, the nested form drawer and every drawer in `parts/` that renders `FormDrawer` go through it, so a router navigation away from a dirty drawer asks too; `FormDrawer` itself holds no values and stays presentational.

### C. Panel header — `PanelHeader`, `DrawerTitle` (required)

`DrawerTitle` with the action and object, a muted one-line description under it, and the drawer's own close button on the right. The close button, the overlay, Escape and the footer's Cancel are the dismissal. Each goes through the unsaved-changes guard: it closes at once while the form is untouched, and asks Unsaved changes when the user has typed.

### D. Sections — `PanelBody`, `SettingsGroup` (required)

`PanelBody` holds one `fieldset` disabled while saving, and inside it one wrapper `div` that holds one `SettingsGroup` per topic (a `SettingsGroup` inserted straight into a `fieldset` while text changes inside a container query can lose its layout box in Chromium, so the fields vanish; the wrapper keeps them), each a title with a `hint` glyph rather than a paragraph. Order them by what the user decides first: here Environment, then Domain.

### E. Environment select — `Field`, `Select` (required)

A large `Select` in a required `Field` with its `Field.Label` and a `Field.Description` that the `Field` ties to the trigger by `aria-describedby`; after a failed submit a `Field.Error` takes its place and the `Field` turns `invalid`. The options are every environment, and the panel ends with a Create environment action row (`actionLabel` with `@action` on `Select.Content`). The helper text says where the item answers, and changes to say when picking an environment the resource does not publish to yet connects it.

### F. Domain source — `Field`, `RadioGroup` (required)

Choice cards: a `RadioGroup` with `variant="card"`, one item per option with a title and a description, grouped in a `fieldset` under a `type="label"` `Field.Legend`. Use cards when each option needs a sentence; a plain radio list when it does not.

### G. Domain name — `Field`, `InputGroup` (required)

A `Field` with its label and an `InputGroup` whose addon shows the free platform suffix while the free option is chosen. The field is `required` from the start (the Required marker shows on the label); after an empty submit the `Field` turns `invalid` and a `Field.Error` (`role="alert"`) says so. Every variant renders field errors the same way: `Field.Error` under the control, never a `Field.Description` swapped to an error.

### H. Certificate — `Field`, `Select`, `FieldDescription` (optional)

Shown only for Bring my own domain. The `Select` preselects a certificate that already covers the address and the `FieldDescription` says so; once the user picks one, it stops following the address.

### I. Context alert — `Alert` (optional)

One info `Alert` at the end of the last section for a fact that governs the whole form, such as the address the resource always keeps. It explains; it never repeats a field's helper.

### J. Footer — `PanelFooter`, `Button` (required)

`PanelFooter` with two medium `Button`s at the end (OD-1129-9): an outlined Cancel first, which closes through the unsaved-changes guard and is disabled while the save is in flight, then the primary submit, Add or Save, with `:loading` while the save is in flight.

### K. Certificate import — `SettingsGroup`, `Field`, `Button`, `PanelFooter` (optional)

In the Certificate state the drawer imports a TLS certificate. A `ToggleGroup` picks Server certificate (certificate and private key) or Trusted CA (certificate only), and the section hint follows it. The certificate is a required `Field` with a code-font `Textarea` for the PEM text and an outlined Upload file `Button` beside its label that reads a .pem, .crt or .cer file into the same field and announces the file it loaded. As soon as the text holds a certificate, a details panel reads it in the browser: Issued to, Issued by, Valid from and Expires in a two-column `KeyValueList`, the expiry carrying a `StatusIndicator` (success with the days left, warning within 30 days with a line saying to renew it, danger once expired), and a note when intermediate certificates follow. Text that is not a PEM certificate, an expired certificate and a missing or malformed private key are errors under their fields, shown only after Save, with focus on the first. The private key's description says it is stored encrypted and never shown again. Save closes the drawer and raises a success toast with the expiry date.

### L. Discard guard — `ConfirmDialog` (required)

One `ConfirmDialog v-bind="guard.dialogProps"` from `useLeaveGuard` (through `useDrawerGuard`), with Keep editing (focused) and a danger Discard changes. While the form differs from what it opened with, Escape, an overlay tap and Close open it instead of closing the drawer; a clean form closes at once.

### M. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### N. Nested drawer — `Drawer`, `Select`, `ConfirmDialog`, `Alert` (optional)

The reusable child drawer for a missing item, opened from a `Select` footer option (`Create connector`) inside a large drawer. `parts/nested-form-drawer.vue` is a `medium` drawer over the large one with its own form, Cancel and a primary footer (`submit-label`, Add by default), its own leave guard (`useLeaveGuard` through `useDrawerGuard`, enabled while it is open, so closing it while dirty asks) and its own Keep editing / Discard changes dialog. It takes `v-model:open`, `title`, `description`, `default-values` (copied into its own values on every open, then the guard's baseline), `saving`, `error` and `labels`, and renders the fields in its default slot with `#default="{ values }"`; bind the inputs to `values`. Submit and Retry emit `submit` (event, values): validate them in the handler, keep your field errors beside the slot, then run the request with `saving`, or close it yourself when there is no request. A request that ends with no `error` closes the drawer; a failed one keeps it open with the values and a danger `Alert` with Retry. On save, add the new item to the parent's options and select it in the parent form, which stays open with its own values.

## Data

The block takes its option lists, its starting values and the save state through props and emits the values; it fetches and saves nothing. `CreateDrawerProps`, `CreateDrawerValues`, `CreateDrawerEnvironment` and `CreateDrawerCertificate` are exported from `create-drawer.vue`, and `sample.ts` holds the environments and certificates the block renders when those props are left out.

The variant drawers in `parts/` (AddRecord, Certificate, CreateEnvironment, DeploymentSettings, FunctionInstance) hold to the same contract: `v-model:open`, a `loading` prop for the save in flight (CreateEnvironment adds `environment-loading` and `v-model:environment-open` for its nested drawer, and takes `environments`; FunctionInstance takes `instances`, `functions`, `error` and `saving` in place of `loading`, and emits a `delete` `(event, record)` from each row that the app confirms), and a `submit` event with the form submit event first and the values second (`AddRecordValues`, `DeploymentSettingsValues`, a `FunctionInstanceRecord` whose `id` is empty for a new one; CreateEnvironment also emits `create-environment` with `(event, values)`). FunctionInstance also takes `v-model:edit-key` (the instance open for Edit), emits `edit` with the instance when a row opens it and `retry` after a failed load, and takes `instance-loading` (skeletons hold the form, Save disabled with its reason) and `instance-error`, a message or a typed error that picks its state by status (a danger `Alert` with Retry replaces the form; a 401 or 403 says the person cannot edit the instance and a 404 or 410 that it no longer exists, both without Retry); when `instance-loading` turns false the form fills from `instances`, so fetch an instance the list holds only as a summary before it can be edited, and never let a half-loaded form be saved. They never close themselves after a save or announce it: the app runs the request, closes the drawer, updates its records and shows the success toast; a failure leaves the drawer open with the values kept. The variant files simulate that request for the preview.

| Prop                                           | Type                          | What it does                                                                                                                                        |
| ---------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `environments`                                 | `CreateDrawerEnvironment[]`   | Every environment of the account, listed in the Environment select.                                                                                 |
| `connectedEnvironments`                        | `string[]`                    | The environments the resource already publishes to; picking another one says it connects it.                                                        |
| `certificates`                                 | `CreateDrawerCertificate[]`   | The certificates Bring my own domain can pick; the one covering the address is preselected.                                                         |
| `defaultValues`                                | `Partial<CreateDrawerValues>` | The values the form opens on (the edited domain); every open resets to them.                                                                        |
| `title`                                        | `string`                      | The trigger label, drawer title and form name (`Add domain`).                                                                                       |
| `description`                                  | `string`                      | The muted line under the title.                                                                                                                     |
| `submitLabel`                                  | `string`                      | The footer button label; empty reads Add, or Save when `mode` is `edit`.                                                                            |
| `mode`                                         | `'create' \| 'edit'`          | Whether the drawer adds or edits an item; picks the default footer label. `create` by default.                                                      |
| `open` (`v-model:open`)                        | `boolean`                     | Whether the drawer is open; the page closes it after a successful save.                                                                             |
| `defaultOpen`                                  | `boolean`                     | Opens the drawer on mount.                                                                                                                          |
| `environmentOpen` (`v-model:environment-open`) | `boolean`                     | Set when Create environment is picked; the page opens its Create environment drawer, and an environment it then adds to `environments` is selected. |
| `loading`                                      | `boolean`                     | The save is in flight: the fieldset locks and the footer button spins.                                                                              |
| `error`                                        | `string`                      | Why the save failed, shown in the danger `Alert` with Retry above the footer; the values stay.                                                      |

| Event                    | Payload           | When                                                                                      |
| ------------------------ | ----------------- | ----------------------------------------------------------------------------------------- |
| `submit`                 | `(event, values)` | A valid Add domain, or Retry in the error alert; `values` adds `host`, the full address.  |
| `update:open`            | `(open)`          | The trigger, or Cancel, the close button, the overlay or Escape once the guard allows it. |
| `update:environmentOpen` | `(open)`          | The Create environment action at the foot of the Environment select.                      |

The `trigger` slot replaces the Add button (an environment menu, a row menu) and receives `open` to call.

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import CreateDrawer, { type CreateDrawerSubmission } from './create-drawer.vue'

  const { environments, certificates, connected } = useDomainOptions()
  const { create, pending } = useCreateDomain()
  const open = ref(false)
  const error = ref('')

  const save = async (_event: Event, values: CreateDrawerSubmission) => {
    error.value = ''
    try {
      await create(values)
      open.value = false
      toast.success(`${values.host} added.`)
    } catch {
      error.value = `${values.host} wasn't added. The request timed out; your values are kept.`
    }
  }
</script>

<template>
  <CreateDrawer
    v-model:open="open"
    :environments="environments"
    :connected-environments="connected"
    :certificates="certificates"
    :loading="pending"
    :error="error"
    @submit="save"
  />
</template>
```

Then delete the `sample.ts` import of `create-drawer.vue`.

## The list it adds to

The drawer never lists the items it creates: the list lives on the screen the drawer opens over, and the drawer only adds or edits one row of it. Pair it with the list block that holds the item:

- A version child or a resource's item (a domain, an origin, a record, a variable): `view/view-table` on the tab, a flush `Card` with a `DataTable`. Its heading action opens this drawer (`mode="create"`); a row's menu holds Edit, which opens the same drawer with `default-values` set to the row and `mode="edit"`, and Delete, which asks in a `ConfirmDialog` that names the item and what deleting it does, commits with `Delete <object>` (Delete origin) and removes the row with a toast "<name> deleted.". After a save the app updates the list's rows and closes the drawer.
- An ordered program of rules: `view/view-rule-list` with `edit/edit-rule-builder` as its drawer (the EditRule state of that block).

## Do

- Open on a blank form every time, or on the edited item's values, and clear every error on open.
- Lock the `fieldset` and pass `:disabled` to every control from the same flag while saving; release it on success and on failure.
- Validate on submit only: a required field shows the Required marker from the start, and turns `invalid` with a `Field.Error` only after Save is pressed with it empty.
- Close the drawer on success and show the new item in the list behind it, with a toast that names it (every variant does).
- On a failed save keep the drawer open with the values, release the fieldset and show a danger `Alert` with Retry above the footer (SaveError).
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

- **Translate or reword through `labels`:** every string lives in `lib/drawer-copy.ts`; pass `labels` with any key (`{ title: 'Adicionar domínio' }`) to replace it. Every part of the block (the record, certificate, environment, deployment settings, function instance, origins and custom pages drawers, and the nested form drawer) takes the same `labels`.
- **Trigger and title:** one string, `Add <object>` inside a resource, e.g. "Add domain"; editing keeps the verb the row menu used ("Edit domain").
- **Commit:** "Add" when the drawer creates, "Save" when it edits; never the trigger's full label, so two controls never share one accessible name.
- **Delete:** the confirm names the item and what deleting it does ("resize-product-images stops running on this resource. The function itself is kept."), commits with `Delete <object>` and ends in a toast "resize-product-images deleted.".
- **Description:** one or two muted sentences with a period under the title, e.g. "A domain is what puts an environment on this resource. Say where it answers, and name the address."
- **Section hints:** one sentence on what the section decides, e.g. "Where the domain answers."
- **Options:** labels name the choice, descriptions one sentence, e.g. "Use your own DNS and point it to this resource."
- **Helper text:** states the consequence of the current value, e.g. "Production publishes with the Deployment Settings set to Single."
- **Required:** "This field is required."
- **Create option:** `Create <object>` at the foot of the select, e.g. "Create environment".
- Follow `skills/azion-ui-microcopy` and `skills/azion-ui-errors`: sentence case, no em dash, no "please", select rather than pick.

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
- SaveError: Add domain after a failed save (`error` set, `defaultOpen`, `defaultValues`): the drawer stays open with acme-store and Production kept, the fieldset released, and a danger Alert with Retry above the footer.
- FunctionInstance: Add function instance (or Edit from a row) with a Function `Select` over `functions`, a Name, and the arguments as a `SchemaForm` built from the chosen function's args schema (its JSON schema `properties`) with a Fields or JSON `ToggleGroup`; a function with no schema properties shows the JSON `CodeEditor` only. The JSON editor marks a parse error, and required arguments are flagged only after submit. `error` keeps the drawer open with a danger `Alert` and Retry. Each row has Edit and Delete; the variant confirms Delete in a `ConfirmDialog` before it removes the row. The sample functions render only when `functions` is left out.
- InstanceLoading: Edit function instance while the instance loads (`edit-key`, `instance-loading`): skeletons in a busy status region hold the form and Save is disabled with its reason.
- InstanceError: the same drawer after the load failed (`instance-error`): a danger Alert with Retry replaces the form; Retry emits `retry`, and the form fills from `instances` once loading ends. A typed error with status 401 or 403 shows that the person cannot edit the instance, and 404 or 410 that it no longer exists, both in a bordered `EmptyState` without Retry.

## Related

- `view/view-table`: the list a create drawer usually opens over.
- `detail/detail-resource`: where Add actions on a resource's tabs open this drawer.
- `create/create-page`: the page a first-level resource creates on instead.
- `create/create-deploy-drawer`: the drawer that deploys rather than creates.
- `state/state-form-validation`: the submit-time validation this drawer follows.
- `SettingsGroup`: the band each section is built from; see `skills/azion-ui-form` for fields and validation.

## Variants

- `Default` — primary (the files below)
- `AddEnvironment` — The same form opened from Add environment in the resource environment menu, titled and saved as Add environment.
- `EditDomain` — Edit from a domain row menu: the drawer opens on www.example.com as a domain of its own with `mode="edit"`, so the Certificate select shows with example.com wildcard and the footer reads Save.
- `AddRecord` — Closed until Add record opens it, here as a DNS zone renders it: Name with the zone as an addon, Record type, TTL, Value with the placeholder and helper of the selected type, and Description under Settings; Policy type under Policy, with Weight appearing only for the weighted policy. Save on an empty form flags Name and Value as required.
- `ItemRows` — An in-context add whose body is the settings layout: an Origins page inside the storefront resource whose heading action opens a large right-side drawer, and inside it section-titled groups of `Item` rows, each a small heading over a flush `Card`, saved together by the one Add origin in the footer. An origin lives inside its resource, so it adds in a drawer; a first-level resource such as a service creates on a page instead. General, Connection and Options are the sections. The drawer clears its fields and errors each time it opens, so its content stays in place while it closes. Name and Protocol flag only after Add origin is pressed. Built from `PageHeader`, `SettingsRow`, `Button`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Input`, `Select`, `Switch` and `FieldError`. The page is a page body for ConsoleLayout.
- `NestedDrawer` — A create drawer whose select needs another item of the same resource that may not exist yet: the Custom pages page of the storefront resource opens a large Add page drawer, and the Create connector action row pinned to the foot of its Connector select opens `parts/nested-form-drawer.vue`, a reusable medium drawer stacked above it with its own form, footer, leave guard and Keep editing / Discard changes dialog. Page and connector both live inside the resource, so both create in drawers; a first-level resource such as a service is never created this way, it creates on a page. Saving the child closes it and selects the new connector back into the page; with `saving` set, Create spins first, and an `error` keeps the child open with Retry. Each drawer is its own scoped save, and each clears its fields and errors when it opens, so its content stays in place while it closes. Built from `PageHeader`, `SettingsGroup`, `SettingsRow`, `Button`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Input`, `Select`, `FieldError` and `Alert`. The page is a page body for ConsoleLayout.
- `DeploymentSettings` — The drawer that creates a Deployment Setting, opened from the Create deployment settings heading action of a Build and deployment settings panel. A form drawer with the title and its description, a General section with the required Name, an optional Description and the Active switch, and a Routing and policy section with the Strict or Flexible binding policy, the Single or Versioned deployment version policy and the Share across services switch, then a submit footer. The form resets every time the drawer opens, never on close, and Name only reads as required once the form is submitted empty. Built from `SettingsGroup`, `Drawer`, the `Panel` parts, `Field` with `Input`, `Textarea` and `Switch` choice cards, `RadioGroup`, `Field.Legend`, `FieldError`, `Hint` and `Button`.
- `Certificate` — Create certificate: a Server certificate or Trusted CA `ToggleGroup`, a PEM `Textarea` with Upload file, a details panel read from the pasted certificate (issued to, issued by, valid from, and the expiry with a `StatusIndicator` that warns within 30 days and blocks an expired one) and, for a server certificate, the private key; opened with a sample certificate pasted and the key empty.
- `CreateEnvironment` — Create environment: Name, Description, a Deployment policy and a Robots policy Select whose helpers say what each choice does, an IP allowlist Switch that reveals a Textarea of IPv4 addresses and CIDR ranges checked on submit, and a Branch tracking Switch that reveals the match Mode and the Branch match. It opens on its own at large size, or stacked at medium size above Add domain from the Environment select's Create environment option, and the new environment comes back selected.
- `FunctionInstance` — Add or edit a function instance from a resource's instance list: a Function Select and a Name, then the function's arguments as a `SchemaForm` built from the schema it declares, with a Fields or JSON `ToggleGroup`; the JSON view is a `CodeEditor` whose edits update the fields and whose parse errors show as markers. Required arguments show their messages only after submit, and changing the function clears the arguments. A function with no schema properties takes JSON only. The drawer is controlled (`functions`, `saving`, `error` with Retry), and each row's Delete emits `delete`, confirmed here in a `ConfirmDialog` that names the instance and what deleting it does, with a danger Delete function instance and a toast naming it once deleted.
- `InstanceLoading` — Edit function instance while the instance's arguments load (`instance-loading` with `edit-key`): the title and footer stay, a busy `status` region of `Skeleton`s shaped like the General and Arguments groups holds the form, and Save is disabled with its reason, so nothing half-loaded can be sent.
- `InstanceError` — Edit function instance after the instance failed to load (`instance-error`): a danger `Alert` titled Couldn't load resize-product-images with the reason and Retry replaces the form, Save stays disabled with its reason, and Retry emits `retry` with the instance; once the app clears the error and loading ends, the form fills from `instances`. A typed error picks the state by status: 401 or 403 says the person cannot edit it, 404 or 410 that it no longer exists, both without Retry.
- `SaveError` — Add domain after a failed save: the drawer stays open with acme-store and Production kept, the fieldset released, and a danger `Alert` above the footer says the domain was not added, with Retry.

Each variant is the same screen in another state: `get_block("create/create-drawer", { variant })`, or the file under `blocks/create/create-drawer/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add create/create-drawer`.

- `blocks/create/create-drawer/create-drawer.vue` (`Default`)
- `blocks/create/create-drawer/sample.ts`
- `blocks/create/create-drawer/composables/use-drawer-guard.ts`
- `blocks/create/create-drawer/lib/certificate-match.ts`
- `blocks/create/create-drawer/lib/drawer-copy.ts`
- `blocks/create/create-drawer/lib/function-instance.ts`
- `blocks/create/create-drawer/parts/custom-pages-page.vue`
- `blocks/create/create-drawer/parts/form-drawer.vue`
- `blocks/create/create-drawer/parts/nested-form-drawer.vue`
- `blocks/create/create-drawer/parts/submit-button.vue`
- `blocks/create/create-drawer/parts/unsaved-changes-dialog.vue`
