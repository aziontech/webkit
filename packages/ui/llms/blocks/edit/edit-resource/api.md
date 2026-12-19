# EditResource API (`edit/edit-resource`)

> The sections of [EditResource](../edit-resource.md) this page holds in full: Building blocks, Data, Live on API v6.

## Building blocks

### A. Resource tabs — `PageTabs`, `Tabs` (optional)

A full-bleed `PageTabs` with one `Tabs.Trigger` per tab, Settings last, in a `sticky top-0` wrapper on the canvas fill so it stays in view while the layout scrolls. A resource draws the same five tabs as its overview page (`detail/detail-resource`): Overview, Versions, Build, Deployments, Settings; picking another tab leaves the settings page for that tab of the overview. A first-level resource with no tabs drops this bar and renders the page at its own settings route. When the app already draws the resource's tabs (its page owns `PageTabs` and renders this block as the Settings panel), pass `:page-tabs="false"`: ProjectSettings, `SettingsTabPage` and `DeployableSettingsPage` then render the body alone, without the bar and its hidden `h1`, so the page never shows two tab bars.

### B. Page heading — `PageHeader` (required)

A small `PageHeader` titled Settings with one sentence about what these settings cover. It sits at the top of the form column, inside the scrolling region. Under the resource tabs it is an `h2` (`heading-level="2"`): the page's only `h1` is the resource name, visually hidden before the tabs (the layout's breadcrumb shows it). A first-level resource with no tabs keeps the `PageHeader` as its `h1`.

### C. Settings sections — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `FieldError`, `Switch` (required)

One `form` with a `fieldset` and a visually hidden legend; while saving, every field turns read-only. Each `SettingsGroup` has a title, a `hint` and an `anchor` for deep links, over a flush `Card :padded="false"` with an `Item.List` of `SettingsRow`s. Text values are large `Input`s; an empty Name flags on Save with a required `FieldError` and takes focus; on and off values are `Switch`es in compact rows. Sections run in a fixed order: General first, optional groups in the middle, Status or Danger zone last. Every state with a save bar runs through it (`useSettingsDraft` builds on `useLeaveGuard`, so a dirty form also asks before a route change once the app has called `installLeaveGuard(router)`), and `SettingsSaveBar` renders the leave dialog when it is handed the guard, so no copy hand-rolls its own dirty check. See `skills/azion-ui-form`.

### D. Locked settings — `Tooltip`, `Switch`, `Tag` (optional)

A setting the user cannot change here (a paid module, a module that is always on) keeps its row with a `readonly` `Switch` (never `disabled`, which leaves the tab order and hides the reason from keyboard, touch and screen-reader users) inside a `Tooltip` that says why, which opens on focus and long-press too. A module that comes with a paid plan (a subscription module) says so with an **Upgrade to Pro** `Tag` beside its title, never a Contact sales link: in the row's `title` slot, the title then an `accent` `small` `Tag`. Keep the way out out of the description: `SettingsRow` clamps its description to two lines, so on a phone the end of the sentence is cut off.

### E. Save bar — `SaveBar`, `Button` (required)

Hidden at rest. On the first edit a `SaveBar` slides up at the bottom of the scroll region (it is the sibling of the `layout-column-form` column, never inside it, so its border and fill span the region) with the unsaved-changes label, an optional muted hint, and an outlined Discard beside a primary Save, both medium (stacked under the label on small screens). While saving, every field is read-only (a control with no read-only state is disabled), Save shows its loading state and Discard is disabled. The bar leaves when Save lands or when Discard restores the record. In ProjectSettings a failed save (`error`) keeps the edits and raises a `toast` error, "The project settings weren't saved.", with Retry.

### F. Conditional fields — `SettingsRow`, `Input`, `FieldError` (optional)

When one choice decides which fields apply (a connector, a scope, a template), the choice (a `Select` or `RadioGroup` choice cards (`variant="card"`)) comes first and the rows it unlocks follow it inside the same `Card`, entering with `animate-content-enter`. Hidden rows keep no value that Save sends. Credentials are `PasswordInput`s that cannot be read back after Save, and the row says so. A free-text field that may carry a credential (Custom headers) never ships one in its sample or default: the sample is a plain header (`X-Stream-Source:acme-edge`), and a copy that needs a token sends it through its own `PasswordInput` row, never through text anyone looking at the screen can read. In DataStream the workload scope is `RadioGroup` choice cards (`variant="card"`); the Sampling band appears only when the stream collects from every workload, and Sampling rate is a `NumberInput` with a `%` suffix.

### G. Template editor — `SettingsRow`, `FieldError` (optional)

