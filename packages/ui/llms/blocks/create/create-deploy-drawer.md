# CreateDeployDrawer (`create/create-deploy-drawer`)

> The drawer a platform deploys from, opened by the outlined Deploy button on a service or a project. Every variant shares one Resources card: a row per resource with its Ready status, the picked version and a Change version menu, and a Dependencies disclosure with the modules and integrations the service references. On a service the default flow is environment first: the Project card uses an existing project or creates one, the environments come as radio blocks, and Projects impacted lists every project the environment’s shared Deployment Settings deploy to. A deploy started without a pinned version first builds one, so the drawer opens as Build and deployment with a Building row and the other sections faded. A service can also deploy project first, picking the project before the environment. On a project, the drawer carries every resource it serves and warns when its Deployment Settings also deploy elsewhere. The footer counts the version changes and where they go live; while the targets resolve the sections are Skeletons, a load failure is an Alert with Retry, and a project with no environment shows an EmptyState with Add environment, Deploy disabled in all three. Once the user changed a choice, closing asks Keep editing or Discard changes first. Built from `SettingsGroup`, `Drawer`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Accordion`, `Separator`, `Popover`, `DropdownMenu`, `ToggleGroup`, `RadioGroup` (`variant="card"`), `Input`, `Avatar`, `StatusIndicator`, `Tag`, `Spinner`, `Skeleton`, `EmptyState`, `Alert`, `ConfirmDialog`, `Tooltip` and `Button`. Project and Projects impacted hide when passed as empty lists, `targetLabel` renames the targets (Deployment for the deployments that use a resource), and `trigger` false leaves opening to the app through `v-model:open`.

- Surface: app
- Source: `blocks/create/create-deploy-drawer/create-deploy-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-deploy-drawer")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `johnSmithAvatar`, `ethanBrooksAvatar`, `jordanKimAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `rileyCarterAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Popover](../../components/popover.md), [RadioGroup](../../components/radio-group.md), [Separator](../../components/separator.md), [SettingsGroup](../../components/settings-group.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [StatusIndicator](../../components/status-indicator.md), [Tag](../../components/tag.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-leave-guard`, `use-locale`, `use-shortcuts`
- Skills: `azion-ui-create-surface`, `azion-ui-navigation`, `azion-ui-form`, `azion-ui-states`

## Asked as

deploy drawer; deploy panel; deploy service; choose versions to deploy; dependencies before deploy; release drawer; gaveta de deploy; implantar serviço; escolher versão

