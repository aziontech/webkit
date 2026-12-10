# CreateReleaseImpact (`create/create-release-impact`)

> The Review and deploy page of a release that carries several resources at once. The left column holds one `Card` per resource: its type and icon, a Required or Read-only `Tag` or an include `Switch` named by a `Tooltip`, the resource and a version `Select` that tracks the latest Ready version or pins one (each with a Current `Tag` and its age), an invalid line and Build a version when nothing is Ready, and a Dependencies box whose `Accordion` groups modules and integrations with counts, a Shared `Tag` with the resources that also reference it and one info `Alert` saying a shared dependency deploys at one version. The right column is the sticky Impact `Card`: a `ToggleGroup` switches a Tree (Deployment Settings, their environments and the projects they publish to, with rails and counts) and a Flow (the same as left-to-right cards), and its footer sums up what the release reaches. A sticky footer holds the hint, Cancel and Deploy release, which asks in a `ConfirmDialog` and then runs as an async action: a Deploying release… toast follows the run and is dismissed when it ends, and the page shows the outcome `Alert` with Edit and Redeploy, so no toast covers the bar. On a phone the hint hides and Cancel and Deploy release share one row. A ChooseSettings step before it picks the Deployment Settings the release deploys with, as grouped `Field` checkbox choice cards with search, Select all and Clear. Built from `Card`, `Tag`, `Switch`, `Tooltip`, `Field`, `Select`, `Checkbox`, `Input`, `Badge`, `Accordion`, `Alert`, `ToggleGroup`, `Skeleton`, `Spinner`, `Button`, `ConfirmDialog`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body.

- Surface: app
- Source: `blocks/create/create-release-impact/create-release-impact.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-release-impact")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Badge](../../components/badge.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [ConfirmDialog](../../components/confirm-dialog.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [OverflowCount](../../components/overflow-count.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-locale`, `use-shortcuts`
- Skills: `azion-ui-create-surface`, `azion-ui-form`, `azion-ui-states`, `azion-ui-errors`

## Asked as

release impact; review and deploy; release composer; what a deploy changes; dependency versions; deployment impact; impacto do release; revisar e implantar; impacto del despliegue

The Review and deploy page of a release that carries several resources at once: a service, the policy in front of it, its storage, its error page and every dependency they reference. The user is about to put all of it into traffic and needs to see, before deploying, which version of each resource goes out, which dependencies go with it, and every Deployment Setting, environment and project the release reaches. One Deploy release at the foot commits it, after one confirmation.

## When to use

- A release spans several resources that deploy together, each at its own version.
- The release reaches projects through shared Deployment Settings, and the user must see how far it goes before it goes.
- Dependencies are detected from the resources and may be shared between them.

## When not to use

- Deploying one service or project from its page: use `create/create-deploy-drawer`, which is the default way to deploy.
- Watching several Deployment Settings activate after a deploy started: use `create/create-deploy-progress-dialog`.
- Reading what a past deploy did: use `detail/detail-deployment-logs`.
- Switching one resource back to an earlier version: use `detail/detail-version` (Revert).

## Building blocks

### A. Page heading — `PageHeader` (required)

The page opens with a large `PageHeader` (its `h1` reads Review and deploy) and one sentence on what the page is for. No breadcrumb of its own; the shell gives it.

### B. Outcome — `Alert`, `Button` (required after a run)

When a run ends, one `Alert` above the columns says how it ended: `severity="danger"` with what was refused and that nothing changed in traffic, or `severity="success"` with what serves now. Both carry **Edit** and **Redeploy** in the `action` slot. The page `Alert` is the outcome; when the run ends the loading toast is dismissed and no outcome toast is raised, so nothing covers the docked bar and the user never meets the same message twice.

### C. Resource cards — `Card`, `Switch`, `Tag`, `Tooltip` (required)

One flush `Card` per resource (a named `section`, its `header` slot holding the type, the tags and the switch), in the order of the request path (service, policy, storage, error page). The header has the type icon and label and, on the end side, a Required `Tag` (warning), a Read-only `Tag` with a lock when the release keeps the active version, or an include `Switch` named by `aria-label` and explained by a `Tooltip` ("Leave edge-policy out of this release"). A left-out resource collapses to one sentence saying what keeps serving.

### D. Resource and version — `KeyValueList`, `Field`, `Select`, `Tag` (required)

Side by side from `sm` up: the resource name as text in a `KeyValueList` (it is fixed, so it is not a field and takes no Tab stop) and its version `Field`. A Read-only resource shows both the name and the kept version as text in one two-column `KeyValueList`; its header already carries the Read-only `Tag`, so no disabled `Select` is drawn. The version `Select` offers Track latest Ready first (with "resolves at deploy") and a Pin a ready version group, each option with a Current `Tag` and its age. When the version tracks the latest, the `Field.Description` names the version it resolves to now. When nothing is Ready, the `Select` is disabled and `invalid`, `Field.Error` gives the reason, and a transparent Build a version `Button` links to its versions.

### E. Dependencies — `Badge`, `Accordion`, `Alert`, `Tag`, `Tooltip`, `Select` (required when a resource references others)

A box under the resource fields headed Dependencies with a count `Badge`. A `type="multiple"` `Accordion`, open by default, groups them by type (Modules, Integrations) with a count each. Each dependency has its own version `Select` labelled "Version of <name>" for screen readers. A dependency referenced by other resources carries a Shared `Tag` whose `Tooltip` names them, and its group opens with one info `Alert`: a shared dependency deploys at one version.

### F. Impact — `Card`, `ToggleGroup`, `Spinner`, `Skeleton`, `Alert`, `Button` (required)

The right column, sticky from `xl`. The `Card` header has the title Impact and, once ready, a small `ToggleGroup` named Impact view with Tree and Flow.

- **Tree** — a nested list: each Deployment Setting with its domain count, its environments with their project count, and the projects with theirs. Rails are drawn with logical borders, so they mirror under RTL. It is a static read-out, not `Tree`: `Tree` is an interactive `role="tree"` (arrow keys, expand and select), and a tree role with nothing to operate would announce controls that do nothing. Use `Tree` once the impact becomes navigable.
- **Flow** — the same data left to right: the setting as a raised card, an arrow, then one card per environment listing its projects. It is plain lists and cards, not `FlowDiagram`: `FlowDiagram` still carries `aria-required-parent` and `aria-required-children` findings, and this view has nothing to connect beyond one level.
- **Loading** — Computing impact… with a `Spinner` and three `Skeleton` lines; the region is `aria-busy` and a status line announces it.
- **Unavailable** — a warning `Alert` saying the impact is unknown, how many settings are selected, and Retry. Deploying stays possible.
- **Partial** — the list was truncated: a warning `Alert` above the tree.

The `Card` footer sums the reach in one sentence: projects, environments and Deployment Settings.

### G. Footer and commit — `SaveBar`, `Button`, `ConfirmDialog` (required)

`SaveBar variant="docked"` at the bottom of the page: the hint on the start side, replaced by the blocker with a warning icon when there is one, so each sits on one line; on the end side Cancel (outlined, back to the service) and Deploy release (primary, cloud icon). Deploy release opens a `ConfirmDialog` (`variant="primary"`) titled "Deploy this release?" that lists every resource and version and the reach. Confirm closes it and emits `deploy`; the parent sets `deploying`, then `deployed` or `deployError`, and the block shows the run as an async action (`state/state-async-submit`): one `toast.loading` ("Deploying release…", with "It keeps running if you leave.") follows the run, and when it ends that toast is dismissed and the page `Alert` takes over with **Edit** and **Redeploy**. Never View deployments. On a phone the hint is hidden and Cancel and Deploy release share one row, so the bar stays short. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

### Before the review: choosing the Deployment Settings

