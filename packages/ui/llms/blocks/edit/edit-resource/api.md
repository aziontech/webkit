# EditResource API (`edit/edit-resource`)

> The sections of [EditResource](../edit-resource.md) this page holds in full: Asked as, Building blocks, Data, Copy, Settings that deploy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Settings that deploy](#settings-that-deploy) · [Variants](#variants)

## Asked as

settings page; resource settings; settings of one resource; resource settings page; settings tab; application settings; workload settings; firewall settings; edit settings; página de configurações; configurações do recurso; aba de configurações; save bar; unsaved changes bar; sticky save bar; discard and save; commit bar; barra de salvar; alterações não salvas; salvar alterações; edit resource; editar recurso; data stream; data stream settings; log streaming; stream destination; sampling; log template; configurações do data stream; envio de logs; streaming de logs; stale record; changed elsewhere; overwrite changes; conflict on save; danger zone; delete resource; type the name to confirm; zona de perigo; excluir recurso; alterado em outro lugar; leave page guard; unsaved changes dialog; cache settings; cache policy; browser cache; edge cache; tiered cache; configurações de cache; protocol settings; https ports; http/3; tls version; mutual authentication; mtls; autenticação mútua; waf settings; waf rule set; threat sensitivity; configurações do waf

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

Hidden at rest. On the first edit a `SaveBar` slides up at the bottom of the scroll region (it is the sibling of the `layout-column-form` column, never inside it, so its border and fill span the region) with the unsaved-changes label, an optional muted hint, and an outlined Discard beside a primary Save, both medium (stacked under the label on small screens). The account settings pages end with the same band. While saving, every field is read-only (a control with no read-only state is disabled), Save shows its loading state and Discard is disabled. The bar leaves when Save lands or when Discard restores the record. On every settings page a failed save (`error`) keeps the edits and raises a `toast` error, "The project settings weren't saved." ("The settings weren't saved." on the other pages), with the reason and Try again; the deploys of CacheSettings and Protocols report it in their run toast.

### F. Conditional fields — `SettingsRow`, `Input`, `FieldError` (optional)

When one choice decides which fields apply (a connector, a scope, a template), the choice (a `Select` or `RadioGroup` choice cards (`variant="card"`)) comes first and the rows it unlocks follow it inside the same `Card`, entering with `animate-content-enter`. Hidden rows keep no value that Save sends. Credentials are `PasswordInput`s that cannot be read back after Save, and the row says so. A free-text field that may carry a credential (Custom headers) never ships one in its sample or default: the sample is a plain header (`X-Stream-Source:acme-edge`), and a copy that needs a token sends it through its own `PasswordInput` row, never through text anyone looking at the screen can read. In DataStream the workload scope is `RadioGroup` choice cards (`variant="card"`); the Sampling band appears only when the stream collects from every workload, and Sampling rate is a `NumberInput` with a `%` suffix.

### G. Template editor — `SettingsRow`, `FieldError` (optional)

A setting whose value is a document (a JSON data set) gets a stacked row, under the `Select` that picks the template. A preset is read-only: its document shows in a `CodeBlock` with Copy, and the row says how to edit (choose Custom template). A custom document is a `CodeEditor` (`language="json"`, a fixed `height`), checked on Save (`Write the data set as a JSON object.`); it passes `:loader="loadMonaco"` (the loader from the `code-editor` spec, with the JSON worker) so JSON is validated as you type, and keeps plain line numbers: `pad-line-numbers` is for full-page editors, not a fixed-height field in a form.

### H. Section warnings and server errors — `SettingsGroup`, `Button` (optional)

A setting with a side effect beyond this resource carries a warning `Alert` above its section's `Card` while it is on (`Saving a stream with sampling on turns off every other data stream in this account.`). A server rejection scoped to one section follows the state-form-validation rule (`state/state-form-validation`, SectionRejected): one danger `Alert` above that section that says what happened and that nothing else was lost, with the recovery action on it (`Send test record`); the field it concerns turns invalid with its own one-line reason and takes the focus. Never a toast, never a summary at the top of the page. Saving a settings page is not a build or deploy, so the state-async-submit toast with Edit and Redeploy does not apply here.

### I. Leave guard — `Tabs`, `SaveBar` (optional)

`useLeaveGuard(() => form, { scope: 'tab' })` (from `@aziontech/ui/use-leave-guard`, built on `useUnsavedChanges`) keeps the saved baseline: `isDirty` drives the save bar and the `dirty` mark on the Settings `Tabs.Trigger` (a dot after the label, "Unsaved changes" for screen readers), `commit()` moves the baseline after a save and `discard()` restores it. Leaving while dirty (another tab, another route through `onBeforeRouteLeave(() => confirmLeave())`, a reload) asks first: the composable warns on `beforeunload` and drives one `ConfirmDialog` bound with `v-bind="dialogProps"`, whose actions are Keep editing, Discard changes and, when `onSave` is given, Save changes, which saves and then leaves. The guard registers with the app-wide route guard: once the app calls `installLeaveGuard(router)`, a route change asks with no wiring, and leaving the Settings tab for a sibling tab route asks too; `scope: 'tab'` also asks when only a legacy `?tab=` query changes, because the draft lives in the Settings tab (DataStream is a whole page and keeps the default `page` scope). The page still exposes the check as `confirmLeave()` for an app without that hook: `onBeforeRouteLeave(() => pageEl.value?.confirmLeave() ?? true)`. See `skills/azion-ui-form`.

### J. Changed elsewhere — `Alert`, `ConfirmDialog`, `Button`, `SaveBar` (optional)

When the record was saved by someone else after the form opened, a warning `Alert` sits between the heading and the first section: a bold "Changed elsewhere." lead, one sentence that says nothing was lost and what Save will do, and a secondary Reload button in its action slot. Save does not overwrite silently: it opens a `ConfirmDialog` (`variant="primary"`) with Go back and Overwrite and save. Reload swaps the edits for the saved values and the notice becomes an info `Alert` "Edits discarded." with Undo, which brings the edits back. The save bar's hint and Discard label follow the notice ("Saving overwrites the version saved elsewhere.", "Discard and reload"). This is the state-form-validation rule (`state/state-form-validation`, SectionRejected) applied to an edit: one message above the form, the recovery action on it.

### K. Danger zone — `SettingsGroup`, `Card`, `SettingsRow`, `Button`, `Input` (optional)

The last section, titled Danger zone with the hint "Actions that cannot be undone.", holds one compact `SettingsRow` per irreversible action with a medium danger `Button` and a trash icon. The action opens a `ConfirmDialog` at its small width: a warning `Alert` that it cannot be reversed, one paragraph on what goes with it and a docs link (a `Link inline`, since it sits inside the sentence), then the typed confirmation `ConfirmDialog` draws from `confirmation-phrase`: "Type `name` to confirm." over an `Input` labelled by it. The title and the trigger read Delete plus the noun (`deleteAction(noun)` in the copy catalog: "Delete project", "Delete resource"), and the paragraph is `deleteConsequence(noun)`. The confirm button names the resource (`deleteAction(name)`: "Delete edge-app"), so its accessible name never repeats the row's "Delete project" trigger. The danger confirm button stays disabled until the typed name matches exactly (case-sensitive) and shows its loading state while the request runs; Enter in the input confirms. See `edit/edit-delete-dialog`.

### L. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### M. Nothing to edit — `EmptyState` (required)

With no `resource` passed, a medium `EmptyState` takes the form's place: "No project to edit" and one sentence saying to open a project. The other settings pages do the same with no `record` (or no `stream`): `parts/settings-no-record.vue` shows "No settings to edit", with no heading, no tabs and no save bar, until the record arrives.

## Data

ProjectSettings takes the saved settings through props and emits the values on Save; it fetches nothing and saves nothing. `EditResourceProject` and `EditResourceProps` are exported from `edit-resource.vue`, and `sample.ts` holds the project the preview passes. With `resource` left out, an empty state takes the form's place ("No project to edit"), never a sample. StaleRecord passes `defaultDraft` and `stale`; a Danger zone goes in the `sections` slot; the other states are separate screens with their own fields. Those settings pages (`CacheSettingsPage`, `DeployableSettingsPage`, `PolicySettingsPage`, `ProtocolsPage`, `ResourceSettingsPage`, `WafSettingsPage`) keep the same contract: each takes its saved `record` (an empty state when left out), `loading` and `error`, and emits `submit` (`event`, `values`) on Save; it saves nothing itself. A new `record` resets the form, so a record that arrives late or a refetch after the save shows as it was saved. The form becomes the new baseline when `loading` turns off with no `error`; with an `error` it keeps the edits and raises a `toast` error, "The settings weren't saved.", with the reason and Try again. `ProtocolsPage` also takes the account's `trustedCas` and `revocationLists` (both empty when left out) and emits `upload-certificate` (`event`, `{ name, pem }`) from the Upload certificate drawer: the app stores the certificate, which stays picked and listed by its name until `trustedCas` holds it. `DeployableSettingsPage` carries the domains inside `record` (`record.domains`), so an added or removed domain makes the form dirty and goes out with `submit`; it also takes `deleting`, `pageTabs` and `showBreadcrumb` (false when the page that owns the tabs sets the breadcrumb and its environment), the account's `trustedCas` and `revocationLists`, the `linkedEnvironments` of the Deployment Settings table, and `environments` with `v-model:environment` for the switcher, which is hidden with no environments. It emits `delete`, `deploy`, `manage-deployment-settings` and `add-environment` (each `event`). `PolicySettingsPage` takes `projectName`, the project the policy belongs to; its row is hidden when it is left out. The deploys of CacheSettings and Protocols report through the package run store (`useAsyncRun`), so their toast outlives the page. The variant files stand in for the requests.

| Prop | Type | What it does |
| --- | --- | --- |
| `resource` | `EditResourceProject` | The saved settings; the form opens on them and Discard returns to them. A new value resets the form. |
| `defaultDraft` | `Partial<EditResourceProject>` | Unsaved edits the form opens with on top of `resource`, so the save bar is up. |
| `stale` | `EditResourceProject` | The version saved elsewhere after the form opened: the Changed elsewhere notice, Reload with Undo, and the overwrite question on Save. |
| `loading` | `boolean` | The save is in flight: the fields turn read-only, Discard disables and Save spins. When it turns off with no `error`, the bar leaves. |
| `error` | `string` | Why the save failed, the description of the error toast with Try again; the edits stay. |
| `pageTabs` | `boolean` | Draws the resource's own tab bar and hidden `h1`; `false` renders the body alone inside the app's tabs. `true` by default. |
| `domain` | `string` | The live address; adds Copy URL to the … menu that ends the tabs line on every tab. |
| `logsHref` | `string` | The Events page filtered to this resource; adds View logs to that menu. With no `domain`, `logsHref` or `metricsHref`, no menu. |
| `metricsHref` | `string` | The Metrics page filtered to this resource; adds View metrics after View logs. Leave it out for a policy, a WAF or a data stream, which Metrics cannot filter by. |
| `labels` | `EditResourceLabels` | Copy that replaces the English defaults of every settings page, key by key. |
| `v-model:tab` | `EditResourceTab` | The active page tab, `settings` by default; bind it to the route and open the overview page for any other tab. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save with a valid Name; `values` is the whole settings. |
| `resource-action` | `(event, value)` | Copy URL (`copy-url`) in the … menu; View logs (`logs`) and View metrics (`metrics`) follow their links. |
| `discard` | `(event)` | Discard; the form is already back on the saved values. |

| Slot | What it holds |
| --- | --- |
| `sections` | Sections after Subscription modules, inside the form, such as the Danger zone. |

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import { useProject, useSaveProject } from '@/api'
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

Then delete `sample.ts` and every import of it.

### The data stream record

Each settings variant reads one record and saves it back; the page that renders the block sends the requests and drives `loading` and `error`. The DataStream form edits one flat record (`DataStreamRecord`), while an Azion data stream is three lists. `azion-data-stream.ts` maps between the two:

| Form field (`DataStreamRecord`) | Stream (`AzionDataStream`) | Notes |
| --- | --- | --- |
| `name`, `active` | the stream |  |
| `source`, `scope`, `workloads`, `sampling`, `samplingRate` | `inputs[0]` | `workloads` only with `scope: 'filtered'`, `sampling` only with `'all'` |
| `template`, `templateName`, `dataSet` | `transform[0]` | `templateName` and `dataSet` only for the custom template |
| `connector` | `outputs[0].type` | picks which fields the output has |
| `url`, `payloadFormat`, `lineSeparator`, `headers` | `outputs[0]` with `type: 'standard'` |  |
| `bootstrapServers`, `topic` | `outputs[0]` with `type: 'kafka'` |  |
| `bucket`, `region`, `accessKey`, `secretKey` | `outputs[0]` with `type: 's3'` |  |
| `analyticsUrl`, `apiKey` | `outputs[0]` with `type: 'analytics'` |  |

A save sends only the fields of the chosen connector, scope and template, so a hidden row never ships a value. The form edits the first input, transform and output; `toAzionDataStream(record, saved)` keeps every other entry of the saved stream as it was, so a stream with two outputs never loses one on Save.

### When a record cannot be saved

Render the form with every field read-only and the SaveBar off, under an info `Alert` that says the settings cannot be changed here yet. Never show a form whose Save goes nowhere.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/resource-copy.ts`; pass `labels` with any key (`{ projectChanged: 'Configurações do projeto alteradas.' }`) to replace it.
- **Heading:** "Settings", with one sentence ending in a period, e.g. "Core configuration for this project."
- **Section titles:** short nouns, e.g. "General", "Modules", "Subscription modules", "Status".
- **Row descriptions:** one sentence that says what the setting does, e.g. "When disabled, the project stops serving traffic."
- **Save bar:** state what changed and when it applies, e.g. "Project settings changed." with the hint "Saving publishes them on the next deployment."; buttons "Discard" and "Save".
- **Locked reason:** one sentence with the way out, e.g. "Upgrade to Pro to activate this module.", and the `Tag` "Upgrade to Pro" beside the title.
- **Server error on a section:** what happened, then what was kept, e.g. "The endpoint did not answer the test record, so the stream was not saved. Your other changes are still here."; the field reason is one line, e.g. "The endpoint did not answer within 10 seconds."
- **Leave dialog:** "Unsaved changes", "This page has changes you haven't saved. If you leave now, they're discarded." (with Save: "Save them before you leave, or discard them and continue."); buttons "Keep editing", "Discard changes", "Save changes". These are the built-in `unsavedChanges` messages in en, pt-BR and es.
- **Changed elsewhere:** "Changed elsewhere." + "This project was saved by someone else after you opened it. …"; button "Reload"; dialog "Overwrite changes made elsewhere?" with "Go back" and "Overwrite and save"; after a reload "Edits discarded." with "Undo".
- **Danger zone:** section "Danger zone" with "Actions that cannot be undone."; row "Delete this project"; dialog "Delete project", "Once confirmed, this action can't be reversed.", "Type <name> to confirm."; buttons "Cancel" and "Delete <name>" (the trigger reads "Delete project", so the two names differ). The noun and the sentence come from the catalog (`projectNoun`, `deleteAction(noun)`, `deleteConsequence(noun)`), so a translation writes each noun form once.
- **Domains:** row action "Remove"; its confirmation "Delete domain" with "<domain> is removed from the form. Save to stop the resource answering on it."; the drawer "Add domain", "The resource answers on it once you save and deploy.", errors "Enter a domain.", "Enter a domain such as www.example.com.", "This resource already answers on this domain."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Settings that deploy

Some settings only take effect once the resource is deployed (cache settings of an application, protocols of a workload). For those:

- Say so in the save bar hint, e.g. "Saving deploys storefront to Production."
- On Save, validate first (field errors per the state-form-validation rule), then run the deploy on its own in the package run store (`@aziontech/ui/use-async-run`, see `use-deploy-on-save.ts`): a loading toast while it runs, then the state-async-submit toast with **Edit** (back to the form, focus on its first field) and **Redeploy**, or the failure toast with Redeploy when the app ends the save with `error`. The run keeps reporting after the page unmounts. Never offer View deployments.
- Keep the form usable while it runs; the baseline moves to the saved values only when the deploy succeeds.
- Keep switches that depend on each other consistent in both directions, e.g. HTTP/3 turns HTTPS on and HTTPS off turns HTTP/3 and mutual authentication off.

## Variants

- `ProjectSettings` — primary (the files of the block page)
- `DeployableSettings` — Use for a resource that deploys: domains, protocols, linked environments and the danger zone in one form.
- `PolicySettings` — Use for a security policy: its modules, one of them always on, debug rules and status.
- `WafSettings` — Use for a WAF rule set: its mode and one row per threat family with a sensitivity.
- `ResourceSettings` — Use for a resource with no tabs, such as an access list: the fields of its create page on a page of their own.
- `UnsavedChanges` — Use after the first edit: the save bar is up, the tab carries a dot and leaving asks first.
- `DataStream` — Use for a data stream: source, sampling, template and a destination whose fields follow the connector.
- `DestinationError` — Use when the destination refuses the test record: pass `error` and the edits stay.
- `StaleRecord` — Use when someone else saved the record while the form held edits: pass `stale`.
- `CacheSettings` — Use for one cache setting of an application: browser cache, edge cache and the cache key.
- `Protocols` — Use for the protocols of a workload: ports, TLS and mutual authentication with a certificate upload.

Each variant is the same screen in another state: `get_block("edit/edit-resource", { variant })`, or the file under `blocks/edit/edit-resource/variants/`.
