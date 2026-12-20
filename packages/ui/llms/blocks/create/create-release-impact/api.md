# CreateReleaseImpact API (`create/create-release-impact`)

> The sections of [CreateReleaseImpact](../create-release-impact.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page heading — `PageHeader` (required)

The page opens with a large `PageHeader` (its `h1` reads Review and deploy) and one sentence on what the page is for. No breadcrumb of its own; the shell gives it.

### B. Outcome — `Alert`, `Button` (required after a run)

When a run ends, one `Alert` above the columns says how it ended: `severity="danger"` with what was refused and that nothing changed in traffic, or `severity="success"` with what serves now. Both carry **Edit** and **Redeploy** in the `action` slot. While the page is on screen the page `Alert` is the outcome: the run store (`@aziontech/ui/use-async-run`) dismisses the loading toast instead of raising an outcome toast, so nothing covers the docked bar and the user never meets the same message twice. When the user has left the page or the tab is hidden, the store raises the outcome toast (a failure stays until closed) with **Edit** and **Redeploy**.

### C. Resource cards — `Card`, `Switch`, `Tag`, `Tooltip` (required)

One flush `Card` per resource (a named `section`, its `header` slot holding the type, the tags and the switch), in the order of the request path (service, policy, storage, error page). The header has the type icon and label and, on the end side, a Required `Tag` (warning), a Read-only `Tag` with a lock when the release keeps the active version, or an include `Switch` named by `aria-label` and explained by a `Tooltip` ("Leave edge-policy out of this release"). A left-out resource collapses to one sentence saying what keeps serving.

### D. Resource and version — `KeyValueList`, `Field`, `Select`, `Tag` (required)

Side by side from `sm` up: the resource name as text in a `KeyValueList` (it is fixed, so it is not a field and takes no Tab stop) and its version `Field`. A Read-only resource shows both the name and the kept version as text in one two-column `KeyValueList`; its header already carries the Read-only `Tag`, so no disabled `Select` is drawn. The version `Select` offers Track latest Ready first (with "resolves at deploy") and a Pin a ready version group, each option with a Current `Tag` and its age. When the version tracks the latest, the `Field.Description` names the version it resolves to now. When nothing is Ready, the `Select` is disabled and `invalid`, `Field.Error` gives the reason, and a ghost Build a version `Button` links to the resource's `buildHref`; with no `buildHref` the link is left out.

### E. Dependencies — `Badge`, `Accordion`, `Alert`, `Tag`, `Tooltip`, `Select` (required when a resource references others)

A box under the resource fields headed Dependencies with a count `Badge`. A `type="multiple"` `Accordion`, open by default, groups them by type (Modules, Integrations) with a count each. Each dependency has its own version `Select` labelled "Version of <name>" for screen readers. A dependency referenced by other resources carries a Shared `Tag` whose `Tooltip` names them, and its group opens with one info `Alert`: a shared dependency deploys at one version.

### F. Impact — `Card`, `ToggleGroup`, `Spinner`, `Skeleton`, `Alert`, `Button` (required)

The right column, sticky from `xl`. The `Card` header has the title Impact and, once ready, a small `ToggleGroup` named Impact view with Tree and Flow.

- **Tree**: a nested list: each Deployment Setting with its domain count, its environments with their project count, and the projects with theirs. Rails are drawn with logical borders, so they mirror under RTL. It is a static read-out, not `Tree`: `Tree` is an interactive `role="tree"` (arrow keys, expand and select), and a tree role with nothing to operate would announce controls that do nothing. Use `Tree` once the impact becomes navigable.
- **Flow**: the same data left to right: the setting as a raised card, an arrow, then one card per environment listing its projects. It is plain lists and cards, not `FlowDiagram`: `FlowDiagram` still carries `aria-required-parent` and `aria-required-children` findings, and this view has nothing to connect beyond one level.
- **Loading**: Computing impact… with a `Spinner` and three `Skeleton` lines; the region is `aria-busy` and the page announcer (`useAnnouncer`) reads it once.
- **Unavailable**: a warning `Alert` saying the impact is unknown, how many settings are selected, and Try again. Deploying stays possible.
- **Partial**: the list was truncated: a warning `Alert` above the tree.

The `Card` footer sums the reach in one sentence: projects, environments and Deployment Settings.

### G. Footer and commit — `SaveBar`, `Button`, `ConfirmDialog` (required)

`SaveBar variant="docked"` at the bottom of the page: the hint on the start side, replaced by the blocker with a warning icon when there is one, so each sits on one line; on the end side Cancel (outlined; it emits `cancel` and, when `cancelHref` is given, also links there, to the resource the release started from) and Deploy release (primary, cloud icon). Deploy release opens a `ConfirmDialog` (`variant="primary"`) titled "Deploy this release?" that lists every resource and version and the reach. Confirm closes it and emits `deploy`; the parent sets `deploying`, then `deployed` or `deployError`, and the block shows the run as an async action (`state/state-async-submit`): the block starts the run in the package run store (`useAsyncRun().startRun` under an id unique to this page instance, so it only ever updates or dismisses its own toast, never one another page or a second instance raised), whose loading toast ("Deploying release…", with "It keeps running if you leave.") follows the run; when it ends the page `Alert` takes over with **Edit** and **Redeploy** while the page is on screen, and the outcome toast reports it anywhere else. Leaving the page never dismisses the run's toast; an app that settles the run after the page is gone finds it in `useAsyncRun().running` (kind `deploy`, label `release`). Never View deployments. On a phone the hint is hidden and Cancel and Deploy release share one row, so the bar stays short. This page body raises its toasts only through the run store; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

### Before the review: choosing the Deployment Settings

When the release starts from the settings rather than from a service, a ChooseSettings step comes first, with the same page frame and footer. One sentence says what a Deployment Setting binds and that picking one deploys into everything that uses it. Below it, a large search `Input` counting the settings, and on the end side the number selected with transparent Select all and Clear. The settings are horizontal `Field` choice cards with a `Checkbox`, grouped under a small heading (Your Deployment Settings, Managed): the name with a Shared (warning) or Managed `Tag`, the policy line, up to three environment `Tag`s and an `OverflowCount` chip (+N) that names the rest from the keyboard and to screen readers, and the workloads it affects, a `Skeleton` while that count loads. An inactive setting cannot be picked: it sits in its own group as a dashed note with an Inactive `StatusIndicator`, one sentence and a link to activate it. A search with no match shows a medium `ListState` no-match state with Clear search. Continue (primary) stays disabled, with the reason in the footer hint, until one setting is selected; it emits `continue` with `(event, settingIds)` and the app moves to the review. Cancel emits `cancel`, and links to `cancelHref` when one is given.

### H. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the release and its impact through props and emits every action; it fetches nothing and runs no deploy of its own. `ReleaseImpactResource`, `ReleaseImpactSettings` and `ReleaseImpactProps` (with the version, dependency, environment and project types) are exported from `create-release-impact.vue`, and `sample.ts` holds the sample resources and Deployment Settings the block renders when `resources` or `impact` is left out (the impact sample never renders while `loading` or `error` is set). The switches and version selects edit a local copy of `resources`; `deploy` carries the included resources at the versions picked.

| Prop | Type | What it does |
| --- | --- | --- |
| `resources` | `ReleaseImpactResource[]` | The resource cards; a resource with no `versions` blocks the deploy. |
| `impact` | `ReleaseImpactSettings[]` | The Deployment Settings the release reaches, with their environments and projects (Tree and Flow). |
| `loading` | `boolean` | The impact is being computed: the Impact card shows its skeleton and the footer says Computing impact…. |
| `error` | `string` | Why the impact could not be read, shown in the warning alert with Try again. The release can still deploy. |
| `truncated` | `boolean` | The projects list came back truncated; a warning sits above the tree. |
| `deploying` | `boolean` | The run is in flight: Deploy release spins, the switches lock and the loading toast shows. |
| `deployed` | `boolean` | The last run deployed: the success `Alert` with Edit and Redeploy. |
| `deployError` | `string` | Why the last run failed, shown in the danger `Alert` with Edit and Redeploy. |
| `failedResource` | `string` | The resource the last run was refused on, by name; its card's Version field turns invalid. |
| `failedReason` | `string` | Why that resource was refused, shown under its Version field; Edit focuses that field. |
| `cancelHref` | `string` | Where Cancel links: the resource the release started from. Left out, Cancel is a button that emits `cancel`. |
| `resourceOptions` | `ReleaseImpactResourceOption[]` | The resources the release can start from; given, a Resource `Select` heads the page. |
| `v-model:resource` | `string` | The resource picked in that `Select`; the page loads its resources and impact when it changes. |

| Event | Payload | When |
| --- | --- | --- |
| `deploy` | `(event, resources)` | The confirm dialog was accepted, or Redeploy pressed; the included resources. |
| `retry` | `(event)` | Try again in the unavailable impact alert. |
| `edit` | `(event)` | Edit in the outcome alert; the alert closes and focus moves to Resources. |
| `cancel` | `(event)` | Cancel in the footer; the app goes back to where the release started. |

`parts/choose-settings-page.vue` (the ChooseSettings step) takes `cancelHref` too and emits `cancel` with `(event)` and `continue` with `(event, settingIds)`, the ids of the selected Deployment Settings.

To go live, render the block from a page that owns the release, the impact request and the run:

```vue
<script setup lang="ts">
  import CreateReleaseImpact from './create-release-impact.vue'

  const { release } = useRelease()
  const { data: impact, pending, error, refresh } = useReleaseImpact(release)
  const { run, running, done, failure } = useDeployRelease()
  const impactError =
    'The projects that deploy with these settings could not be read, so the impact is unknown. Try again, or deploy without the preview.'
</script>

<template>
  <CreateReleaseImpact
    :resources="release"
    :impact="impact ?? []"
    :loading="pending"
    :error="error ? impactError : ''"
    :truncated="impact?.truncated"
    :deploying="running"
    :deployed="done"
    :deploy-error="failure ?? ''"
    @retry="refresh"
    @deploy="(event, resources) => run(resources)"
  />
</template>
```

Then delete `sample.ts` and its import.