The drawer a platform deploys from, opened by Deploy on a service or a project. The user is about to put a version into traffic and needs to confirm exactly what goes out (each resource and dependency at a version), where it goes (a project and one of its environments) and what else it reaches (every project that shares the environment's Deployment Settings). One Deploy at the foot commits all of it.

## When to use

- A service or a project has a ready version and the user deploys it from its page or list.
- The deploy reaches more than the resource itself: dependencies at their own versions, or other projects through shared Deployment Settings.
- A service deploys to a project that may not exist yet; the Project section creates it in place.

## When not to use

- A release of several resources reviewed together: use `create/create-release-impact`. This drawer is the canonical surface for deploying one service or one project.

- Creating or editing an item inside a resource: use `create/create-drawer`.
- The first deploy at the end of a create flow: use `create/create-deploy-template` or `create/create-wizard` (CreateAndDeploy), which stream the create-flow card of `detail/detail-deployment-logs` in the page.
- Reading what a past deploy did: use `detail/detail-deployment-logs` or `detail/detail-version`.
- Binding one resource to another without deploying: use `create/create-resource-picker`.

## Building blocks

### A. Trigger and frame — `Drawer`, `DrawerTrigger`, `Button`, `DrawerContent` (required)

An outlined medium `Button` reading Deploy inside `DrawerTrigger`, on the service or project page. The `Drawer` is `size="large"`, portals over the page with an overlay and holds one `form` with an `aria-label` equal to the title.

### B. Panel header — `PanelHeader`, `DrawerTitle` (required)

`DrawerTitle` reads Deploy, or Build and deployment while a version is being built first. The drawer's own close button sits on the right, and the footer's Cancel closes it too. The drawer's choices register with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, `enabled` while open): once the user changed a version, the project or the environment, Cancel, Esc, the overlay or leaving the page asks Keep editing or Discard changes in a `ConfirmDialog` (`parts/deploy-leave-dialog.vue`) before the drawer closes. Every open starts clean from `defaultValues`; Deploy closes it without asking.

### C. Sections — `PanelBody`, `SettingsGroup`, `Skeleton`, `Alert`, `Spinner` (required)

`PanelBody` holds one `fieldset` of `SettingsGroup` bands, each with a title and a `hint`: Resources, Project, Environment, Projects impacted on a service; Resources and Environment on a project. The order is the order of the decision: what, where, then what else it reaches. While the deploy targets load, `Skeleton` blocks stand in for Resources and Environment; a failed load is a danger `Alert` with Retry; a build in progress is one row with its version `Tag` and a `Spinner` in place of Resources.

### D. Resources card — `Card`, `Separator`, `Item`, `StatusIndicator`, `DropdownMenu`, `Input`, `Avatar`, `Button` (required)

`Card :padded="false"` with one small inline `Item` per resource, split by `Separator`s. Each row shows a `StatusIndicator` reading Ready, or a warning No ready version when no version is ready, and the picked version. Change version, an outlined small `Button`, opens a `DropdownMenu`: the summary and a search `Input` in its top slot, one `DropdownMenu.Item` per version (the author `Avatar` on the left, the name with an Active `StatusIndicator`, the age on the right, the picked one `selected`), and a transparent Load more `Button` in its bottom slot. The menu gives the rows their roles, arrow-key movement, hover and focus, so the block never re-types them. Disable Change version when there is nothing to change to. On a phone the row title wraps (type, name and status), the domain links truncate before their +N count, and Change version and the project Change menu move under the row instead of drawing over it.

### E. Dependencies — `Accordion`, `Item`, `StatusIndicator`, `Tag`, `DropdownMenu` (required)

A small `Accordion` below the resource rows, collapsed, listing the modules and integrations the service references, each with its Ready `StatusIndicator`, its own version and Change version menu. Dependencies go out with the deploy, so they are shown even when the user does not change them.

### F. Project — `ToggleGroup`, `Item`, `Tag`, `Link`, `Tooltip`, `Popover`, `DropdownMenu` (required on a service)

A full-width `ToggleGroup` in the card header switches between Use existing and Create new. The project is an outlined `Item`: its name, a New `Tag` when it will be created, and its domains grouped by environment, the first one a small `Link` (`target="_blank"`, with its external glyph) under a `Tooltip` that says it opens in a new tab, the rest behind a `+N` `Tag` whose `Popover.Trigger` is named "N more domains" and opens a searchable `Popover` listing each domain as a `Link`. Never hand-roll the anchors. Change opens a `DropdownMenu` of the projects grouped by how they relate to the service.

### G. Environment — `RadioGroup`, `Tag` (required)

Choice cards, a `RadioGroup` with `variant="card"` and one item per environment of the project, each with one sentence on how it serves traffic and a small `Tag` such as Last used. The group carries an `aria-label`.

### H. Projects impacted and commit — `Item`, `Tag`, `Link`, `Tooltip`, `Popover`, `PanelFooter`, `Button` (required on a service)

Every project the chosen environment's shared Deployment Settings deploy to, grouped by environment, the current one tagged Selected, with its domains shown like the Project card. `PanelFooter` holds an outlined medium Cancel `Button`, then the primary medium `Button` reading Deploy at the end, of `type="submit"`, like every create and edit drawer (OD-1129-9). On its left, once a version differs from the live one, one muted line counts the changes and names the environment they go live in.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the deploy targets through props and emits every action; it fetches and deploys nothing. The record types (`DeployDrawerResource`, `DeployDrawerProjectGroup`, `DeployDrawerEnvironment`, `DeployDrawerImpact`, `DeployDrawerBuild`, `DeployDrawerValues`) and `DeployDrawerProps` are exported from `create-deploy-drawer.vue`, and `sample.ts` holds the sample records the drawer renders when they are left out (never while `loading` or `error` is set). An empty list is real data: `projectGroups` or `impacted` passed as `[]` hides its section.

| Prop                      | Type                          | What it does                                                                                 |
| ------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------- |
| `resources`               | `DeployDrawerResource[]`      | The resources with their Ready versions and the dependencies they reference.                 |
| `projectGroups`           | `DeployDrawerProjectGroup[]`  | The projects Use existing offers, in groups. Empty, the Project section is hidden.           |
| `newProject`              | `DeployDrawerProject`         | The project Create new makes. Without a name, Project offers Use existing only.              |
| `environments`            | `DeployDrawerEnvironment[]`   | The targets to go live in (environments, or deployments), the first selected by default.     |
| `impacted`                | `DeployDrawerImpact[]`        | The projects the shared Deployment Settings reach. Empty, the section is hidden.             |
| `targetLabel`             | `string`                      | What a target is called: the section heading and the radio group's name. `Environment`.      |
| `targetHint`              | `string`                      | The hint under the target section.                                                           |
| `trigger`                 | `boolean`                     | Renders the Deploy trigger (default). `false`: the app opens the drawer with `v-model:open`. |
| `defaultValues`           | `Partial<DeployDrawerValues>` | The versions, project and environment every open resets to.                                  |
| `build`                   | `DeployDrawerBuild`           | A build in progress: a Building row replaces Resources, the rest is inert, Deploy off.       |
| `loading`                 | `boolean`                     | The deploy targets are loading; `Skeleton` blocks, Deploy disabled.                          |
| `error`                   | `string`                      | Why they failed to load, in a danger `Alert` with Retry; Deploy disabled.                    |
| `v-model:open`            | `boolean`                     | Whether the drawer shows; the trigger opens it and Deploy closes it.                         |
| `dependenciesOpen`        | `boolean`                     | Opens every Dependencies disclosure when the drawer opens.                                   |
| `dependenciesLoadingKeys` | `string[]`                    | Resources whose dependencies are reloading: `Skeleton` rows, a status line, Deploy waits.    |
| `impactedLoading`         | `boolean`                     | Projects impacted are reloading: `Skeleton` rows, `aria-busy`, a status line, Deploy waits.  |
| `blocker`                 | `string`                      | Why Deploy cannot run, said in the footer and tied to Deploy by `aria-describedby`.          |
| `v-model:versions`        | `Record<string, string>`      | The picked version per resource key; every open resets it to `defaultValues`.                |
| `v-model:environment`     | `string`                      | The chosen environment; every open resets it to `defaultValues`.                             |
| `targets`                 | `DeployDrawerTarget[]`        | The Deployment Settings the chosen environment goes live through; two or more hand off.      |

| Event     | Payload            | When                                                                                              |
| --------- | ------------------ | ------------------------------------------------------------------------------------------------- |
| `submit`  | `(event, values)`  | Deploy; `values` carry the picked version per resource, the project and the environment.          |
| `retry`   | `(event)`          | Retry in the load error.                                                                          |
| `handoff` | `(event, targets)` | Deploy of a multi-target deploy (two or more `targets`), right after `submit`; the drawer closes. |

The `environment-alerts` slot renders under the environment choices with `{ environment, project }`, for alerts about what the chosen environment changes. A dependency with `sharedWith` carries a Shared `Tag` in a `Tooltip` naming the other services, and one info `Alert` above the list says it deploys at one version; Projects impacted shows only when there are projects, with an environment heading and a count per group once they span more than one environment.

To go live, render the block from a page that owns the request and the deploy:

```vue
<script setup lang="ts">
  import CreateDeployDrawer, { type DeployDrawerValues } from './create-deploy-drawer.vue'

  const { data, pending, error, refresh } = useDeployTargets(serviceId)
  const { deploy } = useDeploy()
  const loadError = "The deploy targets couldn't be loaded. Check your connection and try again."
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

Then delete `sample.ts` and its import. The page reports the run through the toast (`state/state-async-submit`).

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

## Do

- Show every resource and dependency with the version that will go out, even when the user changes nothing.
- Preselect the last used project and environment, and say so with a tag.
- List every project a shared Deployment Setting reaches before the user deploys, not after.
- When no version is pinned, open as Build and deployment with a Building row, keep the other sections faded and `inert`, and disable Deploy until the build lands.
- On a project, warn with an `Alert` above the environments when its Deployment Settings also deploy elsewhere.
- Keep an environment that Strict Deployment Settings lock visible but disabled, with a Strict tag and one sentence naming the settings and the service they keep bound.
- Tag an environment Also deploys (warning) when the chosen environment's shared settings reach it, and say once, in a warning `Alert`, how many environments go live at once.
- Say in an info `Alert` when the deploy replaces another service on the chosen project, naming both.
- When a choice changes what the deploy reaches, reload that section in place: `Skeleton` rows, `aria-busy` on the region and one announcement through the page announcer; never clear the whole drawer.
- Tag a dependency other services reference as Shared, name them in a `Tooltip`, and say once that a shared dependency deploys at one version.
- Resolve the drawer in place: while the resources and environments load, keep the section titles and render `Skeleton` blocks shaped like the Resources card and the environment cards, with `aria-busy` and one status line, and Deploy disabled.
- When the targets fail to load, replace the sections with one danger `Alert` saying what failed and an outlined Retry; Deploy stays disabled.
- When the project has no environment, show the Environment section as a bordered small `EmptyState` with Add environment, and say in the footer why Deploy is disabled. A Resources card with nothing bound says so in one line instead of disappearing.
- When a dependency has no ready version, disable Deploy and say why in the footer, next to the button it disables.
- After Deploy, follow `state/state-async-submit`: the drawer is the review, so it closes and the run starts in the package run store (`useAsyncRun().startRun` from `@aziontech/ui/use-async-run`); its one toast turns from Deploying… into the outcome, with exactly Edit (reopens the drawer with the same choices) and Redeploy, and keeps reporting after the page that opened the drawer unmounts. The user stays where they are. `composables/use-deploy-run.ts` wires it: pass the app's deploy request as `request`, which resolves with how the run ended; the variants pass a sample timer in its place.
- Raise toasts through the run store only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't deploy one service from a dialog, or ask for confirmation after Deploy; the drawer is the review. This is the one confirmation rule across the deploy surfaces: the surface that shows what goes live is the review, and nothing confirms it again. A release of several resources is reviewed on a page (`create/create-release-impact`, whose single `ConfirmDialog` states the reach); a dropped folder is reviewed in the Drop confirm of `create/create-deploy-progress-dialog`.
- Don't hide dependencies or impacted projects behind a second step.
- Don't let Change version list hundreds of versions at once; search plus Load more.
- Don't add a second commit such as Save as draft; one Deploy.
- Don't print the shared-settings warning on each impacted row; it belongs once, above them.
- Don't hide a locked environment, or let it be picked and fail at deploy time.
- Don't offer View deployments in the outcome toast; it carries Edit and Redeploy.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/deploy-drawer-copy.ts`; pass `labels` with any key (`{ projectsImpacted: 'Projetos afetados' }`) to replace it.
- **Trigger, title, commit:** "Deploy" on all three; "Build and deployment" as the title only while a build runs first.
- **Section hints:** one sentence on what the section decides, e.g. "The project whose domains serve the service."
- **Version control:** "Change version", named "Change version of <resource>" for assistive technology; search placeholder and `aria-label` "Search versions"; footer "Load 10 more".
- **Project modes:** "Use existing" and "Create new".
- **Environment descriptions:** one sentence on how it serves, e.g. "Live traffic. One version serves the domain, and deploying replaces it."
- **Footer summary:** "1 change goes live in Production." or "3 changes go live in Production."
- **Load failure:** "The deploy targets for project-01 couldn't be loaded. Check your connection and try again." with "Retry".
- **No environment:** "No environment on this project", one sentence on why there is no target, and "Add environment"; footer "Add an environment to deploy."
- **Status:** one or two words in a `StatusIndicator`, e.g. "Ready", "No ready version", "Active".
- **Tags:** one or two words, e.g. "Last used", "Selected", "New", "Shared".
- **In progress:** the progressive verb with `…`, e.g. "Building…".
- **Run toast:** "Deploying web-app…" with "<version> to <environments>. It keeps running if you leave."; the outcome "web-app is live in Production." or "web-app wasn't deployed." with what failed and that nothing changed; actions "Edit" and "Redeploy".
- **Locks and reach:** "<settings> is Strict, so <service> stays bound to <environment>."; "Also deploys"; "<settings> is shared, so it deploys at one version."
- Follow `skills/azion-ui-microcopy`: Deploy, never publish or activate; sentence case; no em dash.

## Accessibility

- The drawer traps focus while open and returns it to the Deploy trigger on close.
- Opening the drawer moves focus to its first control.
- **⌘ Enter deploys (`Ctrl Enter` off Apple)** through the form's submit, the same path as Deploy. It stays inert while Deploy is disabled (loading, load error, a build running, no environment); Deploy carries `aria-keyshortcuts` and an `aria-hidden` `Kbd`, and the `?` dialog lists it under Drawer.
- The `form` and the `ToggleGroup` carry `aria-label`s; the environment group is named by its `aria-label`.
- The version menu is a `role="menu"` moved with the arrow keys, each version a `menuitem` named by its version, author and age; the current one carries `aria-current`; search inputs have an `aria-label` that matches the placeholder.
- Each impacted environment group has an `aria-label` with its count, e.g. "Projects impacted in Production (3)".
- Faded sections during a build are `inert`, so keyboard users cannot reach controls that do nothing yet.
- A section that reloads carries `aria-busy="true"` with its `Skeleton` rows `aria-hidden`, and the page announcer (`useAnnouncer`) reads Loading the projects this deployment reaches, or Loading dependencies.
- A locked environment's radio is `disabled`; its reason is the card's description, so it is read with the choice.
- The Shared tag sits in a focusable wrapper so its `Tooltip` opens from the keyboard, and its name already says who else references it.
- A disabled Deploy is described by the footer line that explains why (`aria-describedby`).
- Run progress and outcome reach screen readers through the toast region, so the user hears them from any page.
- Glyphs in rows are decorative and carry `aria-hidden="true"`; the `StatusIndicator` and the tags give the state in words.

## States

- Service: a service deploying environment first (the records passed in, or the sample); Resources, Project with the last used project, Environment and Projects impacted, and the footer counting the one version change that goes live in Production.
- Building: no pinned version (`build` is set); titled Build and deployment with a Building row in place of Resources, the other sections faded and inert, Deploy disabled.
- ServiceProjectFirst: the project-first flow, its own SFC on the sample resources; Resources, the Project card with the last used project and a Change popover, then every environment.
- Project: deploying a project; its service and storage in Resources, Production and Preview, and a warning about other projects that share its storefront settings.
- Environment: a locked Strict environment, an Also deploys tag, the replace and multi-environment `Alert`s, Projects impacted grouped per environment and reloaded on switch; the run ends in a success toast with Edit and Redeploy.
- Loading: the resources and environments resolving (`loading` on the Service drawer; this variant shows the project drawer); `Skeleton` blocks under the Resources and Environment titles, an `aria-busy` region with a status line, Deploy disabled.
- LoadError: the deploy targets failed to load (`error` on the Service drawer, with `retry`; this variant shows the project drawer); a danger `Alert` with Retry, which reloads them as Skeletons, and Deploy disabled.
- NoEnvironment: nothing bound and no environment; a one-line empty Resources card, an `EmptyState` with Add environment, and Deploy disabled with the reason in the footer.
- ResourceDeployments: in preview, a resource deployed to the deployments that use it; `target-label="Deployment"`, two deployments as the choices, no Project and no Projects impacted.
- ProgressHandoff: in preview, Production goes live through three Deployment Settings, so Deploy emits `submit` and `handoff` and closes; the progress dialog's Handoff variant shows what the page opens next. Preview has one, so it reports through the run toast.
- Dependencies: the open Dependencies disclosure with a Shared dependency, a not-versioned integration and a dependency with no ready version that blocks Deploy; changing the service version reloads the list. The first run fails and its toast offers Edit and Redeploy; Redeploy succeeds.

## Related

- `create/create-drawer`: the drawer that creates items rather than deploying.
- `create/create-deploy-progress-dialog`: where a multi-target deploy goes after `handoff`.
- `detail/detail-deployment-logs`: the run a deploy streams once it starts.
- `state/state-async-submit`: the toast and outcome rule every deploy started here follows.
- `detail/detail-deployment-logs`: the logs of a deploy after it ran.
- `detail/detail-version`: what a version contains before it is deployed.
- `create/create-resource-picker`: the Existing or New pattern the Project section follows.
- `SettingsGroup`: the band each section uses; see `skills/azion-ui-create-surface` for the drawer commit model.

## Variants

- `Service` — primary (the files below)
- `Building` — Deploy without a pinned version: the drawer opens as Build and deployment, a Building row with the new version and its elapsed seconds stands in for the Resources card, and the Project, Environment and Projects impacted sections stay faded and inert, with Deploy disabled, until the build lands.
- `ServiceProjectFirst` — The project-first flow: the same Resources card, a Project card with the last used project, its domain and a Change popover of the projects serving the service, then every environment as a radio block.
- `Project` — Deploy on a project: the Resources card with the service it serves and its dependencies, then its storage, which is not versioned; Production and Preview below, with a warning that shared-storefront also publishes to project-05 and project-09.
- `Environment` — The environment decision at its edges: Staging is locked by Strict Deployment Settings (a disabled choice card with a Strict tag and the reason), Preview is tagged Also deploys because Production's shared settings reach it, an info Alert says the deploy replaces legacy-web on the chosen project and a warning Alert says it goes live in two environments at once. Projects impacted are grouped per environment with a heading and a count, and switching environment reloads them with Skeleton rows, aria-busy and a status line. Deploy closes the drawer and reports through one toast that turns from Deploying… into the outcome with Edit and Redeploy.
- `Dependencies` — The Dependencies disclosure open: each module and integration with its own version and Change version menu, auth-gateway tagged Shared with a Tooltip naming the services that also reference it and one info Alert saying a shared dependency deploys at one version, payments-api not versioned (a note instead of the menu), and geo-redirect with no ready version, which disables Deploy with the reason in the footer. Changing the service version reloads the dependencies with Skeleton rows, aria-busy and a status line; a second resource that references nothing says so. The first run fails and its toast carries Edit and Redeploy; Redeploy succeeds.
- `Loading` — The drawer resolving what it deploys: Skeleton blocks stand in for the Resources card and the two environment choice cards under their real section titles, the region is aria-busy with one status line, and Deploy stays disabled until they land.
- `LoadError` — The deploy targets could not be loaded: a danger Alert says so in place of the sections, with an outlined Retry that reloads them as Skeletons; Deploy stays disabled.
- `NoEnvironment` — A project with nothing bound and no environment: the Resources card says nothing is bound yet, the Environment section is a bordered EmptyState with Add environment, and Deploy is disabled with the reason beside it in the footer.
- `ResourceDeployments` — Deploying a resource to the deployments that use it: `target-label="Deployment"` with two deployments as the choice cards, and no Project section and no Projects impacted, because both are passed as empty lists.
- `ProgressHandoff` — The drawer side of a multi-target deploy: Production goes live through three Deployment Settings, passed as `targets`, so Deploy emits `submit` and then `handoff` with them and closes; the page opens `create/create-deploy-progress-dialog` on those targets (its Handoff variant shows that side). Preview has one Deployment Setting, so its Deploy reports through the drawer's run toast instead.

Each variant is the same screen in another state: `get_block("create/create-deploy-drawer", { variant })`, or the file under `blocks/create/create-deploy-drawer/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add create/create-deploy-drawer`.

- `blocks/create/create-deploy-drawer/create-deploy-drawer.vue` (`Service`)
- `blocks/create/create-deploy-drawer/sample.ts`
- `blocks/create/create-deploy-drawer/lib/deploy-drawer-copy.ts`
- `blocks/create/create-deploy-drawer/composables/use-project-card-copy.ts`
- `blocks/create/create-deploy-drawer/parts/build-item.vue`
- `blocks/create/create-deploy-drawer/parts/deploy-leave-dialog.vue`
- `blocks/create/create-deploy-drawer/parts/deploy-loading.vue`
- `blocks/create/create-deploy-drawer/parts/deploy-resources-card.vue`
- `blocks/create/create-deploy-drawer/parts/domain-group-item.vue`
- `blocks/create/create-deploy-drawer/parts/environment-choices.vue`
- `blocks/create/create-deploy-drawer/parts/impacted-projects.vue`
- `blocks/create/create-deploy-drawer/parts/project-card.vue`
- `blocks/create/create-deploy-drawer/parts/version-picker.vue`
- `blocks/create/create-deploy-drawer/types.ts`
- `blocks/create/create-deploy-drawer/parts/deploy-drawer-frame.vue`
- `blocks/create/create-deploy-drawer/parts/project-media.vue`