When the release starts from the settings rather than from a service, a ChooseSettings step comes first, with the same page frame and footer. One sentence says what a Deployment Setting binds and that picking one deploys into everything that uses it. Below it, a large search `Input` counting the settings, and on the end side the number selected with transparent Select all and Clear. The settings are horizontal `Field` choice cards with a `Checkbox`, grouped under a small heading (Your Deployment Settings, Managed): the name with a Shared (warning) or Managed `Tag`, the policy line, up to three environment `Tag`s and an `OverflowCount` chip (+N) that names the rest from the keyboard and to screen readers, and the workloads it affects, a `Skeleton` while that count loads. An inactive setting cannot be picked: it sits in its own group as a dashed note with an Inactive `Tag`, one sentence and a link to activate it. A search with no match shows a small `EmptyState` with Clear search. Continue (primary) stays disabled, with the reason in the footer hint, until one setting is selected.

### H. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the release and its impact through props and emits every action; it fetches nothing and runs no deploy of its own. `ReleaseImpactResource`, `ReleaseImpactSettings` and `ReleaseImpactProps` (with the version, dependency, environment and project types) are exported from `create-release-impact.vue`, and `sample.ts` holds the sample resources and Deployment Settings the block renders when `resources` or `impact` is left out (the impact sample never renders while `loading` or `error` is set). The switches and version selects edit a local copy of `resources`; `deploy` carries the included resources at the versions picked.

| Prop             | Type                      | What it does                                                                                            |
| ---------------- | ------------------------- | ------------------------------------------------------------------------------------------------------- |
| `resources`      | `ReleaseImpactResource[]` | The resource cards; a resource with no `versions` blocks the deploy.                                    |
| `impact`         | `ReleaseImpactSettings[]` | The Deployment Settings the release reaches, with their environments and projects (Tree and Flow).      |
| `loading`        | `boolean`                 | The impact is being computed: the Impact card shows its skeleton and the footer says Computing impact…. |
| `error`          | `string`                  | Why the impact could not be read, shown in the warning alert with Retry. The release can still deploy.  |
| `truncated`      | `boolean`                 | The projects list came back truncated; a warning sits above the tree.                                   |
| `deploying`      | `boolean`                 | The run is in flight: Deploy release spins, the switches lock and the loading toast shows.              |
| `deployed`       | `boolean`                 | The last run deployed: the success `Alert` with Edit and Redeploy.                                      |
| `deployError`    | `string`                  | Why the last run failed, shown in the danger `Alert` with Edit and Redeploy.                            |
| `failedResource` | `string`                  | The resource the last run was refused on, by name; its card's Version field turns invalid.              |
| `failedReason`   | `string`                  | Why that resource was refused, shown under its Version field; Edit focuses that field.                  |

| Event    | Payload              | When                                                                          |
| -------- | -------------------- | ----------------------------------------------------------------------------- |
| `deploy` | `(event, resources)` | The confirm dialog was accepted, or Redeploy pressed; the included resources. |
| `retry`  | `(event)`            | Retry in the unavailable impact alert.                                        |
| `edit`   | `(event)`            | Edit in the outcome alert; the alert closes and focus moves to Resources.     |

To go live, render the block from a page that owns the release, the impact request and the run:

```vue
<script setup lang="ts">
  import CreateReleaseImpact from './create-release-impact.vue'

  const { release } = useRelease()
  const { data: impact, pending, error, refresh } = useReleaseImpact(release)
  const { run, running, done, failure } = useDeployRelease()
  const impactError =
    'The projects that deploy with these settings could not be read, so the impact is unknown. Retry, or deploy without the preview.'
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

## Do

- Show every resource and dependency with the version that goes out, including the ones the user did not touch.
- Say what tracking the latest Ready version resolves to now.
- Block Deploy release only for something the user can fix here, and say what it is in the footer.
- Keep Deploy possible when the impact cannot be computed; say the impact is unknown.
- Report the outcome in the page `Alert` with Edit and Redeploy; dismiss the loading toast when the run ends and raise no outcome toast over the docked bar.

## Don't

- Don't hide shared dependencies; changing one changes it everywhere in the release.
- Don't confirm twice: the page is the review, the `ConfirmDialog` is the only step before the run. Deploying one service or one project is `create/create-deploy-drawer`, which confirms nothing after Deploy; this page is only for a release of several resources.
- Don't keep the user on the page while it runs; the run reports wherever they are.
- Don't draw the Flow view with `FlowDiagram` until its list semantics pass axe.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/release-impact-copy.ts`; pass `labels` with any key (`{ deployRelease: 'Implantar release' }`) to replace it.
- **Title:** "Review and deploy". **Commit:** "Deploy release"; in progress "Deploying…".
- **Confirmation:** "Deploy this release?" and one sentence with the resources, versions and reach.
- **Selecting settings:** title "Select deployment settings"; search "Search 6 Deployment Settings"; "2 selected", "Select all", "Clear"; workloads "4 workloads affected" or "No workloads deploy with it yet"; no match "No Deployment Settings match" with "Clear search"; footer "Select at least one Deployment Setting to continue."
- **Versions:** "Track latest Ready", "resolves at deploy", "Pin a ready version", tag "Current".
- **Blockers:** "<name> has no Ready version, so the release cannot be deployed."
- **Outcome:** "Release deployed." / "The release wasn't deployed." with the cause and that nothing changed in traffic.
- Follow `skills/azion-ui-microcopy`: Deploy, never publish; sentence case; no em dash.

## Accessibility

- Each resource card is a `section` named by its type and resource; the Resources heading takes focus on Edit.
- Every `Select` is labelled through its `Field` (visible for the resource, `sr-only` for dependencies).
- The include `Switch` has an `aria-label`; its `Tooltip` repeats it for pointer users.
- The Shared `Tag` sits in a focusable wrapper so its `Tooltip` opens from the keyboard.
- The Impact region is `aria-busy` while loading and announces it in a `role="status"` line.
- In ChooseSettings each group is a `role="group"` named by its heading, each choice card is a `label` around its `Checkbox`, the selected count is a polite live region, and a loading workloads count is read as text rather than a bare `Skeleton`.
- The `ConfirmDialog` traps focus and returns it to Deploy release.
- `⌘ Enter` (`Ctrl Enter` off Apple) opens the deploy confirmation, the same as Deploy release, and does nothing while the release can't be deployed; the release is only deployed from the confirmation. Deploy release carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- ChooseSettings: the step before the review; grouped checkbox choice cards with search, Select all and Clear, a loading workloads count, an inactive setting with its activate link, and Continue disabled until one is selected.
- Ready: `resources` all have a version and `impact` is computed; Tree view.
- Loading: `loading` is set while the impact is computed.
- Unavailable: `error` says the impact could not be read; Retry emits `retry`, and a truncated answer sets `truncated`.
- MissingVersion: a resource in `resources` has no `versions`, which blocks the deploy.
- Error: `deployError` says the last run was refused; the danger page `Alert` announces it with Edit and Redeploy, and no toast covers the bar. With `failedResource` the refused card's Version field shows `failedReason` under it, and Edit moves focus to that field.

## Related

- `create/create-deploy-drawer` — deploying one service or project.
- `create/create-deploy-progress-dialog` — several Deployment Settings activating after the deploy.
- `state/state-async-submit` — the toast rule every deploy follows.
- `detail/detail-version` — one version, its history and revert.

## Variants

