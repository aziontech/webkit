# CreateWizard API (`create/create-wizard`)

> The sections of [CreateWizard](../create-wizard.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)

The `top-bar/top-bar-creation` header, with no sidebar: a back `IconButton` to the module, the `Brand` linking home, a `Breadcrumb` of the module and the create label, and the account `AppHeaderAccount`. The brand links to `homeHref` (default `/home`) and the account shows `accountName`; pass both from the app session instead of editing the frame. The breadcrumb's last item repeats the create button's label exactly.

### B. Page heading — `PageHeader` (required)

A `PageHeader` in the Wizard's `header` slot, at the top of the content column: the create label as the page's `h1` and one or two sentences on what the resource is and what the last step does. It stays the same on every form step; the Wizard hides it on a choice step, whose chooser carries its own `h1`.

### C. Wizard — `Wizard`, `Wizard.Step` (required)

One `Wizard` labelled with the create label, `v-model` bound to the step index, `submit-label` set to the create label and `loading` bound to the create request. Each step is a `Wizard.Step` with a short noun title and a one-sentence description; the Wizard draws the rail (completed steps reachable, later ones locked), the step heading (`h2`), the "Step 2 of 4" line on a narrow box, and the footer: Previous on the start side and Next on the end side, Next becoming the create action on the last step. The rail is a full-height column on the start side; the page heading goes in the Wizard's `header` slot, in the content column beside it, and the content column scrolls on its own and fades into the footer bar fixed at the bottom of the view. A conditional step is a `Wizard.Step` with `v-if`; the Wizard numbers steps in the order they render. Validation runs in the `next` handler, which calls `preventDefault()` to keep the user on a failed step.

### D. Where it runs — `Input`, `Item`, `Tag`, `Button` (required)

The first step is a chooser, a `Wizard.Step` with `type="choice"`: the Wizard hides the page heading and the footer actions while it is on screen, and picking answers the step and moves on. The chooser is one centered column (`--container-md`): a header with the resource icon in a bordered box, the create label as the `h1` (`text-heading-xs`) and "Select a policy to continue", then a large search `Input` and up to six host rows. The rows are one `radiogroup` named Policies; each row is an `Item variant="option"` (`clickable`, a native `button`) with `role="radio"` and `aria-checked`, which fills the chosen row and shows a check at its end; rows at rest carry no mark. The arrow keys only move the focus along the rows; Enter, Space or a click picks (`onRadioListFocusKeydown` from `@aziontech/ui/utils/radio-list`), because a pick leaves the step. A host missing the module the resource needs carries a small warning `Tag`. A chosen host past the first six is kept visible. A count line tells how many more match, a no-match line replaces the rows, and a Create policy row with a plus closes the list, outside the radio group. Under the list, one ghost small `Button` continues without a host.

### E. Module step — `Card`, `Alert`, `Field`, `Switch` (conditional)

Inserted only when the chosen host has the needed module off. A flush `Card` holds a small warning `Alert` that states the consequence, a horizontal `Field` choice card whose `Switch` turns the module on when the resource is created, and one muted line on what leaving it off means. Leaving it off is allowed.

### F. Field steps — `Card`, `Item`, `SettingsRow`, `Input`, `FieldError` (required)

Each step's fields are `SettingsRow`s in an `Item.List` inside a flush `Card`, the same anatomy as a single page create. Add an Advanced step when the endpoint has optional settings. A large `Input` takes an `aria-label` matching the row title. Next validates only the current step: an empty required field gets `:required` and a `FieldError` with the message, cleared as soon as the field is edited.

### G. Choice cards — `RadioGroup` (optional)

A choice that changes what follows, such as the list type, is a `SettingsRow variant="stacked"` holding a `RadioGroup` with `variant="card"`, each option a `RadioGroup.Item` with its label and `description`. Use it for three to five options that need a sentence each.

### H. Long entry — `Textarea`, `FieldError` (optional)

A stacked row with a five-row `Textarea` whose label, placeholder and guidance follow the choice above it. Its required message is a `FieldError` tied by `aria-describedby`.

### I. Review — `Subheader`, `Alert`, `Card`, `Item`, `Tag`, `Button` (required)

The last step, read-only: four bands under small `Subheader`s (Where it runs, General, List settings, What can reference it), one per step with one Edit back to it; see Review step below.

### J. Create and deploy — `Card`, `Field`, `Input`, `Item`, `RadioGroup` (CreateAndDeploy)

Two steps, Project then Domain and deployment, with the last action reading "Create and deploy".

- **Project.** The `create/create-resource-picker` band, the same paged picker: a flush `Card` titled Project, a lead sentence, a large fluid `ToggleGroup` of Existing project and New project, then either a searchable `Item` list paged five at a time with `Skeleton` rows and a small `ListState` under it for Load more and the no-match line, or a Name `Field`. In New mode the project is configured in place: a Cache Settings `Card` whose policy `Switch`es open their fields, and an Add an origin `SettingsRow` whose `Switch` opens a `RadioGroup variant="card"` of origin types and the type's fields. Each opened field is required only while its switch is on.
- **Domain and deployment.** A read-back `Item` of the bound project with a ghost Change `Button` back to step one (the answer is kept); a Domain `Card` with a `ToggleGroup` of Free platform domain and Your own domain and a preview line of the address traffic arrives on; Environment as a `RadioGroup variant="card"` and Certificate as a `Select`; a Deployment `Card` with Create one or Use existing (the paged picker again); and a collapsed `SettingsGroup` titled Advanced holding only fields that have defaults.
- **Options.** `ServiceWizard` takes `projects` and `deployments`; each picker reads them reactively, so a list that arrives or changes after mount re-renders, keeps the chosen row in view and drops a choice that is no longer offered.
- **After submit.** `ServiceWizard` sends no request: it emits `submit` (`event`, `ServiceWizardValues`) and takes `loading` and `error` (an error toast with Try again), as the access-list page does. Create and deploy shows its loading state while `loading` is on; the consumer then hands the column to `detail/detail-deployment-logs` (InCreateFlow) and ends on `create/create-deploy-success`.
- **Header and leave dialog.** `ServiceWizard` takes `accountName`, `homeHref` and `leaveDescription` like the access-list page.
- **Lists.** `projects`, `deployments`, `errorPages` (the error pages Advanced can bind) and `storageLocations` (what a Storage origin can read from) default to `[]`; each control says when it has nothing to offer. `platformDomainSuffix` is the end of every free platform domain, `.azion.app` by default.
- **Paged lists.** Load more emits `load-more` (`event`, `'projects' | 'deployments'`); while `loadingMore` names that list its placeholder rows show, and the next five rows appear when it clears.

