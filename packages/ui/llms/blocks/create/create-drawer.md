# CreateDrawer (`create/create-drawer`)

> The right-side form drawer every item created or edited inside a resource opens, such as a domain, a record, an environment, a variable or a rule: a panel header with the title, a muted one-line description and the close button; a disabled-while-saving fieldset of `SettingsGroup` bands, each a heading with a hint glyph over its stacked `Field` components; and one submit button in the footer; required fields carry the Required marker from the start, an empty submit marks them invalid with a `Field.Error` under each, the button shows its loading state while the save is in flight, a successful save closes the drawer with a toast naming the item, and a failed save keeps the values with a danger Alert and Retry above the footer. Its state resets each time it opens, so the content stays in place while it closes. Add domain opens from under Domains on the resource’s Settings tab, from a domain row menu to edit it, and from Add environment in the resource environment menu. The Environment select lists every environment, says when choosing one connects it to the resource, and ends in a Create environment option. Choosing Bring my own domain drops the free-domain addon and reveals the Certificate select, preselecting a certificate that already covers the address. Built from `SettingsGroup`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field` (with `InputGroup`), `RadioGroup` (`variant="card"`), `Field` with `Field.Description` and `Field.Error` around `Select`, `NumberInput`, `Input`, `Textarea`, `Link`, `Alert` and `Button`. The same drawer comes in three more shapes, each a variant: ItemRows, an Origins page inside a resource whose Add origin drawer groups `Item` rows under section-titled flush `Card`s; NestedDrawer, an Add rule drawer on a resource's Rules Engine whose Origin select creates the missing origin of that same resource in a second, medium drawer stacked above it and selects it back; and DeploymentSettings, the drawer that creates a Deployment Setting from a Build and deployment settings panel. CreateEnvironment is the Create environment drawer, on its own or stacked above Add domain; FunctionInstance adds or edits a function instance whose arguments are a `SchemaForm` with a Fields or JSON (`CodeEditor`) `ToggleGroup`. The variants add `PageHeader`, `SettingsRow`, `Card`, `Item`, `Switch`, `Textarea`, `SchemaForm`, `CodeEditor` and `ToggleGroup`.

- Surface: app
- Source: `blocks/create/create-drawer/create-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-drawer")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, `DropdownMenuGroup`, `DropdownMenuItem`, `DropdownMenuRoot`, `DropdownMenuTrigger`, [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [InputGroup](../../components/input-group.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [RadioGroup](../../components/radio-group.md), [SchemaForm](../../components/schema-form.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-create-surface`, `azion-ui-navigation`, `azion-ui-form`, `azion-ui-errors`

## Asked as

create domain; add domain; create domain form; add domain drawer; edit domain; new domain; create drawer; custom domain; criar domínio; adicionar domínio; novo domínio; create in drawer; add record; add environment; criar em gaveta; form drawer; side drawer form; add item drawer; edit drawer; dns record form; nested resource form; gaveta de formulário; adicionar registro; formulário lateral; add origin drawer; form in drawer; formulário em gaveta; nested drawer; stacked drawers; drawer on drawer; create related item; create option in select; child form; gaveta aninhada; gavetas empilhadas; criar item relacionado; add rule; create origin in drawer; build and deployment; build deployment settings; deployment settings; deployment defaults; deploy configuration; workload deployment defaults; build settings; configurações de build; configurações de deploy; implantação; create deployment settings; deployment settings drawer; criar configuração de deploy; certificate; upload certificate; tls certificate; pem; certificate expiry; certificado; importar certificado; certificado tls; create environment; environment form; ip allowlist; branch tracking; function instance; function arguments; schema form in drawer; criar ambiente; instância de função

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

`PanelBody` holds one `fieldset` disabled while saving, and inside it one `SettingsGroup` per topic, each a title with a `hint` glyph rather than a paragraph. Order them by what the user decides first: here Environment, then Domain.

### E. Environment select — `Field`, `Select` (required)

A large `Select` in a required `Field` with its `Field.Label` and a `Field.Description` that the `Field` ties to the trigger by `aria-describedby`; after a failed submit a `Field.Error` takes its place and the `Field` turns `invalid`. The options are every environment, and the panel ends with a Create environment option. The helper text says where the item answers, and changes to say when picking an environment the resource does not publish to yet connects it.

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

One `ConfirmDialog v-bind="guard.dialogProps"` from `useUnsavedChanges`, with Keep editing (focused) and a danger Discard changes. While the form differs from what it opened with, Escape, an overlay tap and Close open it instead of closing the drawer; a clean form closes at once.

### M. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### N. Nested drawer — `Drawer`, `Select`, `ConfirmDialog`, `Alert` (optional)