- `Ready` — primary (the code below)
- `ChooseSettings` — The step before Review and deploy that picks the Deployment Settings the release deploys with: a search over every setting, the count selected with Select all and Clear, then Field checkbox choice cards grouped as Your Deployment Settings and Managed, each with its policy line, a Shared or Managed `Tag`, up to three environment `Tag`s and a +N `Tag` whose `Tooltip` names the rest, and the workloads it affects (a `Skeleton` while that count loads). An inactive setting sits in its own group as a dashed note with the link that activates it, a search with no match offers Clear search, and Continue stays disabled until one setting is selected.
- `Loading` — The impact is being computed: the Impact card shows Computing impact… with a `Spinner` and three `Skeleton` lines, is `aria-busy`, announces it through a status line, hides the view switch and the summary, and the footer says Computing impact… beside Deploy release.
- `Unavailable` — The projects behind the Deployment Settings could not be read: a warning `Alert` says the impact is unknown and that the release can still deploy, the count of settings selected and Retry. Retry emits `retry`; a list that comes back truncated (`truncated`) shows its own warning above the tree.
- `MissingVersion` — edge-policy has no Ready version: its version `Select` is disabled and invalid with the reason under it, Build a version links to its versions, and Deploy release stays disabled with the reason in the footer. Switching edge-policy off the release clears the blocker.
- `Error` — The last run failed: no toast covers the bar; the danger `Alert` at the top says edge-policy was refused and nothing changed in traffic, with Edit (back to the resources) and Redeploy. Redeploy emits `deploy` again; the parent sets `deploying` and the toast follows the run.

Each variant is the same screen in another state: `get_block("create/create-release-impact", { variant })`, or the file under `blocks/create/create-release-impact/variants/`.

## Code (`Ready`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import { toast } from '@aziontech/ui/toast'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

  import { cloneResource, resolvedVersion } from './lib/release-impact'
  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from './lib/release-impact-copy'
  import OutcomeActions from './parts/outcome-actions.vue'
  import ReleaseImpactPanel from './parts/release-impact-panel.vue'
  import ReleaseResourceCard from './parts/release-resource-card.vue'
  import { sampleImpact, sampleResources } from './sample'
  import type { ReleaseImpactResource, ReleaseImpactSettings } from './types'

  export type {
    ReleaseImpactDependency,
    ReleaseImpactDependencyGroup,
    ReleaseImpactEnvironment,
    ReleaseImpactProject,
    ReleaseImpactResource,
    ReleaseImpactResourceType,
    ReleaseImpactSettings,
    ReleaseImpactVersion
  } from './types'

  /** Copy that replaces the English defaults, key by key. */
  export type ReleaseImpactLabels = Partial<ReleaseImpactCopy>

  export interface ReleaseImpactProps {
    /** The resources the release deploys; switches and version picks edit a local copy. Left out, the sample renders. */
    resources?: ReleaseImpactResource[]
    /** The Deployment Settings the release reaches, with their environments and projects. Left out, the sample renders. */
    impact?: ReleaseImpactSettings[]
    /** The impact is being computed. */
    loading?: boolean
    /** Why the impact could not be read, shown in the warning alert with Retry. */
    error?: string
    /** The projects list came back truncated, so the impact may be incomplete. */
    truncated?: boolean
    /** The release is deploying. */
    deploying?: boolean
    /** The last run deployed the release. */
    deployed?: boolean
    /** Why the last run failed, shown in the danger alert with Edit and Redeploy. */
    deployError?: string
    /** The resource the last run was refused on, by name; its card's Version field shows the reason. */
    failedResource?: string
    /** Why that resource was refused, shown under its Version field. */
    failedReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ReleaseImpactLabels
  }

  type ImpactState = 'ready' | 'loading' | 'partial' | 'unavailable'
  type Outcome = '' | 'failed' | 'succeeded'

  const props = withDefaults(defineProps<ReleaseImpactProps>(), {
    resources: undefined,
    impact: undefined,
    loading: false,
    error: '',
    truncated: false,
    deploying: false,
    deployed: false,
    deployError: '',
    failedResource: '',
    failedReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Deploy release was confirmed, or Redeploy pressed; carries the included resources at their versions. */
    deploy: [event: MouseEvent, resources: ReleaseImpactResource[]]
    /** Retry in the unavailable impact alert. */
    retry: [event: MouseEvent]
    /** Edit in the outcome alert; focus moves to the resources. */
    edit: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))
  const RUN_TOAST = 'release-impact-run'
  const runToast = (description: string) => ({ id: RUN_TOAST, description })

  const cards = ref<ReleaseImpactResource[]>([])
  watch(
    () => props.resources ?? sampleResources,
    (next) => {
      cards.value = next.map(cloneResource)
    },
    { immediate: true }
  )

  const impactTree = computed<ReleaseImpactSettings[]>(
    () => props.impact ?? (props.loading || props.error ? [] : sampleImpact)
  )

  const impactState = computed<ImpactState>(() => {
    if (props.loading) return 'loading'
    if (props.error) return 'unavailable'
    return props.truncated ? 'partial' : 'ready'
  })
  const impactView = ref('tree')
  const confirmOpen = ref(false)
  const dismissed = ref(false)
  const resourcesHeadingEl = ref<HTMLElement | null>(null)
  const resourcesEl = ref<HTMLElement | null>(null)

  const deploying = computed(() => props.deploying)
  const outcome = computed<Outcome>(() => {
    if (dismissed.value || props.deploying) return ''
    if (props.deployError) return 'failed'
    return props.deployed ? 'succeeded' : ''
  })

  const refused = computed(() => !props.deploying && !!props.deployError)

  const included = computed(() => cards.value.filter((card) => card.enabled))

  const missing = computed(() =>
    included.value.filter((card) => !card.readonly && !card.versions.length)
  )

  const projects = computed(() =>
    impactTree.value.flatMap((settings) =>
      settings.environments.flatMap((environment) => environment.projects)
    )
  )

  const environments = computed(() =>
    impactTree.value.flatMap((settings) =>
      settings.environments.map((environment) => environment.name)
    )
  )

  const impactSummary = computed(() =>
    copy.value.impactSummary(
      copy.value.projectsCount(projects.value.length),
      copy.value.environmentsCount(environments.value.length),
      copy.value.settingsCount(impactTree.value.length)
    )
  )

  const blocker = computed(() => {
    if (missing.value.length) return copy.value.missingVersion(missing.value[0].name)
    if (impactState.value === 'loading') return copy.value.computingImpact
    return ''
  })

  const canDeploy = computed(() => !deploying.value && !missing.value.length)

  const releaseLine = computed(() =>
    included.value
      .filter((card) => !card.readonly)
      .map((card) => `${card.name} ${resolvedVersion(card)}`)
      .join(', ')
  )

  const confirmBody = computed(() =>
    copy.value.confirmBody(
      releaseLine.value,
      copy.value.projectsCount(projects.value.length),
      environments.value.join(copy.value.listJoin)
    )
  )

  const unavailableMessage = computed(() =>
    impactState.value === 'partial' ? copy.value.truncated : props.error
  )

  const edit = async (event: MouseEvent) => {
    toast.dismiss(RUN_TOAST)
    dismissed.value = true
    emit('edit', event)
    await nextTick()
    const failedField = resourcesEl.value?.querySelector<HTMLElement>(
      '[data-failed] [aria-invalid="true"]'
    )
    if (failedField) failedField.focus()
    else resourcesHeadingEl.value?.focus()
  }

  const deploy = (event: MouseEvent) => {
    emit('deploy', event, included.value.map(cloneResource))
  }

  const confirmDeploy = (event: MouseEvent) => {
    confirmOpen.value = false
    deploy(event)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.deployRelease,
    group: () => copy.value.shortcutGroup,
    when: () => canDeploy.value && !confirmOpen.value,
    handler: () => {
      confirmOpen.value = true
    }
  })

  watch(
    () => [props.deploying, props.deployed, props.deployError],
    () => {
      dismissed.value = false
    }
  )

  watch(
    () => props.deploying,
    (running) => {
      if (!running) return
      toast.loading(
        copy.value.runToastTitle,
        runToast(copy.value.runToastDescription(releaseLine.value))
      )
    },
    { immediate: true }
  )

  watch(
    outcome,
    (next) => {
      if (next === 'failed' || next === 'succeeded') toast.dismiss(RUN_TOAST)
    },
    { immediate: true }
  )

  onBeforeUnmount(() => {
    toast.dismiss(RUN_TOAST)
  })
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-(--bg-canvas)">
    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <div
        class="layout-column-focused layout-boundary flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
      >
        <PageHeader
          :title="copy.title"
          :description="copy.description"
          size="large"
        />

        <Alert
          key="alert-1"
          v-if="outcome === 'failed'"
          severity="danger"
          :label="copy.deployFailed(deployError)"
        >
          <template #actions>
            <OutcomeActions
              :labels="labels"
              @edit="edit"
              @redeploy="deploy"
            />
          </template>
        </Alert>
        <Alert
          key="alert-2"
          v-else-if="outcome === 'succeeded'"
          severity="success"
          :label="copy.deploySucceeded(releaseLine, copy.projectsCount(projects.length))"
        >
          <template #actions>
            <OutcomeActions
              :labels="labels"
              @edit="edit"
              @redeploy="deploy"
            />
          </template>
        </Alert>

        <div
          class="grid min-w-0 items-start gap-(--layout-section-gap) xl:grid-cols-[minmax(0,1fr)_minmax(var(--container-xs),var(--container-sm))]"
        >
          <section
            ref="resourcesEl"
            aria-labelledby="release-impact-resources"
            class="flex min-w-0 flex-col gap-(--layout-group-gap)"
          >
            <h2
              id="release-impact-resources"
              ref="resourcesHeadingEl"
              tabindex="-1"
              class="text-title-sm text-(--text-default) focus-visible:outline-none"
            >
              {{ copy.resources }}
            </h2>

            <ReleaseResourceCard
              v-for="(card, index) in cards"
              :key="card.type"
              v-model:card="cards[index]"
              :deploying="deploying"
              :failure="refused && card.name === failedResource ? failedReason : ''"
              :labels="labels"
            />
          </section>

          <div class="min-w-0 xl:sticky xl:top-(--layout-boundary-start)">
            <ReleaseImpactPanel
              v-model:view="impactView"
              :state="impactState"
              :tree="impactTree"
              :summary="impactSummary"
              :projects="projects"
              :environments="environments"
              :unavailable-message="unavailableMessage"
              :labels="labels"
              @retry="(event: MouseEvent) => emit('retry', event)"
            />
          </div>
        </div>
      </div>

      <SaveBar
        variant="docked"
        column="focused"
      >
        <template #leading>
          <p
            v-if="blocker"
            class="flex items-center gap-(--spacing-xs) text-body-sm text-(--warning-foreground)"
          >
            <i
              class="az az-triangle-alert shrink-0"
              aria-hidden="true"
            />
            {{ blocker }}
          </p>
          <p
            v-else
            class="text-body-sm text-(--text-muted) max-md:hidden"
          >
            {{ copy.deployHint }}
          </p>
        </template>
        <template #actions>
          <div
            class="flex w-full gap-(--spacing-xs) @xl/save-bar:w-fit @xl/save-bar:gap-(--spacing-sm)"
          >
            <div class="min-w-0 flex-1 @xl/save-bar:flex-none">
              <Button
                class="w-full"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                href="/services/web-app"
                :disabled="deploying"
              />
            </div>
            <ConfirmDialog
              v-model:open="confirmOpen"
              :title="copy.confirmTitle"
              :description="confirmBody"
              :confirm-label="copy.deployRelease"
              variant="primary"
              size="small"
              :disabled="!canDeploy"
              @confirm="confirmDeploy"
            >
              <template #trigger>
                <div class="min-w-0 flex-1 @xl/save-bar:flex-none">
                  <Button
                    class="w-full"
                    variant="primary"
                    size="medium"
                    icon="az az-cloud-upload"
                    :disabled="!canDeploy"
                    :loading="deploying"
                    :aria-keyshortcuts="
                      shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined
                    "
                  >
                    {{ deploying ? copy.deploying : copy.deployRelease }}
                    <span
                      v-if="!deploying && shortcutsEnabled"
                      class="max-lg:hidden"
                      aria-hidden="true"
                    >
                      <Kbd
                        meta
                        key-name="enter"
                        size="small"
                      />
                    </span>
                  </Button>
                </div>
              </template>
            </ConfirmDialog>
          </div>
        </template>
      </SaveBar>
    </main>
  </div>
