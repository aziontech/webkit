# CreateDeployDrawer API (`create/create-deploy-drawer`)

> The sections of [CreateDeployDrawer](../create-deploy-drawer.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

deploy drawer; deploy panel; deploy service; choose versions to deploy; dependencies before deploy; release drawer; gaveta de deploy; implantar serviço; escolher versão

## Building blocks

### A. Trigger and frame — `Drawer`, `DrawerTrigger`, `Button`, `DrawerContent` (required)

An outlined medium `Button` reading Deploy inside `DrawerTrigger`, on the service or project page. The `Drawer` is `size="large"`, portals over the page with an overlay and holds one `form` with an `aria-label` equal to the title.

### B. Panel header — `PanelHeader`, `DrawerTitle` (required)

`DrawerTitle` reads Deploy, or Build and deployment while a version is being built first. The drawer's own close button sits on the right, and the footer's Cancel closes it too. The drawer's choices register with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, `enabled` while open): once the user changed a version, the project or the environment, Cancel, Esc, the overlay or leaving the page asks Keep editing or Discard changes in a `ConfirmDialog` (`parts/deploy-leave-dialog.vue`) before the drawer closes. Every open starts clean from `defaultValues`; Deploy closes it without asking.

### C. Sections — `PanelBody`, `SettingsGroup`, `Skeleton`, `Alert`, `Spinner` (required)

`PanelBody` holds one `fieldset` of `SettingsGroup` bands, each with a title and a `hint`: Resources, Project, Environment, Projects impacted on a service; Resources and Environment on a project. The order is the order of the decision: what, where, then what else it reaches. While the deploy targets load, `Skeleton` blocks stand in for Resources and Environment; a failed load is a danger `Alert` with Try again; a build in progress is one row with its version `Tag`, its elapsed seconds and a `Spinner` in place of Resources.

### D. Resources card — `Card`, `Separator`, `Item`, `StatusIndicator`, `DropdownMenu`, `Input`, `Avatar`, `Button` (required)

`Card :padded="false"` with one small inline `Item` per resource, split by `Separator`s. Each row shows a `StatusIndicator` reading Ready, or a warning No ready version when no version is ready, and the picked version. Change version, an outlined small `Button`, opens a `DropdownMenu`: the summary and a search `Input` in its top slot, one `DropdownMenu.Item` per version (the author `Avatar` on the left, the name with an Active `StatusIndicator`, the age on the right, the picked one `selected`), and a ghost Load more `Button` in its bottom slot. The menu gives the rows their roles, arrow-key movement, hover and focus, so the block never re-types them. Disable Change version when there is nothing to change to. With no `resources` the card says in one line that nothing is bound yet. On a phone the row title wraps (type, name and status), the domain links truncate before their +N count, and Change version and the project Change menu move under the row instead of drawing over it.

### E. Dependencies — `Accordion`, `Item`, `StatusIndicator`, `Tag`, `DropdownMenu` (required)

A small `Accordion` below the resource rows, collapsed, listing the modules and integrations the service references, each with its Ready `StatusIndicator`, its own version and Change version menu. Dependencies go out with the deploy, so they are shown even when the user does not change them.

### F. Project — `ToggleGroup`, `Item`, `Tag`, `Link`, `Tooltip`, `Popover`, `DropdownMenu` (required on a service)

A full-width `ToggleGroup` in the card header switches between Use existing and Create new. The project is an outlined `Item`: its name, a New `Tag` when it will be created, and its domains grouped by environment, the first one a small `Link` (`target="_blank"`, with its external glyph) under a `Tooltip` that says it opens in a new tab, the rest behind a `+N` `Tag` whose `Popover.Trigger` is named "N more domains" and opens a searchable `Popover` listing each domain as a `Link`. Never hand-roll the anchors. Change opens a `DropdownMenu` of the projects grouped by how they relate to the service.

### G. Environment — `RadioGroup`, `Tag`, `EmptyState` (required)

Choice cards, a `RadioGroup` with `variant="card"` and one item per environment of the project, each with one sentence on how it serves traffic and a small `Tag` such as Last Used. The group carries an `aria-label`. With no `environments` a small bordered `EmptyState` says there is nowhere to deploy yet, and Deploy is disabled with the reason in the footer.

### H. Projects impacted and commit — `Item`, `Tag`, `Link`, `Tooltip`, `Popover`, `PanelFooter`, `Button` (required on a service)

Every project the chosen environment's shared Deployment Settings deploy to, grouped by environment, the current one tagged Selected, with its domains shown like the Project card. `PanelFooter` holds an outlined medium Cancel `Button`, then the primary medium `Button` reading Deploy at the end, of `type="submit"`, like every create and edit drawer. On its left, once a version differs from the live one, one muted line counts the changes and names the environment they go live in.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the deploy targets through props and emits every action; it fetches and deploys nothing. The record types (`DeployDrawerResource`, `DeployDrawerProjectGroup`, `DeployDrawerEnvironment`, `DeployDrawerImpact`, `DeployDrawerBuild`, `DeployDrawerValues`) and `DeployDrawerProps` are exported from `create-deploy-drawer.vue`, and `sample.ts` holds the sample records. The block never reads the sample: the variants import it and pass it as props. Every list defaults to `[]`. When `loading` ends on an open drawer the user has not changed, it takes `defaultValues` and the first environment again; a choice already made stays. With no environment chosen Deploy is disabled and the footer says why. `projectGroups` or `impacted` left out or passed as `[]` hides its section.

| Prop | Type | What it does |
| --- | --- | --- |
| `resources` | `DeployDrawerResource[]` | The resources with their Ready versions and the dependencies they reference. Empty, the card says nothing is bound yet. |
| `projectGroups` | `DeployDrawerProjectGroup[]` | The projects Use existing offers, in groups. Empty, the Project section is hidden. |
| `newProject` | `DeployDrawerProject` | The project Create new makes. Without a name, Project offers Use existing only. |
| `environments` | `DeployDrawerEnvironment[]` | The targets to go live in (environments, or deployments), the first selected by default. Empty, an `EmptyState` and Deploy disabled. |
| `impacted` | `DeployDrawerImpact[]` | The projects the shared Deployment Settings reach. Empty, the section is hidden. |
| `targetLabel` | `string` | What a target is called: the section heading and the radio group's name. `Environment`. |
| `targetHint` | `string` | The hint under the target section. |
| `trigger` | `boolean` | Renders the Deploy trigger (default). `false`: the app opens the drawer with `v-model:open`. |
| `defaultValues` | `Partial<DeployDrawerValues>` | The versions, project and environment every open resets to. |
| `build` | `DeployDrawerBuild` | A build in progress: a Building row replaces Resources, the rest is inert, Deploy off. |
| `loading` | `boolean` | The deploy targets are loading; `Skeleton` blocks, Deploy disabled. |
| `error` | `string` | Why they failed to load, in a danger `Alert` with Try again; Deploy disabled. |
| `v-model:open` | `boolean` | Whether the drawer shows; the trigger opens it and Deploy closes it. |
| `dependenciesOpen` | `boolean` | Opens every Dependencies disclosure when the drawer opens. |
| `dependenciesLoadingKeys` | `string[]` | Resources whose dependencies are reloading: `Skeleton` rows, a status line, Deploy waits. |
| `impactedLoading` | `boolean` | Projects impacted are reloading: `Skeleton` rows, `aria-busy`, a status line, Deploy waits. |
| `blocker` | `string` | Why Deploy cannot run, said in the footer and tied to Deploy by `aria-describedby`. |
| `v-model:versions` | `Record<string, string>` | The picked version per resource key; every open resets it to `defaultValues`. |
| `v-model:environment` | `string` | The chosen environment; every open resets it to `defaultValues`. |
| `targets` | `DeployDrawerTarget[]` | The Deployment Settings the chosen environment goes live through; two or more hand off. |
| `labels` | `DeployDrawerLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Deploy; `values` carry the picked version per resource, the project and the environment. |
| `retry` | `(event)` | Try again in the load error. |
| `handoff` | `(event, targets)` | Deploy of a multi-target deploy (two or more `targets`), right after `submit`; the drawer closes. |
| `load-versions` | `(event, resourceKey)` | Load more in a version menu; append older versions to that resource's `versions`. |
| `load-domains` | `(event, projectId, group)` | Load more in a domain list; append to that group's `domains` and update its `summary`. |

| Slot | Props | What it does |
| --- | --- | --- |
| `environment-alerts` | `{ environment: string; project: DeployDrawerProject }` | Alerts under the environment choices, for what the chosen environment changes. |

The search stays on screen after the last Load more. The search in a version menu or a domain list narrows the records already loaded; Load more emits, and the page appends the next ones.

The `environment-alerts` slot renders under the environment choices with `{ environment, project }`, for alerts about what the chosen environment changes. A dependency with `sharedWith` carries a Shared `Tag` in a `Tooltip` naming the other services, and one info `Alert` above the list says it deploys at one version; Projects impacted shows only when there are projects, with an environment heading and a count per group once they span more than one environment.

To go live, render the block from a page that owns the request and the deploy:

```vue
<script setup lang="ts">
  import { serviceId, useDeploy, useDeployTargets } from '@/api'
  import CreateDeployDrawer, { type DeployDrawerValues } from './create-deploy-drawer.vue'

  const { data, pending, error, refresh } = useDeployTargets(serviceId)
  const { deploy } = useDeploy()
  const loadError = "The deploy targets could not be loaded. Check your connection and try again."
</script>

<template>
  <CreateDeployDrawer
    :resources="data?.resources ?? []"
    :project-groups="data?.projectGroups ?? []"
    :new-project="data?.newProject"
    :environments="data?.environments ?? []"
    :impacted="data?.impacted ?? []"
    :default-values="data?.defaults ?? {}"
    :loading="pending"
    :error="error ? loadError : ''"
    @retry="refresh"
    @submit="(_event, values: DeployDrawerValues) => deploy(values)"
  />
</template>
```

Then delete `sample.ts` and every import of it. The page reports the run through the toast (`state/state-async-submit`).

### Deployments that use this resource

A resource that is not deployed through projects and environments (a function, an application or a firewall referenced by deployments) deploys to the deployments that use it. Pass those deployments as `environments`, pass `projectGroups` and `impacted` as `[]`, and set `target-label="Deployment"` with a `target-hint` that says where the version goes live: the Project and Projects impacted sections disappear and the choice cards list the deployments. `submit` carries `projectMode: 'existing'`, an empty `projectId` and the picked deployment in `environment`. ResourceDeployments shows it.

### Multi-target handoff

A deploy whose environment goes live through several Deployment Settings, each settling on its own, hands its run to `create/create-deploy-progress-dialog`. Pass the chosen environment's settings as `targets` (`DeployDrawerTarget`: `id`, `name`, `environments`); with two or more, Deploy emits `submit` and then `handoff` with those targets, and closes. The page opens the progress dialog on them: `:items="targets"` (each starts Queued), `:statuses` and `:messages` keyed by target id as the deploy reports, `v-model:open` set on `handoff`. The run reports through the progress dialog's one entry in the package run store (`@aziontech/ui/use-async-run`), so the page starts no run of its own for a handed-off deploy; a single-target deploy keeps the drawer's run toast. `azion-ui add` copies one block, so add both and wire them in the page; the drawer's ProgressHandoff variant shows the drawer side and the progress dialog's Handoff variant the dialog side. Filling the dialog's `actions` slot replaces its own Show progress button, so put one back beside the drawer once a deploy is handed off: closing the dialog never stops the run, and Show progress reopens it.

```vue
<template>
  <CreateDeployProgressDialog
    v-model:open="progressOpen"
    :items="handed"
    :statuses="statuses"
    :messages="messages"
    @retry="(_event, failed) => retry(failed)"
  >
    <template #actions>
      <CreateDeployDrawer
        :targets="targetsOf(environment)"
        @submit="(_event, values) => targetsOf(values.environment).length < 2 && deploy(values)"
        @handoff="(_event, targets) => { handed = targets; progressOpen = true; deployEach(targets) }"
      />
      <Button
        v-if="handed.length"
        label="Show progress"
        variant="outline"
        size="medium"
        icon="az az-list"
        @click="progressOpen = true"
      />
    </template>
  </CreateDeployProgressDialog>
</template>
```

When the page already has its own Deploy button (a version page header, a save bar's Deploy), set `:trigger="false"` and open the drawer with `v-model:open`.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/deploy-drawer-copy.ts`; pass `labels` with any key (`{ projectsImpacted: 'Projetos afetados' }`) to replace it.
- **Trigger, title, commit:** "Deploy" on all three; "Build and deployment" as the title only while a build runs first.
- **Section hints:** one sentence on what the section decides, e.g. "The project whose domains serve the service."
- **Version control:** "Change version", named "Change version of <resource>" for assistive technology; search placeholder and `aria-label` "Search versions"; footer "Load 10 more".
- **Project modes:** "Use existing" and "Create new".
- **Environment descriptions:** one sentence on how it serves, e.g. "Live traffic. One version serves the domain, and deploying replaces it."
- **Footer summary:** "1 change goes live in Production." or "3 changes go live in Production."
- **Load failure:** "The deploy targets for project-01 could not be loaded. Check your connection and try again." with "Try again".
- **No environment:** "No environment on this project", one sentence on why there is no target, and "Add environment"; footer "Add an environment to deploy."
- **Status:** one or two words in a `StatusIndicator`, e.g. "Ready", "No ready version", "Active".
- **Tags:** one or two words, e.g. "Last Used", "Selected", "New", "Shared".
- **In progress:** the progressive verb with `…`, e.g. "Building…".
- **Run toast:** "Deploying web-app…" with "<version> to <environments>. It keeps running if you leave."; the outcome "web-app is live in Production." or "web-app wasn't deployed." with what failed and that nothing changed; actions "Edit" and "Redeploy".
- **Locks and reach:** "<settings> is Strict, so <service> stays bound to <environment>."; "Also deploys"; "<settings> is shared, so it deploys at one version."
- Follow `skills/azion-ui-microcopy`: Deploy, never publish or activate; sentence case; no em dash.

## Variants

- `Service` — primary (the files of the block page)
- `Building` — Use when no version is pinned: pass `build` and the drawer waits until the new version is ready.
- `ServiceProjectFirst` — Use when the person selects the project before the environment.
- `Project` — Use to deploy a project: every resource it serves, and a warning when its settings also deploy elsewhere.
- `Environment` — Use when the environment changes what the deploy reaches: locked, also deploying, or replacing another service.
- `Dependencies` — Use when the service references other resources: each has its version, and one that is not ready blocks Deploy.
- `Loading` — Use while the deploy targets load: pass `loading`.
- `LoadError` — Use when the deploy targets fail to load: pass `error` and answer `retry`.
- `NoEnvironment` — Use when the project has no environment yet: Add environment stands in for the choice.
- `ResourceDeployments` — Use for a resource that deployments reference, such as a function: pass them as `environments` with `target-label`.
- `ProgressHandoff` — Use when an environment goes live through several Deployment Settings: pass `targets` and answer `handoff`.

Each variant is the same screen in another state: `get_block("create/create-deploy-drawer", { variant })`, or the file under `blocks/create/create-deploy-drawer/variants/`.
