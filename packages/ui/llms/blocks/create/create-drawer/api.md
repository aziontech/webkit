# CreateDrawer API (`create/create-drawer`)

> The sections of [CreateDrawer](../create-drawer.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

create domain; add domain; create domain form; add domain drawer; edit domain; new domain; create drawer; custom domain; criar domínio; adicionar domínio; novo domínio; create in drawer; add record; add environment; criar em gaveta; form drawer; side drawer form; add item drawer; edit drawer; dns record form; nested resource form; gaveta de formulário; adicionar registro; formulário lateral; add origin drawer; form in drawer; formulário em gaveta; nested drawer; stacked drawers; drawer on drawer; create related item; create option in select; child form; gaveta aninhada; gavetas empilhadas; criar item relacionado; add page; create connector in drawer; build and deployment; build deployment settings; deployment settings; deployment defaults; deploy configuration; workload deployment defaults; build settings; configurações de build; configurações de deploy; implantação; create deployment settings; deployment settings drawer; criar configuração de deploy; certificate; upload certificate; tls certificate; pem; certificate expiry; certificado; importar certificado; certificado tls; create environment; environment form; ip allowlist; branch tracking; function instance; function arguments; schema form in drawer; criar ambiente; instância de função; edit loading; load error in drawer; carregando instância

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

The block takes its option lists, its starting values and the save state through props and emits the values; it fetches and saves nothing. `CreateDrawerProps`, `CreateDrawerValues`, `CreateDrawerEnvironment` and `CreateDrawerCertificate` are exported from `create-drawer.vue`, and `sample.ts` holds the environments and certificates the block renders when those props are left out.

The variant drawers in `parts/` (AddRecord, Certificate, CreateEnvironment, DeploymentSettings, FunctionInstance) hold to the same contract: `v-model:open`, a `loading` prop for the save in flight (CreateEnvironment adds `environment-loading` and `v-model:environment-open` for its nested drawer, and takes `environments`; FunctionInstance takes `instances`, `functions`, `error` and `saving` in place of `loading`, and emits a `delete` `(event, record)` from each row that the app confirms), and a `submit` event with the form submit event first and the values second (`AddRecordValues`, `DeploymentSettingsValues`, a `FunctionInstanceRecord` whose `id` is empty for a new one; CreateEnvironment also emits `create-environment` with `(event, values)`). AddRecord also edits: pass `record` (`AddRecordValues`) and it reads Edit record with those values and Save, and `trigger="false"` when a list's own Add record button or row menu opens it through `v-model:open`. FunctionInstance also takes `v-model:edit-key` (the instance open for Edit), emits `edit` with the instance when a row opens it and `retry` after a failed load, and takes `instance-loading` (skeletons hold the form, Save disabled with its reason) and `instance-error`, a message or a typed error that picks its state by status (a danger `Alert` with Try again replaces the form; a 401 or 403 says the person cannot edit the instance and a 404 or 410 that it no longer exists, both without Try again); when `instance-loading` turns false the form fills from `instances`, so fetch an instance the list holds only as a summary before it can be edited, and never let a half-loaded form be saved. Certificate takes `default-values` (`name`, `kind`, `certificate`, `privateKey`; pass `{}` to open blank, left out the sample renders) and `now`, the moment the expiry is counted from (left out, the `ConfigProvider` `now`, else the clock when the drawer opens). They never close themselves after a save or announce it: the app runs the request, closes the drawer, updates its records and shows the success toast; a failure leaves the drawer open with the values kept. The variant files simulate that request for the preview.

| Prop | Type | What it does |
| --- | --- | --- |
| `environments` | `CreateDrawerEnvironment[]` | Every environment of the account, listed in the Environment select. |
| `connectedEnvironments` | `string[]` | The environments the resource already publishes to; picking another one says it connects it. |
| `certificates` | `CreateDrawerCertificate[]` | The certificates Bring my own domain can pick; the one covering the address is preselected. |
| `defaultValues` | `Partial<CreateDrawerValues>` | The values the form opens on (the edited domain); every open resets to them. |
| `title` | `string` | The trigger label, drawer title and form name (`Add domain`). |
| `description` | `string` | The muted line under the title. |
| `submitLabel` | `string` | The footer button label; empty reads Add, or Save when `mode` is `edit`. |
| `mode` | `'create' \| 'edit'` | Whether the drawer adds or edits an item; picks the default footer label. `create` by default. |
| `open` (`v-model:open`) | `boolean` | Whether the drawer is open; the page closes it after a successful save. |
| `defaultOpen` | `boolean` | Opens the drawer on mount. |
| `environmentOpen` (`v-model:environment-open`) | `boolean` | Set when Create environment is picked; the page opens its Create environment drawer, and an environment it then adds to `environments` is selected. |
| `loading` | `boolean` | The save is in flight: the fieldset locks and the footer button spins. |
| `error` | `string` | Why the save failed, shown in the danger `Alert` with Try again above the footer; the values stay. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | A valid Add domain, or Try again in the error alert; `values` adds `host`, the full address. |
| `update:open` | `(open)` | The trigger, or Cancel, the close button, the overlay or Escape once the guard allows it. |
| `update:environmentOpen` | `(open)` | The Create environment action at the foot of the Environment select. |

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

An environment added to `environments` is selected only after the user chose Create environment; a list that loads or refreshes never changes the choice.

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

## Variants

- `Default` — primary (the files of the block page)
- `AddEnvironment` — The same form opened from Add environment in the resource environment menu, titled and saved as Add environment.
- `EditDomain` — Edit from a domain row menu: the drawer opens on www.example.com as a domain of its own with `mode="edit"`, so the Certificate select shows with example.com wildcard and the footer reads Save.
- `AddRecord` — Closed until Add record opens it, here as a DNS zone renders it: Name with the zone as an addon, Record type, TTL, Value with the placeholder and helper of the selected type, and Description under Settings; Policy type under Policy, with Weight appearing only for the weighted policy. Save on an empty form flags Name and Value as required.
- `ItemRows` — An in-context add whose body is the settings layout: an Origins page inside the storefront resource whose heading action opens a large right-side drawer, and inside it section-titled groups of `Item` rows, each a small heading over a flush `Card`, saved together by the one Add origin in the footer. An origin lives inside its resource, so it adds in a drawer; a first-level resource such as a service creates on a page instead. General, Connection and Options are the sections. The drawer clears its fields and errors each time it opens, so its content stays in place while it closes. Name and Protocol flag only after Add origin is pressed. Built from `PageHeader`, `SettingsRow`, `Button`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Input`, `Select`, `Switch` and `FieldError`. The page is a page body for ConsoleLayout.
- `NestedDrawer` — A create drawer whose select needs another item of the same resource that may not exist yet: the Custom pages page of the storefront resource opens a large Add page drawer, and the Create connector action row pinned to the foot of its Connector select opens `parts/nested-form-drawer.vue`, a reusable medium drawer stacked above it with its own form, footer, leave guard and Keep editing / Discard changes dialog. Page and connector both live inside the resource, so both create in drawers; a first-level resource such as a service is never created this way, it creates on a page. Saving the child closes it and selects the new connector back into the page; with `saving` set, Create spins first, and an `error` keeps the child open with Try again. Each drawer is its own scoped save, and each clears its fields and errors when it opens, so its content stays in place while it closes. Built from `PageHeader`, `SettingsGroup`, `SettingsRow`, `Button`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Input`, `Select`, `FieldError` and `Alert`. The page is a page body for ConsoleLayout.
- `DeploymentSettings` — The drawer that creates a Deployment Setting, opened from the Create deployment settings heading action of a Build and deployment settings panel. A form drawer with the title and its description, a General section with the required Name, an optional Description and the Active switch, and a Routing and policy section with the Strict or Flexible binding policy, the Single or Versioned deployment version policy and the Share across services switch, then a submit footer. The form resets every time the drawer opens, never on close, and Name only reads as required once the form is submitted empty. Built from `SettingsGroup`, `Drawer`, the `Panel` parts, `Field` with `Input`, `Textarea` and `Switch` choice cards, `RadioGroup`, `Field.Legend`, `FieldError`, `Hint` and `Button`.
- `Certificate` — Create certificate: a Server certificate or Trusted CA `ToggleGroup`, a PEM `Textarea` with Upload file, a details panel read from the pasted certificate (issued to, issued by, valid from, and the expiry with a `StatusIndicator` that warns within 30 days and blocks an expired one) and, for a server certificate, the private key; opened with a sample certificate pasted and the key empty.
- `CreateEnvironment` — Create environment: Name, Description, a Deployment policy and a Robots policy Select whose helpers say what each choice does, an IP allowlist Switch that reveals a Textarea of IPv4 addresses and CIDR ranges checked on submit, and a Branch tracking Switch that reveals the match Mode and the Branch match. It opens on its own at large size, or stacked at medium size above Add domain from the Environment select's Create environment option, and the new environment comes back selected.
- `FunctionInstance` — Add or edit a function instance from a resource's instance list: a Function Select and a Name, then the function's arguments as a `SchemaForm` built from the schema it declares, with a Fields or JSON `ToggleGroup`; the JSON view is a `CodeEditor` whose edits update the fields and whose parse errors show as markers. Required arguments show their messages only after submit, and changing the function clears the arguments. A function with no schema properties takes JSON only. The drawer is controlled (`functions`, `saving`, `error` with Try again), and each row's Delete emits `delete`, confirmed here in a `ConfirmDialog` that names the instance and what deleting it does, with a danger Delete function instance and a toast naming it once deleted.
- `InstanceLoading` — Edit function instance while the instance's arguments load (`instance-loading` with `edit-key`): the title and footer stay, a busy `status` region of `Skeleton`s shaped like the General and Arguments groups holds the form, and Save is disabled with its reason, so nothing half-loaded can be sent.
- `InstanceError` — Edit function instance after the instance failed to load (`instance-error`): a danger `Alert` titled Could not load resize-product-images with the reason and Try again replaces the form, Save stays disabled with its reason, and Try again emits `retry` with the instance; once the app clears the error and loading ends, the form fills from `instances`. A typed error picks the state by status: 401 or 403 says the person cannot edit it, 404 or 410 that it no longer exists, both without Try again.
- `SaveError` — Add domain after a failed save: the drawer stays open with acme-store and Production kept, the fieldset released, and a danger `Alert` above the footer says the domain was not added, with Try again.

Each variant is the same screen in another state: `get_block("create/create-drawer", { variant })`, or the file under `blocks/create/create-drawer/variants/`.