</template>
```

## `sample.ts`

```ts
import type { ReleaseImpactResource, ReleaseImpactSettings } from './create-release-impact.vue'

export const sampleResources: ReleaseImpactResource[] = [
  {
    type: 'service',
    name: 'web-app',
    required: true,
    enabled: true,
    versionId: 'AG1VVDJP',
    versions: [
      { id: 'AG1VVDJP', current: true, builtAt: '2026-11-10T10:00:00Z' },
      { id: 'AF3K2L9Q', builtAt: '2026-11-09T12:00:00Z' },
      { id: 'AD7M1X4R', builtAt: '2026-11-06T12:00:00Z' }
    ],
    groups: [
      {
        type: 'module',
        rows: [
          {
            name: 'auth-gateway',
            versionId: 'AB2C9D1E',
            versions: [
              { id: 'AB2C9D1E', current: true, builtAt: '2026-11-07T12:00:00Z' },
              { id: 'AA8F3G2H', builtAt: '2026-10-27T12:00:00Z' }
            ],
            sharedWith: ['checkout', 'admin-panel']
          },
          {
            name: 'geo-redirect',
            versionId: 'latest',
            versions: [{ id: 'AC4J6K8L', current: true, builtAt: '2026-11-05T12:00:00Z' }]
          }
        ]
      },
      {
        type: 'integration',
        rows: [
          {
            name: 'payments-api',
            versionId: 'AE5N7P9Q',
            versions: [{ id: 'AE5N7P9Q', current: true, builtAt: '2026-11-03T12:00:00Z' }]
          }
        ]
      }
    ]
  },
  {
    type: 'policy',
    name: 'edge-policy',
    canToggle: true,
    enabled: true,
    versionId: 'latest',
    versions: [
      { id: 'AH3R5T7V', current: true, builtAt: '2026-11-10T06:00:00Z' },
      { id: 'AG9W1X3Y', builtAt: '2026-11-07T12:00:00Z' }
    ],
    groups: []
  },
  {
    type: 'storage',
    name: 'web-app-assets',
    readonly: true,
    enabled: true,
    versionId: 'AJ2B4D6F',
    versions: [{ id: 'AJ2B4D6F', current: true, builtAt: '2026-10-27T12:00:00Z' }],
    groups: []
  },
  {
    type: 'errorPage',
    name: 'web-app-errors',
    canToggle: true,
    enabled: false,
    note: 'Left out of this release. The error page serving now keeps serving.',
    versionId: 'latest',
    versions: [{ id: 'AK8M2P4R', current: true, builtAt: '2026-10-11T12:00:00Z' }],
    groups: []
  }
]

export const sampleImpact: ReleaseImpactSettings[] = [
  {
    id: 'production-settings',
    name: 'production-settings',
    domainsCount: 6,
    environments: [
      {
        id: 'production',
        name: 'Production',
        projects: [
          { id: 'web-app', name: 'web-app', domainsCount: 2 },
          { id: 'storefront', name: 'storefront', domainsCount: 3 }
        ]
      },
      {
        id: 'preview',
        name: 'Preview',
        projects: [{ id: 'web-app-preview', name: 'web-app-preview', domainsCount: 1 }]
      }
    ]
  },
  {
    id: 'staging-settings',
    name: 'staging-settings',
    domainsCount: 0,
    environments: []
  }
]

export interface ReleaseImpactDeploymentSetting {
  id: string
  name: string
  policy: string
  environments: string[]
  workloads: number | null
  shared?: boolean
  managed?: boolean
}