A setting whose value is a document (a JSON data set) gets a stacked row, under the `Select` that picks the template. A preset is read-only: its document shows in a `CodeBlock` with Copy, and the row says how to edit (choose Custom template). A custom document is a `CodeEditor` (`language="json"`, a fixed `height`), checked on Save (`Write the data set as a JSON object.`); it passes `:loader="loadMonaco"` (the loader from the `code-editor` spec, with the JSON worker) so JSON is validated as you type, and keeps plain line numbers: `pad-line-numbers` is for full-page editors, not a fixed-height field in a form.

### H. Section warnings and server errors — `SettingsGroup`, `Button` (optional)

A setting with a side effect beyond this resource carries a warning `Alert` above its section's `Card` while it is on (`Saving a stream with sampling on turns off every other data stream in this account.`). A server rejection scoped to one section follows the state-form-validation rule (`state/state-form-validation`, SectionRejected): one danger `Alert` above that section that says what happened and that nothing else was lost, with the recovery action on it (`Send test record`); the field it concerns turns invalid with its own one-line reason and takes the focus. Never a toast, never a summary at the top of the page. Saving a settings page is not a build or deploy, so the state-async-submit toast with Edit and Redeploy does not apply here.

### I. Leave guard — `Tabs`, `SaveBar` (optional)

`useLeaveGuard(() => form, { scope: 'tab' })` (from `@aziontech/ui/use-leave-guard`, built on `useUnsavedChanges`) keeps the saved baseline: `isDirty` drives the save bar and the `dirty` mark on the Settings `Tabs.Trigger` (a dot after the label, "Unsaved changes" for screen readers), `commit()` moves the baseline after a save and `discard()` restores it. Leaving while dirty (another tab, another route through `onBeforeRouteLeave(() => confirmLeave())`, a reload) asks first: the composable warns on `beforeunload` and drives one `ConfirmDialog` bound with `v-bind="dialogProps"`, whose actions are Keep editing, Discard changes and, when `onSave` is given, Save changes, which saves and then leaves. The guard registers with the app-wide route guard: once the app calls `installLeaveGuard(router)`, a route change asks with no wiring, and leaving the Settings tab for a sibling tab route asks too; `scope: 'tab'` also asks when only a legacy `?tab=` query changes, because the draft lives in the Settings tab (DataStream is a whole page and keeps the default `page` scope). The page still exposes the check as `confirmLeave()` for an app without that hook: `onBeforeRouteLeave(() => pageEl.value?.confirmLeave() ?? true)`. See `skills/azion-ui-form`.

### J. Changed elsewhere — `Alert`, `ConfirmDialog`, `Button`, `SaveBar` (optional)

When the record was saved by someone else after the form opened, a warning `Alert` sits between the heading and the first section: a bold "Changed elsewhere." lead, one sentence that says nothing was lost and what Save will do, and a secondary Reload button in its action slot. Save does not overwrite silently: it opens a `ConfirmDialog` (kind `primary`) with Go back and Overwrite and save. Reload swaps the edits for the saved values and the notice becomes an info `Alert` "Edits discarded." with Undo, which brings the edits back. The save bar's hint and Discard label follow the notice ("Saving overwrites the version saved elsewhere.", "Discard and reload"). This is the state-form-validation rule (`state/state-form-validation`, SectionRejected) applied to an edit: one message above the form, the recovery action on it.

### K. Danger zone — `SettingsGroup`, `Card`, `SettingsRow`, `Button`, `Input` (optional)

The last section, titled Danger zone with the hint "Actions that cannot be undone.", holds one compact `SettingsRow` per irreversible action with a medium danger `Button` and a trash icon. The action opens a `ConfirmDialog` at its small width: a warning `Alert` that it cannot be reversed, one paragraph on what goes with it and a docs link (a `Link inline`, since it sits inside the sentence), then the typed confirmation `ConfirmDialog` draws from `confirmation-phrase`: "Type `name` to confirm." over an `Input` labelled by it. The title and the trigger read Delete plus the noun (`deleteAction(noun)` in the copy catalog: "Delete project", "Delete resource"), and the paragraph is `deleteConsequence(noun)`. The confirm button names the resource (`deleteAction(name)`: "Delete edge-app"), so its accessible name never repeats the row's "Delete project" trigger. The danger confirm button stays disabled until the typed name matches exactly (case-sensitive) and shows its loading state while the request runs; Enter in the input confirms. See `edit/edit-delete-dialog`.

### L. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

ProjectSettings takes the saved settings through props and emits the values on Save; it fetches nothing and saves nothing. `EditResourceProject` and `EditResourceProps` are exported from `edit-resource.vue`, and `sample.ts` holds the sample project the block renders when `resource` is left out. StaleRecord passes `defaultDraft` and `stale`, and DangerZone fills the `sections` slot; the other states are separate screens with their own fields. Those settings pages (`CacheSettingsPage`, `DeployableSettingsPage`, `PolicySettingsPage`, `ProtocolsPage`, `ResourceSettingsPage`, `WafSettingsPage`) keep the same contract: each takes its saved `record` (the `sample.ts` record when left out), `loading` and `error`, and emits `submit` (`event`, `values`) on Save; it saves nothing itself. The form becomes the new baseline when `loading` turns off with no `error`, and keeps the edits when `error` is set. `DeployableSettingsPage` carries the domains inside `record` (`record.domains`), so an added or removed domain makes the form dirty and goes out with `submit`; it also takes `deleting` and `pageTabs`, and emits `delete` (`event`). The deploys of CacheSettings and Protocols report through the package run store (`useAsyncRun`), so their toast outlives the page. The variant files stand in for the requests.

