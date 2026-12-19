# CreateDrawer API (`create/create-drawer`)

> The sections of [CreateDrawer](../create-drawer.md) this page holds in full: Data.

## Data

The block takes its option lists, its starting values and the save state through props and emits the values; it fetches and saves nothing. `CreateDrawerProps`, `CreateDrawerValues`, `CreateDrawerEnvironment` and `CreateDrawerCertificate` are exported from `create-drawer.vue`, and `sample.ts` holds the environments and certificates the block renders when those props are left out.

The variant drawers in `parts/` (AddRecord, Certificate, CreateEnvironment, DeploymentSettings, FunctionInstance) hold to the same contract: `v-model:open`, a `loading` prop for the save in flight (CreateEnvironment adds `environment-loading` and `v-model:environment-open` for its nested drawer, and takes `environments`; FunctionInstance takes `instances`, `functions`, `error` and `saving` in place of `loading`, and emits a `delete` `(event, record)` from each row that the app confirms), and a `submit` event with the form submit event first and the values second (`AddRecordValues`, `DeploymentSettingsValues`, a `FunctionInstanceRecord` whose `id` is empty for a new one; CreateEnvironment also emits `create-environment` with `(event, values)`). FunctionInstance also takes `v-model:edit-key` (the instance open for Edit), emits `edit` with the instance when a row opens it and `retry` after a failed load, and takes `instance-loading` (skeletons hold the form, Save disabled with its reason) and `instance-error`, a message or a typed error that picks its state by status (a danger `Alert` with Retry replaces the form; a 401 or 403 says the person cannot edit the instance and a 404 or 410 that it no longer exists, both without Retry); when `instance-loading` turns false the form fills from `instances`, so fetch an instance the list holds only as a summary before it can be edited, and never let a half-loaded form be saved. They never close themselves after a save or announce it: the app runs the request, closes the drawer, updates its records and shows the success toast; a failure leaves the drawer open with the values kept. The variant files simulate that request for the preview.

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
| `error` | `string` | Why the save failed, shown in the danger `Alert` with Retry above the footer; the values stay. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | A valid Add domain, or Retry in the error alert; `values` adds `host`, the full address. |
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