export interface ReleaseImpactSettingsGroup {
  key: string
  label: string
  selectable: boolean
  notice?: string
  action?: string
  href?: string
  items: ReleaseImpactDeploymentSetting[]
}

export const sampleSettingsGroups: ReleaseImpactSettingsGroup[] = [
  {
    key: 'yours',
    label: 'Your Deployment Settings',
    selectable: true,
    items: [
      {
        id: 'storefront-shared',
        name: 'storefront-shared',
        policy: 'Flexible binding · Deploys on release',
        environments: ['Production', 'Staging', 'Preview', 'QA', 'Load test'],
        workloads: 4,
        shared: true
      },
      {
        id: 'web-app-production',
        name: 'web-app-production',
        policy: 'Strict binding · Deploys on release',
        environments: ['Production'],
        workloads: 1
      },
      {
        id: 'api-staging',
        name: 'api-staging',
        policy: 'Flexible binding · Manual approval',
        environments: ['Staging'],
        workloads: 0
      },
      {
        id: 'docs-preview',
        name: 'docs-preview',
        policy: 'Flexible binding · Deploys on release',
        environments: ['Preview'],
        workloads: null
      }
    ]
  },
  {
    key: 'managed',
    label: 'Managed',
    selectable: true,
    items: [
      {
        id: 'default-settings',
        name: 'default-settings',
        policy: 'Flexible binding · Deploys on release',
        environments: ['Production', 'Preview'],
        workloads: 12,
        managed: true
      }
    ]
  },
  {
    key: 'inactive',
    label: 'Inactive',
    selectable: false,
    notice: 'Activate this Deployment Setting before a release can deploy with it.',
    action: 'Activate in deployment settings',
    href: 'https://example.com/deployment-settings/legacy-checkout',
    items: [
      {
        id: 'legacy-checkout',
        name: 'legacy-checkout',
        policy: 'Strict binding · Manual approval',
        environments: ['Production'],
        workloads: 2
      }
    ]
  }
]
```

## `lib/release-impact.ts`

```ts
import type {
  ReleaseImpactResource,
  ReleaseImpactResourceType,
  ReleaseImpactVersion
} from '../types'
import type { ReleaseImpactCopy } from './release-impact-copy'

export interface ResourceTypeMeta {
  labelKey: keyof ReleaseImpactCopy
  icon: string
}

export interface VersionedResource {
  versionId: string
  versions: ReleaseImpactVersion[]
}

export const LATEST = 'latest'

export const resourceTypes: Record<ReleaseImpactResourceType, ResourceTypeMeta> = {
  service: { labelKey: 'typeService', icon: 'az az-server' },
  policy: { labelKey: 'typePolicy', icon: 'az az-shield' },
  storage: { labelKey: 'typeStorage', icon: 'az az-inbox' },
  errorPage: { labelKey: 'typeErrorPage', icon: 'az az-file' },
  module: { labelKey: 'typeModule', icon: 'az az-code' },
  integration: { labelKey: 'typeIntegration', icon: 'az az-link' }
}

export const cloneResource = (card: ReleaseImpactResource): ReleaseImpactResource => ({
  ...card,
  versions: card.versions.map((version) => ({ ...version })),
  groups: card.groups.map((group) => ({
    ...group,
    rows: group.rows.map((row) => ({
      ...row,
      versions: row.versions.map((version) => ({ ...version }))
    }))
  }))
})

export const versionLabel = (card: VersionedResource, id: unknown, latest: string) => {
  if (id === LATEST) return latest
  return card.versions.find((version) => version.id === id)?.id ?? String(id)
}

export const resolvedVersion = (card: ReleaseImpactResource) =>
  card.versionId === LATEST
    ? (card.versions.find((version) => version.current)?.id ?? '')
    : card.versionId

export const dependencyCount = (card: ReleaseImpactResource) =>
  card.groups.reduce((total, group) => total + group.rows.length, 0)
```

## `lib/release-impact-copy.ts`

```ts
export const RELEASE_IMPACT_COPY = {
  title: 'Review and deploy',
  description:
    'Check the resources this release deploys and everything it reaches, then deploy it.',
  deployFailed: (error: string) =>
    `The release wasn't deployed. ${error} Nothing changed in traffic.`,
  deploySucceeded: (release: string, projects: string) =>
    `Release deployed. ${release} serve ${projects} now.`,
  edit: 'Edit',
  redeploy: 'Redeploy',
  resources: 'Resources',
  deployHint: 'Deploying puts every included resource into traffic at the version shown.',
  cancel: 'Cancel',
  confirmTitle: 'Deploy this release?',
  confirmBody: (release: string, projects: string, environments: string) =>
    `${release} go into traffic on ${projects} in ${environments}. Resources left out keep the version they serve now.`,
  deployRelease: 'Deploy release',
  deploying: 'Deploying…',
  shortcutGroup: 'Page',
  runToastTitle: 'Deploying release…',
  runToastDescription: (release: string) => `${release}. It keeps running if you leave.`,
  impactSummary: (projects: string, environments: string, settings: string) =>
    `This release reaches ${projects} in ${environments} through ${settings}.`,
  missingVersion: (name: string) =>
    `${name} has no Ready version, so the release cannot be deployed.`,
  truncated:
    'The projects list was truncated, so these numbers may be incomplete. You can still deploy.',
  listJoin: ' and ',
  projectsCount: (count: number) => `${count} ${count === 1 ? 'project' : 'projects'}`,
  environmentsCount: (count: number) => `${count} ${count === 1 ? 'environment' : 'environments'}`,
  settingsCount: (count: number) =>
    `${count} ${count === 1 ? 'Deployment Setting' : 'Deployment Settings'}`,
  domainsCount: (count: number) => `${count} ${count === 1 ? 'domain' : 'domains'}`,

  impact: 'Impact',
  impactView: 'Impact view',
  viewTree: 'Tree',
  viewFlow: 'Flow',
  computingImpact: 'Computing impact…',
  computingImpactStatus: 'Computing impact',
  settingsSelected: (settings: string) => `${settings} selected`,
  retry: 'Retry',
  settingsReached: 'Deployment Settings this release reaches',
  noProjectsDeploy: 'No projects deploy with these settings yet.',
  noProjectsYet: 'No projects yet',
  environmentsOf: (name: string) => `Environments of ${name}`,

  typeService: 'Service',
  typePolicy: 'Policy',
  typeStorage: 'Storage',
  typeErrorPage: 'Error page',
  typeModule: 'Modules',
  typeIntegration: 'Integrations',
  readOnly: 'Read-only',
  required: 'Required',
  leaveOut: (name: string) => `Leave ${name} out of this release`,
  include: (name: string) => `Include ${name} in this release`,
  keptFromActive: 'Kept from the active release.',
  releaseOf: (name: string) => `${name} release`,
  resourceOf: (name: string) => `${name} resource`,
  resource: 'Resource',
  version: 'Version',
  selectVersion: 'Select a version',
  trackLatest: 'Track latest Ready',
  resolvesAtDeploy: 'resolves at deploy',
  pinVersion: 'Pin a ready version',
  current: 'Current',
  noReadyVersion: (name: string) => `${name} has no Ready version, so it cannot be deployed.`,
  resolvesTo: (version: string) => `Resolves to ${version} when the release deploys.`,
  buildVersion: 'Build a version',
  dependencies: 'Dependencies',
  sharedDependency:
    'A shared dependency deploys at one version. Changing it here changes it under every resource in this release that references it.',
  alsoReferencedBy: (names: string) => `Also referenced by ${names}.`,
  shared: 'Shared',
  versionOf: (name: string) => `Version of ${name}`,

  chooseTitle: 'Select deployment settings',
  chooseDescription:
    'A Deployment Setting binds a service, and optionally a firewall and an error page. Selecting one deploys into every environment and workload that uses it.',
  settingsHeading: 'Deployment Settings',
  searchSettingsPlaceholder: (total: number) => `Search ${total} Deployment Settings`,
  searchSettings: 'Search deployment settings',
  selectedCount: (count: number) => `${count} selected`,
  selectAll: 'Select all',
  clear: 'Clear',
  noSettingsMatch: 'No Deployment Settings match',
  noMatchDescription: (query: string) => `Nothing is named like “${query}”.`,
  clearSearch: 'Clear search',
  managed: 'Managed',
  environmentOne: 'environment',
  environmentOther: 'environments',
  loadingWorkloads: 'Loading the workloads it affects',
  workloadsAffected: (count: number) =>
    `${count} ${count === 1 ? 'workload' : 'workloads'} affected`,
  noWorkloads: 'No workloads deploy with it yet',
  inactive: 'Inactive',
  continueHint: 'Next, review the resources and everything this release reaches.',
  selectHint: 'Select at least one Deployment Setting to continue.',
  continue: 'Continue'
}