| Prop | Type | What it does |
| --- | --- | --- |
| `resource` | `EditResourceProject` | The saved settings; the form opens on them and Discard returns to them. A new value resets the form. |
| `defaultDraft` | `Partial<EditResourceProject>` | Unsaved edits the form opens with on top of `resource`, so the save bar is up. |
| `stale` | `EditResourceProject` | The version saved elsewhere after the form opened: the Changed elsewhere notice, Reload with Undo, and the overwrite question on Save. |
| `loading` | `boolean` | The save is in flight: the fields turn read-only, Discard disables and Save spins. When it turns off with no `error`, the bar leaves. |
| `error` | `string` | Why the save failed, the description of the error toast with Retry; the edits stay. |
| `pageTabs` | `boolean` | Draws the resource's own tab bar and hidden `h1`; `false` renders the body alone inside the app's tabs. `true` by default. |
| `labels` | `EditResourceLabels` | Copy that replaces the English defaults of every settings page, key by key. |
| `v-model:tab` | `EditResourceTab` | The active page tab, `settings` by default; bind it to the route and open the overview page for any other tab. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save with a valid Name; `values` is the whole settings. |
| `discard` | `(event)` | Discard; the form is already back on the saved values. |

| Slot | What it holds |
| --- | --- |
| `sections` | Sections after Subscription modules, inside the form, such as the Danger zone. |

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import EditResource, { type EditResourceProject } from './edit-resource.vue'

  const { data } = useProject()
  const { pending, error, run } = useSaveProject()
  const save = (_event: Event, values: EditResourceProject) => run(values)
</script>

<template>
  <EditResource
    v-if="data"
    :resource="data"
    :loading="pending"
    :error="error ? 'Check your connection and save again.' : ''"
    @submit="save"
  />
</template>
```

Then delete `sample.ts` and its import.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review; a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

Each settings variant reads one record and saves it back; the page that renders the block sends the requests and drives `loading` and `error`.

| Variant / event | API v6 (per the review) | Method |
| --- | --- | --- |
| every variant, the record | the resource's item endpoint | `GET`, path not pinned yet |
| every variant, Save | the same item | write method and path not pinned yet |
| DataStream, the record | the data stream item: `inputs[]`, `transform[]`, `outputs[]` | `GET`, path not pinned yet |
| DataStream `submit` | the same three lists, built by `toAzionDataStream` | write method and path not pinned yet |
| WafSettings | No v6 source for WAF tuning | see below |

**DataStream.** API v6 holds a stream as three lists instead of the form's one flat record, and its outputs are discriminated by type. `azion-data-stream.ts` maps between the two:

| Form field (`DataStreamRecord`) | v6 (`AzionDataStream`) | Notes |
| --- | --- | --- |
| `name`, `active` | the stream |  |
| `source`, `scope`, `workloads`, `sampling`, `samplingRate` | `inputs[0]` | `workloads` only with `scope: 'filtered'`, `sampling` only with `'all'` |
| `template`, `templateName`, `dataSet` | `transform[0]` | `templateName` and `dataSet` only for the custom template |
| `connector` | `outputs[0].type` | the discriminator; its name is not pinned yet |
| `url`, `payloadFormat`, `lineSeparator`, `headers` | `outputs[0]` with `type: 'standard'` |  |
| `bootstrapServers`, `topic` | `outputs[0]` with `type: 'kafka'` |  |
| `bucket`, `region`, `accessKey`, `secretKey` | `outputs[0]` with `type: 's3'` |  |
| `analyticsUrl`, `apiKey` | `outputs[0]` with `type: 'analytics'` |  |

The names inside each entry are not pinned yet, so the adapter uses the form's own names; rename them in `azion-data-stream.ts` alone once the contract lands. A save sends only the fields of the chosen connector, scope and template, so a hidden row never ships a value. The form edits the first input, transform and output; `toAzionDataStream(record, saved)` keeps every other entry of the saved stream as it was, so a stream with two outputs never loses one on Save.

**No v6 source: WAF tuning.** The review finds no v6 source for tuning a WAF. WafSettings keeps its form, because the pattern needs it: while the app has no endpoint, render it with every field read-only and the SaveBar off, under an info `Alert` that says the settings cannot be changed here yet, never a form whose Save goes nowhere.
