# CreateDrawer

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

`PanelFooter` with two medium `Button`s at the end: an outlined Cancel first, which closes through the unsaved-changes guard and is disabled while the save is in flight, then the primary submit, Add or Save, with `:loading` while the save is in flight.

### K. Certificate import — `SettingsGroup`, `Field`, `Button`, `PanelFooter` (optional)

In the Certificate state the drawer imports a TLS certificate. A `ToggleGroup` picks Server certificate (certificate and private key) or Trusted CA (certificate only), and the section hint follows it. The certificate is a required `Field` with a code-font `Textarea` for the PEM text and an outlined Upload file `Button` beside its label that reads a .pem, .crt or .cer file into the same field and announces the file it loaded. As soon as the text holds a certificate, a details panel reads it in the browser: Issued to, Issued by, Valid from and Expires in a two-column `KeyValueList`, the expiry carrying a `StatusIndicator` (success with the days left, warning within 30 days with a line saying to renew it, danger once expired), and a note when intermediate certificates follow. Text that is not a PEM certificate, an expired certificate and a missing or malformed private key are errors under their fields, shown only after Save, with focus on the first. The private key's description says it is stored encrypted and never shown again. Save closes the drawer and raises a success toast with the expiry date.

### L. Discard guard — `ConfirmDialog` (required)

One `ConfirmDialog v-bind="guard.dialogProps"` from `useLeaveGuard` (through `useDrawerGuard`), with Keep editing (focused) and a danger Discard changes. While the form differs from what it opened with, Escape, an overlay tap and Close open it instead of closing the drawer; a clean form closes at once.

### M. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### N. Nested drawer — `Drawer`, `Select`, `ConfirmDialog`, `Alert` (optional)