export type ReleaseImpactCopy = typeof RELEASE_IMPACT_COPY
```

## `parts/release-impact-panel.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
  import Spinner from '@aziontech/ui/spinner'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from '../lib/release-impact-copy'
  import type { ReleaseImpactProject, ReleaseImpactSettings } from '../types'

  export interface ReleaseImpactPanelProps {
    /** Whether the impact is ready, loading, truncated or unavailable. */
    state: 'ready' | 'loading' | 'partial' | 'unavailable'
    /** The Deployment Settings the release reaches, with their environments and projects. */
    tree: ReleaseImpactSettings[]
    /** One sentence on what the release reaches. */
    summary: string
    /** Every project the release reaches. */
    projects: ReleaseImpactProject[]
    /** Every environment the release reaches. */
    environments: string[]
    /** Why the impact is incomplete or unavailable. */
    unavailableMessage: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ReleaseImpactCopy>
  }

  const props = withDefaults(defineProps<ReleaseImpactPanelProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  /** Tree or Flow. */
  const view = defineModel<string>('view', { required: true })

  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))

  const impactViews = computed(() => [
    { label: copy.value.viewTree, value: 'tree' },
    { label: copy.value.viewFlow, value: 'flow' }
  ])

  const ENVIRONMENT_BRANCH_CLASS =
    'relative flex min-w-0 flex-col before:absolute before:top-0 before:-start-(--tree-rail) before:h-4 before:w-(--tree-rail) before:rounded-es-(--shape-control) before:border-b ' +
    "before:border-s before:border-(--border-default) before:content-[''] after:absolute after:top-4 after:bottom-0 after:-start-(--tree-rail) after:border-s " +
    "after:border-(--border-default) after:content-[''] last:after:hidden"

  const PROJECT_BRANCH_CLASS =
    'relative flex min-w-0 before:absolute before:top-0 before:-start-(--tree-rail) before:h-4 before:w-(--tree-rail) before:rounded-es-(--shape-control) before:border-b before:border-s ' +
    "before:border-(--border-default) before:content-[''] after:absolute after:top-4 after:bottom-0 after:-start-(--tree-rail) after:border-s after:border-(--border-default) " +
    "after:content-[''] last:after:hidden"

  const SETTINGS_NODE_CLASS =
    'flex min-w-0 shrink-0 flex-col gap-(--spacing-2xs) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised) px-(--spacing-sm) py-(--spacing-xs) ' +
    'sm:w-(--size-40)'
</script>

<template>
  <Card>
    <template #header>
      <div class="flex min-w-0 flex-1 items-center justify-between gap-(--spacing-xs)">
        <h2 class="flex min-w-0 items-center gap-(--spacing-xs)">
          <i
            class="az az-bullseye shrink-0 text-(--text-muted)"
            aria-hidden="true"
          />
          <span class="truncate text-label-md text-(--text-default)">{{ copy.impact }}</span>
        </h2>
        <ToggleGroup
          v-if="state === 'ready' || state === 'partial'"
          v-model="view"
          :options="impactViews"
          :aria-label="copy.impactView"
          size="small"
          class="shrink-0"
        />
      </div>
    </template>
    <template #default>
      <div
        :aria-busy="state === 'loading' || undefined"
        class="flex min-w-0 flex-col gap-(--spacing-sm)"
      >
        <div
          v-if="state === 'loading'"
          class="flex min-w-0 flex-col gap-(--spacing-sm)"
        >
          <span class="flex items-center gap-(--spacing-xs)">
            <span class="flex size-4 shrink-0 text-(--text-muted)">
              <Spinner class="w-full" />
            </span>
            <span class="text-body-sm text-(--text-muted)">{{ copy.computingImpact }}</span>
          </span>
          <Skeleton height="var(--size-4)" />
          <Skeleton
            height="var(--size-4)"
            width="80%"
          />
          <Skeleton
            height="var(--size-4)"
            width="60%"
          />
        </div>

        <div
          v-else-if="state === 'unavailable'"
          class="flex min-w-0 flex-col items-start gap-(--spacing-sm)"
        >
          <Alert
            severity="warning"
            size="small"
            :label="unavailableMessage"
          />
          <span class="text-body-xs text-(--text-muted)">
            {{ copy.settingsSelected(copy.settingsCount(tree.length)) }}
          </span>
          <Button
            :label="copy.retry"
            variant="outline"
            size="small"
            icon="az az-refresh"
            @click="emit('retry', $event)"
          />
        </div>

        <template v-else>
          <Alert
            v-if="state === 'partial'"
            severity="warning"
            size="small"
            :label="unavailableMessage"
          />

          <ul
            v-if="view === 'tree'"
            :aria-label="copy.settingsReached"
            class="m-0 flex min-w-0 list-none flex-col p-0 [--tree-indent:calc(var(--spacing-sm)*2)] [--tree-rail:var(--spacing-sm)]"
          >
            <li
              v-for="settings in tree"
              :key="settings.id"
              class="flex min-w-0 flex-col"
            >
              <span class="flex min-h-8 min-w-0 items-center justify-between gap-(--spacing-xs)">
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <i
                    class="az az-sliders-horizontal shrink-0 text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="truncate text-label-md text-(--text-default)">
                    {{ settings.name }}
                  </span>
                </span>
                <span class="shrink-0 text-body-xs tabular-nums text-(--text-muted)">
                  {{ copy.domainsCount(settings.domainsCount) }}
                </span>
              </span>
              <p
                v-if="!settings.environments.length"
                class="ps-(--tree-indent) text-body-xs text-(--text-muted)"
              >
                {{ copy.noProjectsDeploy }}
              </p>
              <ul
                v-else
                class="m-0 flex min-w-0 list-none flex-col p-0 ps-(--tree-indent)"
              >
                <li
                  v-for="environment in settings.environments"
                  :key="environment.id"
                  :class="ENVIRONMENT_BRANCH_CLASS"
                >
                  <span
                    class="flex min-h-8 min-w-0 items-center justify-between gap-(--spacing-xs)"
                  >
                    <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                      <i
                        class="az az-sitemap shrink-0 text-(--text-muted)"
                        aria-hidden="true"
                      />
                      <span class="truncate text-label-md text-(--text-default)">
                        {{ environment.name }}
                      </span>
                    </span>
                    <span class="shrink-0 text-body-xs tabular-nums text-(--text-muted)">
                      {{ copy.projectsCount(environment.projects.length) }}
                    </span>
                  </span>
                  <ul class="m-0 flex min-w-0 list-none flex-col p-0 ps-(--tree-indent)">
                    <li
                      v-for="project in environment.projects"
                      :key="project.id"
                      :class="PROJECT_BRANCH_CLASS"
                    >
                      <span
                        class="flex min-h-8 min-w-0 flex-1 items-center justify-between gap-(--spacing-xs)"
                      >
                        <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                          <i
                            class="az az-folder shrink-0 text-(--text-muted)"
                            aria-hidden="true"
                          />
                          <span class="truncate text-body-sm text-(--text-default)">
                            {{ project.name }}
                          </span>
                        </span>
                        <span class="shrink-0 text-body-xs tabular-nums text-(--text-muted)">
                          {{ copy.domainsCount(project.domainsCount) }}
                        </span>
                      </span>
                    </li>
                  </ul>
                </li>
              </ul>
            </li>
          </ul>

          <ul
            v-else
            :aria-label="copy.settingsReached"
            class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-md) p-0"
          >
            <li
              v-for="settings in tree"
              :key="settings.id"
              class="flex min-w-0 flex-col items-stretch gap-(--spacing-xs) sm:flex-row sm:items-center"
            >
              <span :class="SETTINGS_NODE_CLASS">
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <i
                    class="az az-sliders-horizontal shrink-0 text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="truncate text-label-md text-(--text-default)">
                    {{ settings.name }}
                  </span>
                </span>
                <span class="text-body-xs tabular-nums text-(--text-muted)">
                  {{ copy.domainsCount(settings.domainsCount) }}
                </span>
              </span>
              <i
                class="az az-arrow-right hidden shrink-0 text-body-xs text-(--text-muted) sm:block rtl:-scale-x-100"
                aria-hidden="true"
              />
              <span
                v-if="!settings.environments.length"
                class="flex rounded-(--shape-card) border border-dashed border-(--border-muted) px-(--spacing-sm) py-(--spacing-xs) text-body-xs text-(--text-muted)"
              >
                {{ copy.noProjectsYet }}
              </span>
              <ul
                v-else
                :aria-label="copy.environmentsOf(settings.name)"
                class="m-0 flex min-w-0 flex-1 list-none flex-col gap-(--spacing-xs) p-0"
              >
                <li
                  v-for="environment in settings.environments"
                  :key="environment.id"
                  class="flex min-w-0 flex-col gap-(--spacing-xs) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-xs)"
                >
                  <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                    <i
                      class="az az-sitemap shrink-0 text-(--text-muted)"
                      aria-hidden="true"
                    />
                    <span class="truncate text-label-md text-(--text-default)">
                      {{ environment.name }}
                    </span>
                    <Tag
                      :label="copy.projectsCount(environment.projects.length)"
                      severity="neutral"
                      size="small"
                    />
                  </span>
                  <span
                    v-for="project in environment.projects"
                    :key="project.id"
                    class="flex min-w-0 items-center gap-(--spacing-xs)"
                  >
                    <i
                      class="az az-folder shrink-0 text-(--text-muted)"
                      aria-hidden="true"
                    />
                    <span class="truncate text-body-sm text-(--text-muted)">
                      {{ project.name }}
                    </span>
                  </span>
                </li>
              </ul>
            </li>
          </ul>
        </template>
        <span
          class="sr-only"
          role="status"
        >
          {{ state === 'loading' ? copy.computingImpactStatus : '' }}
        </span>
      </div>
    </template>
    <template
      v-if="state === 'ready' || state === 'partial'"
      #footer
    >
      <p class="text-body-sm text-(--text-muted)">{{ summary }}</p>
    </template>
  </Card>