### K. Leaving with typed work — `useLeaveGuard`, `ConfirmDialog` (required)

The header Back and Escape leave the flow (the Wizard draws no Cancel), so both ask first once the form or the chosen policy differs from what the flow opened with: `useLeaveGuard(() => form)` tracks it, Back and Escape `await guard.confirmLeave()` before the page emits `cancel`, and one `ConfirmDialog v-bind="guard.dialogProps"` asks "Unsaved changes" with Keep editing and Discard changes. `leaveDescription` replaces the dialog's message when the flow loses more than a form (a half-provisioned resource, say). A clean form leaves at once, with no dialog, and the browser's own prompt covers a reload or a tab close while dirty. The guard registers with the app-wide route guard, so once the app calls `installLeaveGuard(router)` a link or the browser Back asks too; no `onBeforeRouteLeave` is needed. Escape runs the same path through `useEscapeToCancel(onCancel)`.

CreateAndDeploy does the same: Back to services and Escape ask once the project choice, the project's cache and origin settings or the domain and deployment fields differ from the opened page, and the page emits `cancel` only after a clean leave or Discard changes.

### L. Pipeline — `Card`, `Item`, `Spinner` (optional, preview)

New in 6.0 and preview: its API may change in a minor release. When `stages` is given, the Review step shows the provisioning progress in place of the summary: an ordered list in a flush `Card`, one small `Item` per stage with its label, an optional detail line and its status at the end. A stage `status` is `pending` (an empty circle and Waiting), `running` (a `Spinner` and Running), `success` (a success mark and Done) or `error` (a danger mark, Failed and the reason as the detail). The page owns the stages and updates them as its requests settle; keep `loading` on until the last stage ends, then hand off as after any create. The page announcer (`useAnnouncer`) reads the running or failed stage as it changes.

## Data

The block keeps the form as a local draft, validates each step and emits `submit` with the values; it sends no request. `CreateWizardPolicy`, `CreateWizardValues`, `CreateWizardSubmission` and `CreateWizardProps` are exported from `create-wizard.vue`, and `sample.ts` holds the sample policies, projects and deployments. The block never reads the sample: the variants import it and pass it as props. With no `policies` the chooser says there is none yet and keeps Create policy and Continue without a policy. The page owns the request: it sets `loading` while it runs, and on failure sets `error`, which the block shows in an error toast with Try again; on success the page opens the list inside `leaveWithoutAsking`, so the leave guard does not ask about a list that was just created, and shows the toast.

| Prop | Type | What it does |
| --- | --- | --- |
| `policies` | `CreateWizardPolicy[]` | The policies Where it runs offers; `ready` says whether IP filtering is on in each. `[]` by default. |
| `defaultStep` | `CreateWizardStep` | The step the wizard opens on; `where-it-runs` by default. |
| `defaultPolicy` | `string` | The policy already picked; empty, Where it runs waits for an answer. |
| `defaultValues` | `Partial<CreateWizardValues>` | The Name, Type and List the form starts from. |
| `loading` | `boolean` | The create request is in flight; Create access list spins and the wizard locks. |
| `error` | `string` | Why the request failed, the description of the error toast with Try again. |
| `stages` | `CreateWizardStage[]` | The provisioning stages `{ id, label, status, detail? }`; shown on Review while set. |
| `accountName` | `string` | The account in the header; left out, a neutral avatar. |
| `homeHref` | `string` | Where the brand links; `/home` by default. |
| `leaveDescription` | `string` | Replaces the message of the Unsaved changes dialog. |
| `listHref` | `string` | Where the list crumb links; `/access-lists` by default. |
| `labels` | `CreateWizardLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Create access list on a valid form, and Try again in the error toast; `values` adds the `policy` and `enableModule`. |
| `cancel` | `(event)` | The header Back or Escape, once the user confirms leaving a dirty form. |
| `create-policy` | `(event)` | The Create policy row of Where it runs; the page opens policy creation, in a drawer or a new tab. |

To go live, render the block from a page that owns the policies and the request:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
  import { useRouter } from 'vue-router'

  import { useCreateAccessList, usePolicies } from '@/api'
  import CreateWizard, { type CreateWizardSubmission } from './create-wizard.vue'

  const router = useRouter()
  const { data: policies } = usePolicies()
  const { mutate, pending, error } = useCreateAccessList()
  const create = async (_event: MouseEvent, values: CreateWizardSubmission) => {
    await mutate(values)
    await leaveWithoutAsking(() => router.replace('/access-lists'))
    toast.success(`${values.name} created.`)
  }
</script>

<template>
  <CreateWizard
    :policies="policies ?? []"
    :loading="pending"
    :error="error ? 'The service did not answer. Check your connection and try again.' : ''"
    @submit="create"
    @cancel="router.push('/access-lists')"
  />
</template>
```

Then delete `sample.ts` and every import of it.