The reusable child drawer for a missing item, opened from a `Select` footer option (`Create connector`) inside a large drawer. `parts/nested-form-drawer.vue` is a `medium` drawer over the large one with its own form, Cancel and a primary footer (`submit-label`, Add by default), its own leave guard (`useLeaveGuard` through `useDrawerGuard`, enabled while it is open, so closing it while dirty asks) and its own Keep editing / Discard changes dialog. It takes `v-model:open`, `title`, `description`, `default-values` (copied into its own values on every open, then the guard's baseline), `saving`, `error` and `labels`, and renders the fields in its default slot with `#default="{ values }"`; bind the inputs to `values`. Submit and Try again emit `submit` (event, values): validate them in the handler, keep your field errors beside the slot, then run the request with `saving`, or close it yourself when there is no request. A request that ends with no `error` closes the drawer; a failed one keeps it open with the values and a danger `Alert` with Try again. On save, add the new item to the parent's options and select it in the parent form, which stays open with its own values.

## Data

The block takes its option lists, its starting values and the save state through props and emits the values; it fetches and saves nothing. `CreateDrawerProps`, `CreateDrawerValues`, `CreateDrawerEnvironment` and `CreateDrawerCertificate` are exported from `create-drawer.vue`, and `sample.ts` holds the sample environments, certificates and items. The block never reads the sample: the variants import it and pass it as props. With no `environments` the Environment select offers only Create environment; with no `certificates` the Certificate select offers only the free platform certificate.

The variant drawers in `parts/` (AddRecord, Certificate, CreateEnvironment, FunctionInstance) hold to the same contract: `v-model:open`, a `loading` prop for the save in flight (CreateEnvironment adds `environment-loading` and `v-model:environment-open` for its nested drawer, and takes `environments`, `connected-environments` and `certificates`, the option lists of the Add domain drawer under it; FunctionInstance takes `instances`, `functions`, `error` and `saving` in place of `loading`, and emits a `delete` `(event, record)` from each row that the app confirms), and a `submit` event with the form submit event first and the values second (`AddRecordValues`, a `FunctionInstanceRecord` whose `id` is empty for a new one; CreateEnvironment also emits `create-environment` with `(event, values)`). AddRecord takes `zone`, the domain of the zone: it is the addon after Name and is named in the description. AddRecord also edits: pass `record` (`AddRecordValues`) and it reads Edit record with those values and Save, and `trigger="false"` when a list's own Add record button or row menu opens it through `v-model:open`. FunctionInstance also takes `v-model:edit-key` (the instance open for Edit), emits `edit` with the instance when a row opens it and `retry` after a failed load, and takes `instance-loading` (skeletons hold the form, Save disabled with its reason) and `instance-error`, a message or a typed error that picks its state by status (a danger `Alert` with Try again replaces the form; a 401 or 403 says the person cannot edit the instance and a 404 or 410 that it no longer exists, both without Try again); when `instance-loading` turns false the form fills from `instances`, so fetch an instance the list holds only as a summary before it can be edited, and never let a half-loaded form be saved. Certificate takes `default-values` (`name`, `kind`, `certificate`, `privateKey`; left out, it opens blank) and `now`, the moment the expiry is counted from (left out, the `ConfigProvider` `now`, else the clock when the drawer opens). The drawers never close themselves after a save or announce it: the app runs the request, closes the drawer, updates its records and shows the success toast; a failure leaves the drawer open with the values kept. The variant files simulate that request for the preview.

| Prop                                           | Type                          | What it does                                                                                                                                        |
| ---------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `environments`                                 | `CreateDrawerEnvironment[]`   | Every environment of the account, listed in the Environment select. `[]` by default.                                                                |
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
| `error`                                        | `string`                      | Why the save failed, shown in the danger `Alert` with Try again above the footer; the values stay.                                                  |
| `labels`                                       | `CreateDrawerLabels`          | Copy that replaces the English defaults, key by key.                                                                                                |

| Event                    | Payload           | When                                                                                         |
| ------------------------ | ----------------- | -------------------------------------------------------------------------------------------- |
| `submit`                 | `(event, values)` | A valid Add domain, or Try again in the error alert; `values` adds `host`, the full address. |
| `update:open`            | `(open)`          | The trigger, or Cancel, the close button, the overlay or Escape once the guard allows it.    |
| `update:environmentOpen` | `(open)`          | The Create environment action at the foot of the Environment select.                         |

| Slot      | Props                  | What it does                                           |
| --------- | ---------------------- | ------------------------------------------------------ |
| `trigger` | `{ open: () => void }` | Replaces the Add button; call open to show the drawer. |

The `trigger` slot replaces the Add button and receives `open` to call. Put the menu that starts the task there: the same Add domain form opens from Add environment in the resource's environment menu, with `title` set to Add environment, and from Edit in a domain's row menu (the EditDomain variant).

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { useCreateDomain, useDomainOptions } from '@/api'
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

Then delete `sample.ts` and every import of it.

An environment added to `environments` is selected only after the user chose Create environment; a list that loads or refreshes never changes the choice.

## The list it adds to

The drawer never lists the items it creates: the list lives on the screen the drawer opens over, and the drawer only adds or edits one row of it. Pair it with the list block that holds the item:

- A version child or a resource's item (a domain, an origin, a record, a variable): `view/view-table` on the tab, a flush `Card` with a `DataTable`. Its heading action opens this drawer (`mode="create"`); a row's menu holds Edit, which opens the same drawer with `default-values` set to the row and `mode="edit"`, and Delete, which asks in a `ConfirmDialog` that names the item and what deleting it does, commits with `Delete <object>` (Delete origin) and removes the row with a toast "<name> deleted.". After a save the app updates the list's rows and closes the drawer.
- An ordered program of rules: `view/view-rule-list` with `edit/edit-rule-builder` as its drawer (the EditRule state of that block).

The Origins page (`parts/origins-page.vue`) takes `default-origins`, and the Custom Pages page (`parts/custom-pages-page.vue`) takes `default-pages` and `default-connectors`: the items each list starts with. Empty, each list, and the function instance list, shows an `EmptyState` that says there is none yet.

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

- **Translate or reword through `labels`:** every string lives in `lib/drawer-copy.ts`; pass `labels` with any key (`{ title: 'Adicionar domínio' }`) to replace it. Every part of the block (the record, certificate, environment, function instance, origins and custom pages drawers, and the nested form drawer) takes the same `labels`.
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
- EditDomain: opened from a domain row menu on www.example.com (`defaultValues`, `title`, `mode="edit"`, so the footer reads Save), with the Certificate select showing the covering wildcard.
- AddRecord: the DNS zone record form. Settings holds Name with the zone as an addon, Record type, TTL, Value with the placeholder and helper of the selected type, and Description; Policy holds Policy type, with Weight only for the weighted policy. Name and Value carry the Required marker from the start and turn invalid only after an empty Add record.
- ItemRows: Add origin on the Origins page of a resource, a large drawer whose sections (General, Connection and Options) are `SettingsGroup` headings over `Item` rows in flush cards, saved together by one Add. Name and Protocol are flagged only after Add.
- NestedDrawer: Add page on a resource's Custom Pages, with a Connector select whose Create connector footer option opens `NestedFormDrawer`, a second, medium drawer with Name and Address under a General heading; Create adds the connector, closes the child and selects it back into the page.
- Certificate: Create certificate opened with shop.example.com pasted as a server certificate: the details panel reads Issued to shop.example.com, Issued by Example Test CA and the expiry with the days left; the private key is empty, so Save flags it.
- CreateEnvironment: Create environment with General, Settings (a Deployment policy and a Robots policy `Select` whose helpers say what each choice does), Protection and Branch tracking sections; the IP allowlist `Switch` reveals a `Textarea` of IPv4 addresses and CIDR ranges, the Branch tracking `Switch` reveals the match Mode and the Branch match, a duplicate name or an invalid address is flagged only after Create environment. Opened from Add domain's Environment select it stacks at medium size above that drawer and selects the new environment back.
- SaveError: Add domain after a failed save (`error` set, `defaultOpen`, `defaultValues`): the drawer stays open with acme-store and Production kept, the fieldset released, and a danger Alert with Try again above the footer.
- FunctionInstance: Add function instance (or Edit from a row) with a Function `Select` over `functions`, a Name, and the arguments as a `SchemaForm` built from the chosen function's args schema (its JSON schema `properties`) with a Fields or JSON `ToggleGroup`; a function with no schema properties shows the JSON `CodeEditor` only. The JSON editor marks a parse error, edits there update the fields, changing the function clears the arguments, and required arguments are flagged only after submit. `error` keeps the drawer open with a danger `Alert` and Try again. Each row has Edit and Delete; the variant confirms Delete in a `ConfirmDialog` before it removes the row.
- InstanceLoading: Edit function instance while the instance loads (`edit-key`, `instance-loading`): skeletons in a busy status region hold the form and Save is disabled with its reason.
- InstanceError: the same drawer after the load failed (`instance-error`): a danger Alert with Try again replaces the form; Try again emits `retry`, and the form fills from `instances` once loading ends. A typed error with status 401 or 403 shows that the person cannot edit the instance, and 404 or 410 that it no longer exists, both in a bordered `EmptyState` without Try again.

## Related

- `view/view-table`: the list a create drawer usually opens over.
- `detail/detail-resource`: where Add actions on a resource's tabs open this drawer.
- `account/account-deployment-settings`: the drawer that creates or edits a Deployment Setting, on the page that lists them.
- `create/create-page`: the page a first-level resource creates on from its own module.
- `create/create-deploy-drawer`: the drawer that deploys rather than creates.
- `state/state-form-validation`: the submit-time validation this drawer follows.
- `SettingsGroup`: the band each section is built from; see `skills/azion-ui-form` for fields and validation.