</template>
```

## `parts/release-resource-card.vue`

```ts
<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import Badge from '@aziontech/ui/badge'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    dependencyCount,
    LATEST,
    resolvedVersion,
    resourceTypes,
    versionLabel
  } from '../lib/release-impact'
  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from '../lib/release-impact-copy'
  import type { ReleaseImpactResource } from '../types'

  export interface ReleaseResourceCardProps {
    /** A deploy is running: the controls lock. */
    deploying?: boolean
    /** Why the last run refused this resource, shown under its Version field; empty for none. */
    failure?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ReleaseImpactCopy>
  }

  const props = withDefaults(defineProps<ReleaseResourceCardProps>(), {
    deploying: false,
    failure: '',
    labels: () => ({})
  })

  /** The resource, its inclusion and the version it deploys at. */
  const card = defineModel<ReleaseImpactResource>('card', { required: true })

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')

  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))

  const typeLabel = (type: ReleaseImpactResource['type']) =>
    String(copy.value[resourceTypes[type].labelKey])
</script>

<template>
  <Card
    :padded="false"
    :aria-label="`${typeLabel(card.type)} ${card.name}`"
    :data-included="card.enabled || null"
    :data-failed="failure ? '' : null"
  >
    <template #header>
      <div class="flex min-w-0 flex-1 items-center justify-between gap-(--spacing-xs)">
        <span class="flex min-w-0 items-center gap-(--spacing-xs)">
          <i
            :class="resourceTypes[card.type].icon"
            class="shrink-0 text-(--text-muted)"
            aria-hidden="true"
          />
          <span class="truncate text-label-md text-(--text-default)">
            {{ typeLabel(card.type) }}
          </span>
        </span>
        <span class="flex shrink-0 items-center gap-(--spacing-xs)">
          <Tag
            key="tag-1"
            v-if="card.readonly"
            :label="copy.readOnly"
            severity="neutral"
            icon="az az-lock"
            size="small"
          />
          <Tag
            key="tag-2"
            v-else-if="card.required"
            :label="copy.required"
            severity="warning"
            size="small"
          />
          <Tooltip
            v-if="card.canToggle"
            :content="card.enabled ? copy.leaveOut(card.name) : copy.include(card.name)"
          >
            <Switch
              v-model="card.enabled"
              :disabled="deploying"
              :aria-label="copy.include(card.name)"
            />
          </Tooltip>
        </span>
      </div>
    </template>
    <template #default>
      <p
        v-if="!card.enabled"
        class="p-(--spacing-md) text-body-sm text-(--text-muted)"
      >
        {{ card.note }}
      </p>

      <div
        v-else
        class="flex min-w-0 flex-col gap-(--spacing-md) p-(--spacing-md)"
      >
        <p
          v-if="card.readonly"
          class="text-body-sm text-(--text-muted)"
        >
          {{ copy.keptFromActive }}
        </p>

        <KeyValueList
          v-if="card.readonly"
          :columns="2"
          :aria-label="copy.releaseOf(card.name)"
          data-testid="release-resource-card__kept"
        >
          <KeyValueList.Item :label="copy.resource">
            <bdi>{{ card.name }}</bdi>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.version">
            <bdi>{{ versionLabel(card, card.versionId, copy.trackLatest) }}</bdi>
          </KeyValueList.Item>
        </KeyValueList>

        <div
          v-else
          class="grid min-w-0 gap-(--spacing-sm) sm:grid-cols-2"
        >
          <KeyValueList
            :aria-label="copy.resourceOf(card.name)"
            data-testid="release-resource-card__resource"
          >
            <KeyValueList.Item :label="copy.resource">
              <bdi>{{ card.name }}</bdi>
            </KeyValueList.Item>
          </KeyValueList>

          <Field :invalid="!card.versions.length || !!failure">
            <Field.Label>{{ copy.version }}</Field.Label>
            <Select
              v-model="card.versionId"
              size="medium"
              :placeholder="copy.selectVersion"
              :disabled="deploying || !card.versions.length"
              :invalid="!card.versions.length || !!failure"
              :display-value="(value) => versionLabel(card, value, copy.trackLatest)"
            >
              <Select.Trigger class="w-full" />
              <Select.Content>
                <Select.Item
                  :value="LATEST"
                  icon="az az-sync"
                >
                  {{ copy.trackLatest }}
                  <template #tag>
                    <span class="shrink-0 text-body-xs text-(--text-muted)">
                      {{ copy.resolvesAtDeploy }}
                    </span>
                  </template>
                </Select.Item>
                <Select.Group :label="copy.pinVersion">
                  <Select.Item
                    v-for="version in card.versions"
                    :key="version.id"
                    :value="version.id"
                  >
                    {{ version.id }}
                    <template #tag>
                      <span class="flex shrink-0 items-center gap-(--spacing-xs)">
                        <Tag
                          v-if="version.current"
                          :label="copy.current"
                          severity="success"
                          size="small"
                        />
                        <span class="text-body-xs text-(--text-muted)">
                          {{ ago(version.builtAt) }}
                        </span>
                      </span>
                    </template>
                  </Select.Item>
                </Select.Group>
              </Select.Content>
            </Select>
            <Field.Error
              key="field.error-1"
              v-if="!card.versions.length"
            >
              {{ copy.noReadyVersion(card.name) }}
            </Field.Error>
            <Field.Error
              key="field.error-2"
              v-else-if="failure"
              >{{ failure }}</Field.Error
            >
            <Field.Description v-else-if="card.versionId === LATEST">
              {{ copy.resolvesTo(resolvedVersion(card)) }}
            </Field.Description>
          </Field>
        </div>

        <Button
          v-if="!card.versions.length"
          class="self-start"
          :label="copy.buildVersion"
          variant="ghost"
          size="small"
          icon="az az-external-link"
          href="/services/edge-policy/versions"
        />

        <div
          v-if="card.groups.length"
          class="flex min-w-0 flex-col rounded-(--shape-card) border border-(--border-default)"
        >
          <div
            class="flex min-w-0 items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
          >
            <h3 class="truncate text-label-md text-(--text-default)">{{ copy.dependencies }}</h3>
            <Badge
              :label="String(dependencyCount(card))"
              variant="secondary"
              size="small"
            />
          </div>
          <Accordion
            type="multiple"
            size="medium"
            :default-value="card.groups.map((group) => group.type)"
          >
            <Accordion.Item
              v-for="group in card.groups"
              :key="group.type"
              :value="group.type"
            >
              <Accordion.Trigger>
                <span class="flex min-w-0 flex-1 items-center gap-(--spacing-xs)">
                  <i
                    :class="resourceTypes[group.type].icon"
                    class="shrink-0 text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="truncate text-label-md text-(--text-default)">
                    {{ typeLabel(group.type) }}
                  </span>
                  <Badge
                    :label="String(group.rows.length)"
                    variant="secondary"
                    size="small"
                  />
                </span>
              </Accordion.Trigger>
              <Accordion.Content>
                <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
                  <Alert
                    v-if="group.rows.some((row) => row.sharedWith?.length)"
                    severity="info"
                    size="small"
                    :label="copy.sharedDependency"
                  />
                  <div
                    v-for="row in group.rows"
                    :key="row.name"
                    class="flex min-w-0 flex-col gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-muted) p-(--spacing-sm)"
                  >
                    <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                      <span class="truncate text-label-sm text-(--text-default)">
                        {{ row.name }}
                      </span>
                      <Tooltip
                        v-if="row.sharedWith?.length"
                        :content="copy.alsoReferencedBy(row.sharedWith.join(copy.listJoin))"
                      >
                        <span
                          tabindex="0"
                          class="inline-flex shrink-0 rounded-(--shape-control) focus-ring"
                        >
                          <Tag
                            :label="copy.shared"
                            severity="info"
                            icon="az az-link"
                            size="small"
                          />
                        </span>
                      </Tooltip>
                    </div>
                    <Select
                      v-model="row.versionId"
                      size="medium"
                      :disabled="deploying"
                      :display-value="(value) => versionLabel(row, value, copy.trackLatest)"
                    >
                      <Select.Trigger
                        class="w-full"
                        :aria-label="copy.versionOf(row.name)"
                      />
                      <Select.Content>
                        <Select.Item
                          :value="LATEST"
                          icon="az az-sync"
                        >
                          {{ copy.trackLatest }}
                        </Select.Item>
                        <Select.Group :label="copy.pinVersion">
                          <Select.Item
                            v-for="version in row.versions"
                            :key="version.id"
                            :value="version.id"
                          >
                            {{ version.id }}
                            <template #tag>
                              <span class="flex shrink-0 items-center gap-(--spacing-xs)">
                                <Tag
                                  v-if="version.current"
                                  :label="copy.current"
                                  severity="success"
                                  size="small"
                                />
                                <span class="text-body-xs text-(--text-muted)">
                                  {{ ago(version.builtAt) }}
                                </span>
                              </span>
                            </template>
                          </Select.Item>
                        </Select.Group>
                      </Select.Content>
                    </Select>
                  </div>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
        </div>
      </div>
    </template>
  </Card>