The reusable child drawer for a missing item, opened from a `Select` footer option (`Create connector`) inside a large drawer. It is a `medium` drawer over the large one with its own form, Cancel and a primary footer (`submit-label`, Add by default), its own leave guard (`useLeaveGuard` through `useDrawerGuard`, enabled while it is open, so closing it while dirty asks) and its own Keep editing / Discard changes dialog. It takes `v-model:open`, `title`, `description`, `default-values` (copied into its own values on every open, then the guard's baseline), `saving` and `error`, and renders the fields in its default slot with `#default="{ values }"`; bind the inputs to `values`. Submit and Retry emit `submit` (event, values): validate them in the handler, keep your field errors beside the slot, then run the request with `saving`. A request that ends with no `error` closes the drawer; a failed one keeps it open with the values and a danger `Alert` with Retry. On save, add the new item to the parent's options and select it in the parent form, which stays open with its own values.

## Data

The block takes its option lists, its starting values and the save state through props and emits the values; it fetches and saves nothing. `CreateDrawerProps`, `CreateDrawerValues`, `CreateDrawerEnvironment` and `CreateDrawerCertificate` are exported from `create-drawer.vue`, and `sample.ts` holds the environments and certificates the block renders when those props are left out.

The variant drawers in `parts/` (AddRecord, Certificate, CreateEnvironment, DeploymentSettings, FunctionInstance) hold to the same contract: `v-model:open`, a `loading` prop for the save in flight (CreateEnvironment adds `environment-loading` and `v-model:environment-open` for its nested drawer, and takes `environments`; FunctionInstance takes `instances`, `functions`, `error` and `saving` in place of `loading`, emits `submit` as `(event, record)` and a `delete` `(event, record)` from each row that the app confirms), and a `submit` event with the values (`AddRecordValues`, `DeploymentSettingsValues`, a `FunctionInstanceRecord` whose `id` is empty for a new one; CreateEnvironment also emits `create-environment`). They never close themselves after a save or announce it: the app runs the request, closes the drawer, updates its records and shows the success toast; a failure leaves the drawer open with the values kept. The variant files simulate that request for the preview.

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
| `update:environmentOpen` | `(open)`          | The Create environment option at the foot of the Environment select.                      |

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

- A version child or a resource's item (a domain, an origin, a record, a variable): `view/view-table` on the tab, a flush `Card` with a `DataTable`. Its heading action opens this drawer (`mode="create"`); a row's menu holds Edit, which opens the same drawer with `default-values` set to the row and `mode="edit"`, and Remove, which asks in a `ConfirmDialog` whose confirm names the item (Remove origin) and removes the row with a toast. After a save the app updates the list's rows and closes the drawer.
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

- **Trigger and title:** one string, `Add <Product Module>` inside a resource, e.g. "Add domain"; editing keeps the verb the row menu used ("Edit domain").
- **Commit:** "Add" when the drawer creates, "Save" when it edits; never the trigger's full label, so two controls never share one accessible name.
- **Description:** one or two muted sentences with a period under the title, e.g. "A domain is what puts an environment on this resource. Say where it answers, and name the address."
- **Section hints:** one sentence on what the section decides, e.g. "Where the domain answers."
- **Options:** labels name the choice, descriptions one sentence, e.g. "Use your own DNS and point it to this resource."
- **Helper text:** states the consequence of the current value, e.g. "Production publishes with the Deployment Settings set to Single."
- **Required:** "This field is required."
- **Create option:** `Create <Object>` at the foot of the select, e.g. "Create environment".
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
- ItemRows: Add origin on the Origins page of the storefront resource, a large drawer whose sections are `Item` rows in flush cards, saved together by one Add origin.
- NestedDrawer: Add page on the storefront resource's Custom pages, with a Connector select whose Create connector footer option opens `NestedFormDrawer`, a second, medium drawer with Name and Address; saving it spins Create, closes it and selects the new connector back into the page.
- DeploymentSettings: the drawer that creates a Deployment Setting, with General and Routing and policy sections.
- Certificate: Create certificate opened with shop.example.com pasted as a server certificate: the details panel reads Issued to shop.example.com, Issued by Example Test CA and the expiry with the days left; the private key is empty, so Save flags it.
- CreateEnvironment: Create environment with General, Settings, Protection and Branch tracking sections; the IP allowlist and Branch tracking switches each reveal their fields, a duplicate name or an invalid address is flagged only after Create environment. Opened from Add domain's Environment select it stacks at medium size above that drawer and selects the new environment back.
- SaveError: Add domain after a failed save (`error` set, `defaultOpen`, `defaultValues`): the drawer stays open with acme-store and Production kept, the fieldset released, and a danger Alert with Retry above the footer.
- FunctionInstance: Add function instance (or Edit from a row) with a Function `Select` over `functions`, a Name, and the arguments as a `SchemaForm` built from the chosen function's args schema (its JSON schema `properties`) with a Fields or JSON `ToggleGroup`; a function with no schema properties shows the JSON `CodeEditor` only. The JSON editor marks a parse error, and required arguments are flagged only after submit. `error` keeps the drawer open with a danger `Alert` and Retry. Each row has Edit and Delete; the variant confirms Delete in a `ConfirmDialog` before it removes the row. The sample functions render only when `functions` is left out.

## Related

- `view/view-table` — the list a create drawer usually opens over.
- `detail/detail-resource` — where Add actions on a resource's tabs open this drawer.
- `create/create-page` — the page a first-level resource creates on instead.
- `create/create-deploy-drawer` — the drawer that deploys rather than creates.
- `state/state-form-validation` — the submit-time validation this drawer follows.
- `SettingsGroup` — the band each section is built from; see `skills/azion-ui-form` for fields and validation.

## Variants

- `Default` — primary (the code below)
- `AddEnvironment` — The same form opened from Add environment in the resource environment menu, titled and saved as Add environment.
- `EditDomain` — Edit from a domain row menu: the drawer opens on www.example.com as a domain of its own, so the Certificate select shows with example.com wildcard and the footer saves the domain.
- `AddRecord` — Closed until Add record opens it, here as a DNS zone renders it: Name with the zone as an addon, Record type, TTL, Value with the placeholder and helper of the selected type, and Description under Settings; Policy type under Policy, with Weight appearing only for the weighted policy. Save on an empty form flags Name and Value as required.
- `ItemRows` — An in-context add whose body is the settings layout: an Origins page inside the storefront resource whose heading action opens a large right-side drawer, and inside it section-titled groups of `Item` rows, each a small heading over a flush `Card`, saved together by the one Add origin in the footer. An origin lives inside its resource, so it adds in a drawer; a first-level resource such as a service creates on a page instead. General, Connection and Options are the sections. The drawer clears its fields and errors each time it opens, so its content stays in place while it closes. Name and Protocol flag only after Add origin is pressed. Built from `PageHeader`, `SettingsRow`, `Button`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Input`, `Select`, `Switch` and `FieldError`. The page is a page body for ConsoleLayout.
- `NestedDrawer` — A create drawer whose select needs another item of the same resource that may not exist yet: the Custom pages page of the storefront resource opens a large Add page drawer, and the Create connector option pinned to the foot of its Connector select opens `parts/nested-form-drawer.vue`, a reusable medium drawer stacked above it with its own form, footer, leave guard and Keep editing / Discard changes dialog. Page item and connector both live inside the resource, so both create in drawers; a first-level resource such as a service is never created this way, it creates on a page. Saving the child spins Create, closes it and selects the new connector back into the page. Each drawer is its own scoped save, and each clears its fields and errors when it opens, so its content stays in place while it closes. Built from `PageHeader`, `SettingsRow`, `Button`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Input`, `Select`, `FieldError` and `Alert`. The page is a page body for ConsoleLayout.
- `DeploymentSettings` — The drawer that creates a Deployment Setting, opened from the Create deployment settings heading action of a Build and deployment settings panel. A form drawer with the title and its description, a General section with the required Name, an optional Description and the Active switch, and a Routing and policy section with the Strict or Flexible binding policy, the Single or Versioned deployment version policy and the Share across services switch, then a submit footer. The form resets every time the drawer opens, never on close, and Name only reads as required once the form is submitted empty. Built from `SettingsGroup`, `Drawer`, the `Panel` parts, `Field` with `Input`, `Textarea` and `Switch` choice cards, `RadioGroup`, `Field.Legend`, `FieldError`, `Hint` and `Button`.
- `Certificate` — Create certificate: a Server certificate or Trusted CA `ToggleGroup`, a PEM `Textarea` with Upload file, a details panel read from the pasted certificate (issued to, issued by, valid from, and the expiry with a `StatusIndicator` that warns within 30 days and blocks an expired one) and, for a server certificate, the private key; opened with a sample certificate pasted and the key empty.
- `CreateEnvironment` — Create environment: Name, Description, a Deployment policy and a Robots policy Select whose helpers say what each choice does, an IP allowlist Switch that reveals a Textarea of IPv4 addresses and CIDR ranges checked on submit, and a Branch tracking Switch that reveals the match Mode and the Branch match. It opens on its own at large size, or stacked at medium size above Add domain from the Environment select's Create environment option, and the new environment comes back selected.
- `FunctionInstance` — Add or edit a function instance from a resource's instance list: a Function Select and a Name, then the function's arguments as a `SchemaForm` built from the schema it declares, with a Fields or JSON `ToggleGroup`; the JSON view is a `CodeEditor` whose edits update the fields and whose parse errors show as markers. Required arguments show their messages only after submit, and changing the function clears the arguments. A function with no schema properties takes JSON only. The drawer is controlled (`functions`, `saving`, `error` with Retry), and each row's Delete emits `delete`, confirmed here in a `ConfirmDialog`.
- `SaveError` — Add domain after a failed save: the drawer stays open with acme-store and Production kept, the fieldset released, and a danger `Alert` above the footer says the domain was not added, with Retry.

Each variant is the same screen in another state: `get_block("create/create-drawer", { variant })`, or the file under `blocks/create/create-drawer/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import InputGroup from '@aziontech/ui/input-group'
  import RadioGroup from '@aziontech/ui/radio-group'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { useDrawerGuard } from './composables/use-drawer-guard'
  import { certificateForDomain } from './lib/certificate-match'
  import FormDrawer from './parts/form-drawer.vue'
  import UnsavedChangesDialog from './parts/unsaved-changes-dialog.vue'
  import { sampleCertificates, sampleConnectedEnvironments, sampleEnvironments } from './sample'

  /** How an environment publishes its deployments. */
  export type CreateDrawerDeploymentPolicy = 'single_version' | 'versioned_urls'

  /** Where the domain comes from: a free platform subdomain or the account's own. */
  export type CreateDrawerDomainKind = 'free' | 'own'

  /** One environment the domain can answer in. */
  export interface CreateDrawerEnvironment {
    /** Stable value, sent in the submitted values. */
    value: string
    /** Display name. */
    label: string
    /** How the environment publishes, named in the helper text. */
    deploymentPolicy: CreateDrawerDeploymentPolicy
  }

  /** One certificate that can serve an own domain. */
  export interface CreateDrawerCertificate {
    /** Certificate id; an empty string is the free platform certificate. */
    value: string
    /** Display name. */
    label: string
    /** The host or wildcard it covers, used to preselect it for the typed address. */
    subject: string
  }

  /** The values of the form. */
  export interface CreateDrawerValues {
    /** Where the domain comes from. */
    kind: CreateDrawerDomainKind
    /** The name as typed, without the free platform suffix. */
    domain: string
    /** The chosen environment value. */
    environment: string
    /** The chosen certificate value, empty for the free platform certificate. */
    certificate: string
  }

  /** What a valid submit sends. */
  export interface CreateDrawerSubmission extends CreateDrawerValues {
    /** The full address, with the free platform suffix when it applies. */
    host: string
  }

  export interface CreateDrawerProps {
    /** Drawer title, trigger label and form name. */
    title?: string
    /** Muted line under the title. */
    description?: string
    /** Footer button label; empty reads Add, or Save when `mode` is edit. */
    submitLabel?: string
    /** Whether the drawer adds a new item or edits one; picks the default footer label. */
    mode?: 'create' | 'edit'
    /** Values the form opens on, such as the edited domain. */
    defaultValues?: Partial<CreateDrawerValues>
    /** Opens the drawer on mount. */
    defaultOpen?: boolean
    /** Every environment of the account. Left out, the sample renders. */
    environments?: CreateDrawerEnvironment[]
    /** Environments the resource already publishes to. Left out, the sample renders. */
    connectedEnvironments?: string[]
    /** Certificates that can serve an own domain. Left out, the sample renders. */
    certificates?: CreateDrawerCertificate[]
    /** The save is in flight: the fieldset locks and the button spins. */
    loading?: boolean
    /** Why the save failed, shown in a danger alert with Retry above the footer. */
    error?: string
  }

  const props = withDefaults(defineProps<CreateDrawerProps>(), {
    title: 'Add domain',
    description:
      'A domain is what puts an environment on this resource. Say where it answers, and name the address.',
    submitLabel: '',
    mode: 'create',
    defaultValues: () => ({}),
    defaultOpen: false,
    environments: undefined,
    connectedEnvironments: undefined,
    certificates: undefined,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: CreateDrawerSubmission]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  /** Set when Create environment is picked; the page opens its own Create environment drawer, and an environment it adds to environments is selected. */
  const environmentOpen = defineModel<boolean>('environmentOpen', { default: false })

  defineSlots<{
    /** Replaces the Add button; call open to show the drawer. */
    trigger(props: { open: () => void }): unknown
  }>()

  if (props.defaultOpen) open.value = true

  const environmentSelectOpen = ref(false)

  const CREATE_ENVIRONMENT = '__create-environment__'
  const environmentOptions = computed(() => props.environments ?? sampleEnvironments)
  const resourceEnvironments = computed(
    () => props.connectedEnvironments ?? sampleConnectedEnvironments
  )
  const certificateOptions = computed(() => props.certificates ?? sampleCertificates)
  const policyLabels: Record<CreateDrawerDeploymentPolicy, string> = {
    single_version: 'Single',
    versioned_urls: 'Versioned'
  }
  const kindOptions = [
    {
      value: 'free',
      label: 'Use a free platform domain',
      description: 'You can use a free azion.app subdomain.'
    },
    {
      value: 'own',
      label: 'Bring my own domain',
      description: 'Use your own DNS and point it to this resource.'
    }
  ]

  const initialForm = (): CreateDrawerValues => ({
    kind: 'free',
    domain: '',
    environment: '',
    certificate: '',
    ...props.defaultValues
  })
  const form = reactive(initialForm())
  const errors = reactive({ domain: '', environment: '' })
  const certificateTouched = ref(Boolean(form.certificate))

  const openDrawer = () => {
    open.value = true
  }

  const environmentLabel = (value: string) =>
    environmentOptions.value.find((option) => option.value === value)?.label ?? ''
  const certificateLabel = (value: string) =>
    certificateOptions.value.find((option) => option.value === value)?.label ?? ''

  watch(open, (isOpen) => {
    if (!isOpen) return
    Object.assign(errors, { domain: '', environment: '' })
    Object.assign(form, initialForm())
    certificateTouched.value = Boolean(form.certificate)
    nextTick(() => guard.commit())
  })

  const fullDomain = computed(() => {
    const name = form.domain.trim()
    if (!name) return ''
    return form.kind === 'free' ? `${name}.azion.app` : name
  })

  watch(
    () => [fullDomain.value, form.kind],
    ([host, kind]) => {
      if (kind === 'free') {
        form.certificate = ''
        return
      }
      if (certificateTouched.value) return
      form.certificate = certificateForDomain(certificateOptions.value, host)
    },
    { immediate: true }
  )

  const onCertificate = (value: string) => {
    certificateTouched.value = true
    form.certificate = value
  }

  const certificateHint = computed(() => {
    if (!form.certificate) {
      return 'Served by the free platform certificate, issued and renewed automatically.'
    }
    const name = certificateLabel(form.certificate)
    return certificateTouched.value
      ? `Served with ${name}.`
      : `${name} already covers this address, so it is selected. Change it if another one should serve it.`
  })

  const chosen = computed(() =>
    environmentOptions.value.find((option) => option.value === form.environment)
  )

  const joinsResource = computed(
    () => Boolean(form.environment) && !resourceEnvironments.value.includes(form.environment)
  )

  const environmentHint = computed(() => {
    if (!chosen.value) return 'Where this domain answers. Pick one, or create it from here.'
    const policy = policyLabels[chosen.value.deploymentPolicy]
    return joinsResource.value
      ? `This resource doesn't publish into ${chosen.value.label} yet. Adding this domain connects it, served by the Deployment Settings set to ${policy}.`
      : `${chosen.value.label} publishes with the Deployment Settings set to ${policy}.`
  })

  const onEnvironmentModel = (value: string) => {
    if (value === CREATE_ENVIRONMENT) {
      environmentSelectOpen.value = false
      environmentOpen.value = true
      return
    }
    form.environment = value
    errors.environment = ''
  }

  watch(environmentOptions, (next, previous) => {
    const added = next.find((option) => !previous.some((entry) => entry.value === option.value))
    if (!added || !open.value) return
    form.environment = added.value
    errors.environment = ''
  })

  const { guard, onOpenChange } = useDrawerGuard({
    open,
    busy: () => props.loading,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  const validate = () => {
    errors.domain = form.domain.trim() ? '' : 'This field is required.'
    errors.environment = form.environment ? '' : 'This field is required.'
    return !errors.domain && !errors.environment
  }

  const submit = (event: Event) => {
    if (props.loading) return
    if (!validate()) return
    emit('submit', event, { ...form, host: fullDomain.value })
  }
</script>

<template>
  <slot
    name="trigger"
    :open="openDrawer"
  >
    <Button
      type="button"
      :label="title"
      variant="outline"
      size="medium"
      icon="az az-plus"
      @click="openDrawer"
    />
  </slot>

  <FormDrawer
    :open="open"
    :title="title"
    :description="description"
    :submit-label="submitLabel"
    :mode="mode"
    :shortcut-label="submitLabel || title"
    :busy="loading"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <SettingsGroup
      label="Environment"
      hint="Where the domain answers."
    >
      <Field
        required
        :invalid="!!errors.environment"
      >
        <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
          <Field.Label for="domain-environment">Environment</Field.Label>
        </div>
        <Select
          v-model:open="environmentSelectOpen"
          :model-value="form.environment"
          size="large"
          class="w-full"
          placeholder="Select an environment"
          :disabled="loading"
          :invalid="!!errors.environment"
          :display-value="environmentLabel"
          @update:model-value="onEnvironmentModel"
        >
          <Select.Trigger id="domain-environment" />
          <Select.Content>
            <Select.Item
              v-for="option in environmentOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </Select.Item>
            <template #footer>
              <Select.Item
                :value="CREATE_ENVIRONMENT"
                class="w-full"
              >
                Create environment
              </Select.Item>
            </template>
          </Select.Content>
        </Select>
        <Field.Error v-if="errors.environment">{{ errors.environment }}</Field.Error>
        <Field.Description v-else>{{ environmentHint }}</Field.Description>
      </Field>
    </SettingsGroup>

    <SettingsGroup
      label="Domain"
      hint="The address this resource answers on, where it comes from, and the certificate it is served with."
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <fieldset class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
          <Field.Legend type="label">Domain source</Field.Legend>
          <RadioGroup
            v-model="form.kind"
            variant="card"
            name="domain-kind"
            aria-label="Domain source"
            :disabled="loading"
          >
            <RadioGroup.Item
              v-for="option in kindOptions"
              :key="option.value"
              :value="option.value"
              :description="option.description"
              >{{ option.label }}</RadioGroup.Item
            >
          </RadioGroup>
        </fieldset>

        <Field
          :disabled="loading"
          required
          :invalid="!!errors.domain"
        >
          <Field.Label>Domain</Field.Label>
          <InputGroup>
            <InputGroup.Input
              v-model="form.domain"
              placeholder="my-resource"
              @update:model-value="errors.domain = ''"
            />
            <InputGroup.Addon v-if="form.kind === 'free'">.azion.app</InputGroup.Addon>
          </InputGroup>
          <Field.Error v-if="errors.domain">{{ errors.domain }}</Field.Error>
        </Field>

        <template v-if="form.kind === 'own'">
          <Field>
            <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
              <Field.Label for="domain-certificate">Certificate</Field.Label>
            </div>
            <Select
              :options="certificateOptions"
              :model-value="form.certificate"
              size="large"
              class="w-full"
              :disabled="loading"
              :display-value="certificateLabel"
              @update:model-value="onCertificate"
            >
              <Select.Trigger
                id="domain-certificate"
                aria-describedby="domain-certificate-helper"
              />
              <Select.Content />
            </Select>
            <FieldDescription id="domain-certificate-helper">{{
              certificateHint
            }}</FieldDescription>
          </Field>
        </template>

        <Alert
          severity="info"
          label="Your resource is always accessible at an azion.app subdomain based on its name. Custom domains allow visitors to reach it at your own domain."
        />
      </div>
    </SettingsGroup>
    <template #alert>
      <div
        v-if="error"
        class="px-(--spacing-md) pb-(--spacing-sm)"
      >
        <Alert
          severity="danger"
          :label="error"
          action-label="Retry"
          @action="submit"
        />
      </div>
    </template>
  </FormDrawer>

  <UnsavedChangesDialog
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
```

## `sample.ts`

```ts
import type { CreateDrawerCertificate, CreateDrawerEnvironment } from './create-drawer.vue'
import type { FunctionInstanceFunction, FunctionInstanceRecord } from './lib/function-instance'

export const sampleEnvironments: CreateDrawerEnvironment[] = [
  { value: 'Production', label: 'Production', deploymentPolicy: 'single_version' },
  { value: 'Preview', label: 'Preview', deploymentPolicy: 'versioned_urls' },
  { value: 'Stage', label: 'Stage', deploymentPolicy: 'versioned_urls' }
]

export const sampleConnectedEnvironments: string[] = ['Production', 'Preview']

export const sampleCertificates: CreateDrawerCertificate[] = [
  { value: '', label: 'Free platform certificate', subject: '' },
  { value: 'cert-8801', label: 'example.com wildcard', subject: '*.example.com' },
  { value: 'cert-8803', label: 'api.example.com', subject: 'api.example.com' },
  { value: 'cert-8805', label: 'staging wildcard', subject: '*.staging.example.com' },
  { value: 'cert-8802', label: 'example.org', subject: 'example.org' }
]

export const sampleCertificatePem = `-----BEGIN CERTIFICATE-----
MIIBvjCCAWSgAwIBAgIUNDoJDa2hJas+aUcp2sbyD9PhjPwwCgYIKoZIzj0EAwIw
LDEYMBYGA1UEAwwPRXhhbXBsZSBUZXN0IENBMRAwDgYDVQQKDAdFeGFtcGxlMB4X
DTI2MTExMTEzMjM1N1oXDTI4MTEzMDEzMjM1N1owGzEZMBcGA1UEAwwQc2hvcC5l
eGFtcGxlLmNvbTBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABGnMo5VQJ8H/vKzM
hmnv1ir/DMkDuDahalIy7Bx8GO2D1Dx4fgA6wGYjDCt2XNNnH3WCXXJnrZfjypxs
G1wnUWmjdTBzMDEGA1UdEQQqMCiCEHNob3AuZXhhbXBsZS5jb22CFHd3dy5zaG9w
LmV4YW1wbGUuY29tMB0GA1UdDgQWBBS8Wr4FRmN3ph2hf3/rKTHR2fOU3TAfBgNV
HSMEGDAWgBTXOAjUcHzQoG4oJOPNrSvBx3vxPjAKBggqhkjOPQQDAgNIADBFAiB3
v7BjiqHLNSigs9mHSq+kIKiq1syEkbuiq3g9yuLAFwIhAMLeH4vwZC+ftGD+p6Z9
mr+L2DBwFXtW2qJfNedf/9rU
-----END CERTIFICATE-----`

export const sampleFunctions: FunctionInstanceFunction[] = [
  {
    value: 'image-resizer',
    label: 'image-resizer',
    runtime: 'JavaScript',
    schema: {
      type: 'object',
      required: ['width'],
      properties: {
        width: {
          type: 'integer',
          title: 'Width',
          description: 'Largest width served, in pixels.',
          minimum: 16,
          maximum: 4096
        },
        quality: {
          type: 'integer',
          title: 'Quality',
          description: 'Compression quality from 1 to 100.',
          minimum: 1,
          maximum: 100,
          default: 80
        },
        format: {
          type: 'string',
          title: 'Format',
          enum: ['webp', 'avif', 'jpeg'],
          default: 'webp'
        },
        keepMetadata: {
          type: 'boolean',
          title: 'Keep metadata',
          description: 'Keeps EXIF data such as the camera and the capture date.',
          default: false
        }
      }
    }
  },
  {
    value: 'geo-redirect',
    label: 'geo-redirect',
    runtime: 'JavaScript',
    schema: {
      type: 'object',
      required: ['targetUrl'],
      properties: {
        targetUrl: {
          type: 'string',
          title: 'Target URL',
          format: 'uri',
          description: 'Where matching visitors are sent.'
        },
        countries: {
          type: 'array',
          title: 'Countries',
          description: 'Two-letter country codes, one per line. Empty matches every country.',
          items: { type: 'string', minLength: 2, maxLength: 2 }
        },
        status: {
          type: 'integer',
          title: 'Status code',
          enum: [301, 302, 307],
          default: 302
        }
      }
    }
  },
  {
    value: 'header-injector',
    label: 'header-injector',
    runtime: 'TypeScript',
    schema: {
      type: 'object',
      required: ['headers'],
      properties: {
        headers: {
          type: 'object',
          title: 'Headers',
          description: 'Added to every response.',
          additionalProperties: { type: 'string' }
        },
        overwrite: {
          type: 'boolean',
          title: 'Overwrite existing headers',
          default: false
        }
      }
    }
  }
]

export const sampleFunctionInstances: FunctionInstanceRecord[] = [
  {
    id: 'instance-1',
    name: 'resize-product-images',
    functionId: 'image-resizer',
    args: { width: 800, quality: 75, format: 'avif', keepMetadata: false }
  },
  {
    id: 'instance-2',
    name: 'eu-storefront',
    functionId: 'geo-redirect',
    args: { targetUrl: 'https://eu.example.com', countries: ['DE', 'FR'], status: 302 }
  }
]
```

## `composables/use-drawer-guard.ts`

```ts
import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import type { Ref } from 'vue'

export interface UseDrawerGuardOptions<T> {
  /** Whether the drawer is open; the composable closes it once leaving is confirmed. */
  open: Ref<boolean>
  /** True while the form is being sent: the guard is off. */
  busy: () => boolean
  /** The values the unsaved-changes guard watches. */
  source: () => T
  /** Puts the baseline back into the form when the changes are discarded. */
  onDiscard?: (baseline: T) => void
}

export interface UseDrawerGuardReturn<T> {
  /** The unsaved-changes guard of the form. */
  guard: UseLeaveGuardReturn<T>
  /** Opens at once; closes only after the guard confirms leaving. */
  onOpenChange: (next: boolean) => Promise<void>
}

export function useDrawerGuard<T>(options: UseDrawerGuardOptions<T>): UseDrawerGuardReturn<T> {
  const { open, busy, source, onDiscard } = options

  const guard = useLeaveGuard(source, {
    onDiscard,
    enabled: () => open.value && !busy()
  })

  const onOpenChange = async (next: boolean) => {
    if (next) {
      open.value = true
      return
    }
    if (await guard.confirmLeave()) open.value = false
  }

  return { guard, onOpenChange }
}
```

## `lib/certificate-match.ts`

```ts
export interface CertificateSubject {
  /** Certificate id; an empty string is the free platform certificate. */
  value: string
  /** The host or wildcard it covers. */
  subject: string
}

function subjectCovers(subject: string, host: string): boolean {
  const pattern = subject.toLowerCase()
  if (!pattern) return false
  if (pattern === host) return true
  if (!pattern.startsWith('*.')) return false
  const parent = pattern.slice(2)
  return host.endsWith(`.${parent}`) && host.slice(0, -(parent.length + 1)).split('.').length === 1
}

export function certificateForDomain(certificates: CertificateSubject[], host: string): string {
  const name = host.trim().toLowerCase()
  if (!name) return ''
  const candidates = certificates.filter((option) => subjectCovers(option.subject, name))
  const exact = candidates.find((option) => option.subject.toLowerCase() === name)
  return (exact ?? candidates[0])?.value ?? ''
}
```

## `lib/function-instance.ts`

```ts
import type { SchemaFormSchema } from '@aziontech/ui/schema-form'

/** A function an instance can run. */
export interface FunctionInstanceFunction {
  /** The function id, sent as the instance's `functionId`. */
  value: string
  /** The function name. */
  label: string
  /** The runtime, shown under the Function select. */
  runtime: string
  /** The JSON schema of its arguments; its properties become the fields. Left out, or with no properties, the arguments are JSON only. */
  schema?: SchemaFormSchema
}

/** A function instance of the resource. */
export interface FunctionInstanceRecord {
  /** The instance id; empty for a new instance. */
  id: string
  /** How the instance is listed. */
  name: string
  /** The function it runs. */
  functionId: string
  /** The arguments it passes. */
  args: Record<string, unknown>
}

export const hasSchemaFields = (fn: FunctionInstanceFunction | undefined) =>
  Object.keys(fn?.schema?.properties ?? {}).length > 0
```

## `parts/custom-pages-page.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { toast } from '@aziontech/ui/toast'
  import { nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'

  import { useDrawerGuard } from '../composables/use-drawer-guard'
  import FormDrawer from './form-drawer.vue'
  import NestedFormDrawer from './nested-form-drawer.vue'
  import UnsavedChangesDialog from './unsaved-changes-dialog.vue'

  let nextId = 0
  const STATUS_CODES = ['400', '403', '404', '500', '502', '503', '504']
  const CREATE_CONNECTOR = '__create-connector__'

  const connectors = ref([
    { value: 'connector-storage', label: 'error-pages-bucket' },
    { value: 'connector-http', label: 'static-site' }
  ])
  const connectorLabel = (value: string) =>
    connectors.value.find((connector) => connector.value === value)?.label ?? ''

  const pages = ref([
    { id: 'page-1', code: '404', connectorId: 'connector-storage', path: '/404.html' }
  ])

  const itemOpen = ref(false)
  const form = reactive({ code: '', connectorId: '', path: '' })
  const errors = reactive({ code: '', connectorId: '', path: '' })
  const connectorSelectOpen = ref(false)

  const connectorOpen = ref(false)
  const connectorDefaults = { name: '', address: '' }
  const connectorErrors = reactive({ name: '', address: '' })
  const connectorSaving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const { guard, onOpenChange } = useDrawerGuard({
    open: itemOpen,
    busy: () => false,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  watch(itemOpen, (open) => {
    if (!open) return
    Object.assign(form, { code: '', connectorId: '', path: '' })
    Object.assign(errors, { code: '', connectorId: '', path: '' })
    nextTick(() => guard.commit())
  })

  watch(connectorOpen, (open) => {
    if (open) Object.assign(connectorErrors, { name: '', address: '' })
  })

  const onConnectorModel = (value: string) => {
    if (value === CREATE_CONNECTOR) {
      connectorSelectOpen.value = false
      connectorOpen.value = true
      return
    }
    form.connectorId = value
    errors.connectorId = ''
  }

  const submitItem = () => {
    errors.code = form.code ? '' : 'Select a status code.'
    errors.connectorId = form.connectorId ? '' : 'Select a connector.'
    errors.path = form.path.trim().startsWith('/') ? '' : 'Enter a path that starts with /.'
    if (errors.code || errors.connectorId || errors.path) return
    pages.value = [...pages.value, { id: `page-${(nextId += 1)}`, ...form, path: form.path.trim() }]
    itemOpen.value = false
    toast.success(`Page for ${form.code} added.`)
  }

  const submitConnector = (_event: Event, values: typeof connectorDefaults) => {
    connectorErrors.name = values.name.trim() ? '' : 'This field is required.'
    connectorErrors.address = values.address.trim() ? '' : 'This field is required.'
    if (connectorErrors.name || connectorErrors.address) return
    connectorSaving.value = true
    timer = setTimeout(() => {
      const value = `connector-${(nextId += 1)}`
      connectors.value = [{ value, label: values.name.trim() }, ...connectors.value]
      onConnectorModel(value)
      connectorSaving.value = false
    }, 400)
  }

  onBeforeUnmount(() => clearTimeout(timer))

  const PAGE_DESCRIPTION =
    'The pages the storefront resource serves in place of an error. Each status code is fetched from a connector; a connector the resource does not have yet is created in a second drawer.'
</script>

<template>
  <div class="layout-boundary flex min-h-0 flex-1 flex-col">
    <PageHeader
      title="Custom pages"
      :description="PAGE_DESCRIPTION"
      size="small"
    >
      <template #actions>
        <Button
          label="Add page"
          icon="az az-plus"
          variant="outline"
          size="medium"
          @click="itemOpen = true"
        />
      </template>
    </PageHeader>

    <ul class="layout-section-start flex flex-col gap-(--spacing-xs)">
      <li
        v-for="page in pages"
        :key="page.id"
        class="flex items-center justify-between gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-sm)"
      >
        <span class="text-label-code-sm text-(--text-default)"
          >{{ page.code }} {{ page.path }}</span
        >
        <span class="text-body-xs text-(--text-muted)">{{ connectorLabel(page.connectorId) }}</span>
      </li>
    </ul>

    <FormDrawer
      :open="itemOpen"
      title="Add page"
      description="The page served for one status code, fetched from a connector of this resource. Select the connector, or create it here."
      shortcut-label="Add page"
      @update:open="onOpenChange"
      @submit="submitItem"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              required
              title="Status code"
              description="The error this page replaces."
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Select
                  v-model="form.code"
                  size="large"
                  class="w-full"
                  placeholder="Select a status code"
                  :invalid="!!errors.code"
                  @update:model-value="errors.code = ''"
                >
                  <Select.Trigger
                    aria-label="Status code"
                    :aria-describedby="errors.code ? 'page-code-error' : undefined"
                  />
                  <Select.Content>
                    <Select.Item
                      v-for="code in STATUS_CODES"
                      :key="code"
                      :value="code"
                      >{{ code }}</Select.Item
                    >
                  </Select.Content>
                </Select>
                <FieldError
                  v-if="errors.code"
                  id="page-code-error"
                  >{{ errors.code }}</FieldError
                >
              </div>
            </SettingsRow>
            <SettingsRow
              required
              title="Connector"
              description="Where the page is fetched from, or create one."
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Select
                  v-model:open="connectorSelectOpen"
                  :model-value="form.connectorId"
                  size="large"
                  class="w-full"
                  placeholder="Select a connector"
                  :invalid="!!errors.connectorId"
                  :display-value="connectorLabel"
                  @update:model-value="onConnectorModel"
                >
                  <Select.Trigger
                    aria-label="Connector"
                    :aria-describedby="errors.connectorId ? 'page-connector-error' : undefined"
                  />
                  <Select.Content>
                    <Select.Item
                      v-for="connector in connectors"
                      :key="connector.value"
                      :value="connector.value"
                      >{{ connector.label }}</Select.Item
                    >
                    <template #footer>
                      <Select.Item
                        :value="CREATE_CONNECTOR"
                        icon="az az-circle-plus"
                        class="w-full"
                        >Create connector</Select.Item
                      >
                    </template>
                  </Select.Content>
                </Select>
                <FieldError
                  v-if="errors.connectorId"
                  id="page-connector-error"
                  >{{ errors.connectorId }}</FieldError
                >
              </div>
            </SettingsRow>
            <SettingsRow
              required
              title="Path"
              description="The page's path on the connector."
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Input
                  v-model="form.path"
                  size="large"
                  class="w-full"
                  aria-label="Path"
                  placeholder="/404.html"
                  :invalid="!!errors.path"
                  :aria-describedby="errors.path ? 'page-path-error' : undefined"
                  @update:model-value="errors.path = ''"
                />
                <FieldError
                  v-if="errors.path"
                  id="page-path-error"
                  >{{ errors.path }}</FieldError
                >
              </div>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </FormDrawer>

    <NestedFormDrawer
      v-model:open="connectorOpen"
      title="Create connector"
      description="A host this resource fetches content from. Once saved, it is selected for the page."
      submit-label="Create"
      :default-values="connectorDefaults"
      :saving="connectorSaving"
      @submit="submitConnector"
    >
      <template #default="{ values }">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                title="Name"
                description="A unique name for the connector."
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Input
                    v-model="values.name"
                    size="large"
                    class="w-full"
                    aria-label="Name"
                    placeholder="my-connector"
                    :invalid="!!connectorErrors.name"
                    :aria-describedby="connectorErrors.name ? 'connector-name-error' : undefined"
                    @update:model-value="connectorErrors.name = ''"
                  />
                  <FieldError
                    v-if="connectorErrors.name"
                    id="connector-name-error"
                    >{{ connectorErrors.name }}</FieldError
                  >
                </div>
              </SettingsRow>
              <SettingsRow
                required
                title="Address"
                description="The host the pages are fetched from."
                stackable
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Input
                    v-model="values.address"
                    size="large"
                    class="w-full"
                    aria-label="Address"
                    placeholder="pages.example.com"
                    :invalid="!!connectorErrors.address"
                    :aria-describedby="
                      connectorErrors.address ? 'connector-address-error' : undefined
                    "
                    @update:model-value="connectorErrors.address = ''"
                  />
                  <FieldError
                    v-if="connectorErrors.address"
                    id="connector-address-error"
                    >{{ connectorErrors.address }}</FieldError
                  >
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </template>
    </NestedFormDrawer>

    <UnsavedChangesDialog
      :guard="guard"
      data-testid="unsaved-changes-dialog"
    />
  </div>
</template>
```

## `parts/form-drawer.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { ref } from 'vue'

  import SubmitButton from './submit-button.vue'

  export interface FormDrawerProps {
    /** Whether the drawer is open. */
    open: boolean
    /** Drawer title, form name and fieldset legend. */
    title: string
    /** Muted line under the title. */
    description?: string
    /** Footer button label; empty reads Add, or Save when `mode` is edit, so it never repeats the trigger's name. */
    submitLabel?: string
    /** Whether the drawer adds a new item or edits one; picks the default footer label. */
    mode?: 'create' | 'edit'
    /** Name of the Cmd+Enter shortcut in the shortcut list. */
    shortcutLabel: string
    /** The save is in flight: the fieldset locks and the button spins. */
    busy?: boolean
    /** Drawer size: large over a page, medium over another drawer. */
    size?: 'medium' | 'large'
    /** Spaces the sections of the fieldset by the section gap. */
    spaced?: boolean
  }

  const props = withDefaults(defineProps<FormDrawerProps>(), {
    description: '',
    submitLabel: '',
    mode: 'create',
    busy: false,
    size: 'large',
    spaced: false
  })

  const emit = defineEmits<{
    'update:open': [value: boolean]
    submit: [event: Event]
  }>()

  defineSlots<{
    /** The trigger, wrapped in DrawerTrigger by the caller when the drawer opens itself. */
    trigger(): unknown
    /** The sections of the form. */
    default(): unknown
    /** Content between the body and the footer, such as a save error. */
    alert(): unknown
  }>()

  const FIELDSET_CLASS = 'm-0 flex min-w-0 flex-col border-0 p-0'
  const SPACED_FIELDSET_CLASS = 'm-0 flex min-w-0 flex-col gap-(--layout-section-gap) border-0 p-0'

  const formEl = ref<HTMLFormElement | null>(null)

  const onSubmit = (event: Event) => {
    emit('submit', event)
    focusFirstInvalid(formEl.value)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.shortcutLabel,
    group: 'Drawer',
    element: formEl,
    when: () => props.open && !props.busy,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    :size="size"
    side="end"
    @update:open="(value: boolean) => emit('update:open', value)"
  >
    <slot name="trigger" />
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">{{ description }}</p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset
            :class="spaced ? SPACED_FIELDSET_CLASS : FIELDSET_CLASS"
            :disabled="busy"
          >
            <legend class="sr-only">{{ title }}</legend>
            <slot />
          </fieldset>
        </PanelBody>

        <slot name="alert" />

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              type="button"
              label="Cancel"
              variant="outline"
              size="medium"
              :disabled="busy"
              @click="emit('update:open', false)"
            />
            <SubmitButton :loading="busy">{{
              submitLabel || (mode === 'edit' ? 'Save' : 'Add')
            }}</SubmitButton>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/nested-form-drawer.vue`

```ts
<script setup lang="ts" generic="T extends object">
  import Alert from '@aziontech/ui/alert'
  import { nextTick, reactive, ref, watch } from 'vue'

  import { useDrawerGuard } from '../composables/use-drawer-guard'
  import FormDrawer from './form-drawer.vue'
  import UnsavedChangesDialog from './unsaved-changes-dialog.vue'

  export interface NestedFormDrawerProps<V> {
    /** Drawer title, form name and the Cmd+Enter shortcut name. */
    title: string
    /** Muted line under the title: what the item is and that it comes back selected. */
    description?: string
    /** Footer button label; empty reads Add. */
    submitLabel?: string
    /** The values the form opens with; copied on every open, never mutated. */
    defaultValues: V
    /** The save is in flight: the fieldset locks and the button spins; a clean end closes the drawer. */
    saving?: boolean
    /** Why the save failed; set when the request ends, the drawer stays open with the values and Retry. */
    error?: string
  }

  const props = withDefaults(defineProps<NestedFormDrawerProps<T>>(), {
    description: '',
    submitLabel: '',
    saving: false,
    error: ''
  })

  const emit = defineEmits<{
    /** The footer button or Retry: validate the values, then save them; with no `saving`, close the drawer yourself. */
    submit: [event: Event, values: T]
  }>()

  defineSlots<{
    /** The fields, bound to the drawer's own copy of the values. */
    default(props: { values: T }): unknown
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const clone = (source: T): T => JSON.parse(JSON.stringify(source)) as T
  const values = reactive(clone(props.defaultValues)) as T
  const slotProps = { values }
  const saveFailed = ref(false)

  const { guard, onOpenChange } = useDrawerGuard({
    open,
    busy: () => props.saving,
    source: () => values,
    onDiscard: (baseline) => Object.assign(values, baseline)
  })

  watch(open, (now) => {
    if (!now) return
    Object.assign(values, clone(props.defaultValues))
    saveFailed.value = false
    nextTick(() => guard.commit())
  })

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now) return
      saveFailed.value = !!props.error
      if (!props.error) open.value = false
    }
  )

  const submit = (event: Event) => {
    if (!props.saving) emit('submit', event, clone(values))
  }
</script>

<template>
  <FormDrawer
    :open="open"
    :title="title"
    :description="description"
    :submit-label="submitLabel"
    :shortcut-label="title"
    :busy="saving"
    size="medium"
    spaced
    @update:open="onOpenChange"
    @submit="submit"
  >
    <slot :values="slotProps.values" />
    <template #alert>
      <div
        v-if="saveFailed && error"
        class="px-(--spacing-md) pb-(--spacing-sm)"
      >
        <Alert
          severity="danger"
          :label="error"
          action-label="Retry"
          @action="submit"
        />
      </div>
    </template>
  </FormDrawer>
  <UnsavedChangesDialog
    :guard="guard"
    data-testid="nested-unsaved-changes-dialog"
  />
</template>
```

## `parts/submit-button.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'

  export interface SubmitButtonProps {
    /** The save is in flight: the button spins. */
    loading?: boolean
  }

  withDefaults(defineProps<SubmitButtonProps>(), { loading: false })

  defineSlots<{
    /** The button label. */
    default(): unknown
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <Button
    variant="primary"
    size="medium"
    :loading="loading"
    type="submit"
    :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
  >
    <slot />
    <Kbd
      meta
      key-name="enter"
      size="small"
      aria-hidden="true"
    />
  </Button>
</template>
```

## `parts/unsaved-changes-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'

  export interface UnsavedChangesDialogProps {
    /** The unsaved-changes guard whose leave dialog this renders. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'dialogProps' | 'labels' | 'keepEditing' | 'discardAndLeave'
    >
  }

  defineProps<UnsavedChangesDialogProps>()
</script>

<template>
  <ConfirmDialog v-bind="guard.dialogProps.value">
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```