</template>
```

## `types.ts`

```ts
/** The kind of resource a card or a dependency row deploys. */
export type ReleaseImpactResourceType =
  'service' | 'policy' | 'storage' | 'errorPage' | 'module' | 'integration'

/** One version a resource can deploy at. */
export interface ReleaseImpactVersion {
  /** Version identifier. */
  id: string
  /** The latest Ready version. */
  current?: boolean
  /** When it was built, as an ISO 8601 string. */
  builtAt: string
}

/** A dependency row inside a resource card. */
export interface ReleaseImpactDependency {
  /** Resource name. */
  name: string
  /** The version it deploys at, or latest to track the latest Ready one. */
  versionId: string
  /** The versions it can deploy at. */
  versions: ReleaseImpactVersion[]
  /** Other services that use the same resource. */
  sharedWith?: string[]
}

/** The dependencies of one type under a resource card. */
export interface ReleaseImpactDependencyGroup {
  /** The dependency type, which names the group. */
  type: ReleaseImpactResourceType
  /** The dependencies. */
  rows: ReleaseImpactDependency[]
}

/** One resource the release deploys. */
export interface ReleaseImpactResource {
  /** The resource type, unique per release. */
  type: ReleaseImpactResourceType
  /** Resource name. */
  name: string
  /** The release cannot leave it out. */
  required?: boolean
  /** A switch can leave it out of the release. */
  canToggle?: boolean
  /** It deploys as it is, with no version to pick. */
  readonly?: boolean
  /** It is part of the release. */
  enabled: boolean
  /** A line shown while it is left out. */
  note?: string
  /** The version it deploys at, or latest to track the latest Ready one; empty when it has none. */
  versionId: string
  /** The versions it can deploy at; empty when it has no Ready version. */
  versions: ReleaseImpactVersion[]
  /** Its dependencies, grouped by type. */
  groups: ReleaseImpactDependencyGroup[]
}

/** A project a Deployment Setting deploys. */
export interface ReleaseImpactProject {
  /** Project identifier. */
  id: string
  /** Project name. */
  name: string
  /** Domains the project serves. */
  domainsCount: number
}

/** An environment under a Deployment Setting. */
export interface ReleaseImpactEnvironment {
  /** Environment identifier. */
  id: string
  /** Environment name, e.g. Production. */
  name: string
  /** The projects that deploy in it. */
  projects: ReleaseImpactProject[]
}

/** A Deployment Setting the release reaches. */
export interface ReleaseImpactSettings {
  /** Setting identifier. */
  id: string
  /** Setting name. */
  name: string
  /** Domains reached through it. */
  domainsCount: number
  /** The environments it deploys to. */
  environments: ReleaseImpactEnvironment[]
}
```

## `parts/outcome-actions.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from '../lib/release-impact-copy'

  export interface OutcomeActionsProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ReleaseImpactCopy>
  }

  const props = withDefaults(defineProps<OutcomeActionsProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    edit: [event: MouseEvent]
    redeploy: [event: MouseEvent]
  }>()

  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))
</script>

<template>
  <div class="flex shrink-0 items-center gap-(--spacing-xs)">
    <Button
      :label="copy.edit"
      variant="outline"
      size="small"
      @click="(event: MouseEvent) => emit('edit', event)"
    />
    <Button
      :label="copy.redeploy"
      variant="outline"
      size="small"
      icon="az az-refresh"
      @click="(event: MouseEvent) => emit('redeploy', event)"
    />
  </div>
</template>
```
