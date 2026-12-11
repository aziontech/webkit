# CreateDeployDrawer (`create/create-deploy-drawer`)

> The drawer a platform deploys from, opened by the outlined Deploy button on a service or a project. Every variant shares one Resources card: a row per resource with its Ready status, the picked version and a Change version menu, and a Dependencies disclosure with the modules and integrations the service references. On a service the default flow is environment first: the Project card uses an existing project or creates one, the environments come as radio blocks, and Projects impacted lists every project the environment’s shared Deployment Settings deploy to. A deploy started without a pinned version first builds one, so the drawer opens as Build and deployment with a Building row and the other sections faded. A service can also deploy project first, picking the project before the environment. On a project, the drawer carries every resource it serves and warns when its Deployment Settings also deploy elsewhere. The footer counts the version changes and where they go live; while the targets resolve the sections are Skeletons, a load failure is an Alert with Retry, and a project with no environment shows an EmptyState with Add environment, Deploy disabled in all three. Built from `SettingsGroup`, `Drawer`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Card`, `Item`, `Accordion`, `Separator`, `Popover`, `DropdownMenu`, `ToggleGroup`, `RadioGroup` (`variant="card"`), `Input`, `Avatar`, `StatusIndicator`, `Tag`, `Spinner`, `Skeleton`, `EmptyState`, `Alert`, `Tooltip` and `Button`. Project and Projects impacted render only when their data is passed, `targetLabel` renames the targets (Deployment for the deployments that use a resource), and `trigger` false leaves opening to the app through `v-model:open`.

- Surface: app
- Source: `blocks/create/create-deploy-drawer/create-deploy-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-deploy-drawer")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `johnSmithAvatar`, `ethanBrooksAvatar`, `jordanKimAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `rileyCarterAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Popover](../../components/popover.md), [RadioGroup](../../components/radio-group.md), [Separator](../../components/separator.md), [SettingsGroup](../../components/settings-group.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [StatusIndicator](../../components/status-indicator.md), [Tag](../../components/tag.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-async-run`, `use-leave-guard`, `use-locale`, `use-shortcuts`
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

The block takes the deploy targets through props and emits every action; it fetches and deploys nothing. The record types (`DeployDrawerResource`, `DeployDrawerProjectGroup`, `DeployDrawerEnvironment`, `DeployDrawerImpact`, `DeployDrawerBuild`, `DeployDrawerValues`) and `DeployDrawerProps` are exported from `create-deploy-drawer.vue`, and `sample.ts` holds the sample records the variants pass in (`sampleDeployTargets` binds them all). The drawer itself never falls back to the sample: a left-out list is empty, so a console that forgets a prop shows an empty section, never sample projects.

| Prop                      | Type                          | What it does                                                                                   |
| ------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `resources`               | `DeployDrawerResource[]`      | The resources with their Ready versions and the dependencies they reference.                   |
| `projectGroups`           | `DeployDrawerProjectGroup[]`  | The projects Use existing offers, in groups. Empty or left out, the Project section is hidden. |
| `newProject`              | `DeployDrawerProject`         | The project Create new makes. Left out, Project offers Use existing only.                      |
| `environments`            | `DeployDrawerEnvironment[]`   | The targets to go live in (environments, or deployments), the first selected by default.       |
| `impacted`                | `DeployDrawerImpact[]`        | The projects the shared Deployment Settings reach. Empty or left out, the section is hidden.   |
| `targetLabel`             | `string`                      | What a target is called: the section heading and the radio group's name. `Environment`.        |
| `targetHint`              | `string`                      | The hint under the target section.                                                             |
| `trigger`                 | `boolean`                     | Renders the Deploy trigger (default). `false`: the app opens the drawer with `v-model:open`.   |
| `defaultValues`           | `Partial<DeployDrawerValues>` | The versions, project and environment every open resets to.                                    |
| `build`                   | `DeployDrawerBuild`           | A build in progress: a Building row replaces Resources, the rest is inert, Deploy off.         |
| `loading`                 | `boolean`                     | The deploy targets are loading; `Skeleton` blocks, Deploy disabled.                            |
| `error`                   | `string`                      | Why they failed to load, in a danger `Alert` with Retry; Deploy disabled.                      |
| `v-model:open`            | `boolean`                     | Whether the drawer shows; the trigger opens it and Deploy closes it.                           |
| `dependenciesOpen`        | `boolean`                     | Opens every Dependencies disclosure when the drawer opens.                                     |
| `dependenciesLoadingKeys` | `string[]`                    | Resources whose dependencies are reloading: `Skeleton` rows, a status line, Deploy waits.      |
| `impactedLoading`         | `boolean`                     | Projects impacted are reloading: `Skeleton` rows, `aria-busy`, a status line, Deploy waits.    |
| `blocker`                 | `string`                      | Why Deploy cannot run, said in the footer and tied to Deploy by `aria-describedby`.            |
| `v-model:versions`        | `Record<string, string>`      | The picked version per resource key; every open resets it to `defaultValues`.                  |
| `v-model:environment`     | `string`                      | The chosen environment; every open resets it to `defaultValues`.                               |
| `targets`                 | `DeployDrawerTarget[]`        | The Deployment Settings the chosen environment goes live through; two or more hand off.        |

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

Then delete `sample.ts`. The page reports the run through the toast (`state/state-async-submit`).

### Deployments that use this resource

A resource that is not deployed through projects and environments (a function, an application or a firewall referenced by deployments) deploys to the deployments that use it. Pass those deployments as `environments`, leave out `projectGroups`, `newProject` and `impacted`, and set `target-label="Deployment"` with a `target-hint` that says where the version goes live: the Project and Projects impacted sections disappear and the choice cards list the deployments. `submit` carries `projectMode: 'existing'`, an empty `projectId` and the picked deployment in `environment`. ResourceDeployments shows it.

### Multi-target handoff

A deploy whose environment goes live through several Deployment Settings, each settling on its own, hands its run to `create/create-deploy-progress-dialog`. Pass the chosen environment's settings as `targets` (`DeployDrawerTarget`: `id`, `name`, `environments`); with two or more, Deploy emits `submit` and then `handoff` with those targets, and closes. The page opens the progress dialog on them: `:items="targets"` (each starts Queued), `:statuses` and `:messages` keyed by target id as the deploy reports, `v-model:open` set on `handoff`. The run reports through the progress dialog's one entry in the package run store (`@aziontech/ui/use-async-run`), so the page starts no run of its own for a handed-off deploy; a single-target deploy keeps the drawer's run toast. ProgressHandoff shows both.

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
- When a choice changes what the deploy reaches, reload that section in place: `Skeleton` rows, `aria-busy` on the region and one `role="status"` line; never clear the whole drawer.
- Tag a dependency other services reference as Shared, name them in a `Tooltip`, and say once that a shared dependency deploys at one version.
- Resolve the drawer in place: while the resources and environments load, keep the section titles and render `Skeleton` blocks shaped like the Resources card and the environment cards, with `aria-busy` and one status line, and Deploy disabled.
- When the targets fail to load, replace the sections with one danger `Alert` saying what failed and an outlined Retry; Deploy stays disabled.
- When the project has no environment, show the Environment section as a bordered small `EmptyState` with Add environment, and say in the footer why Deploy is disabled. A Resources card with nothing bound says so in one line instead of disappearing.
- When a dependency has no ready version, disable Deploy and say why in the footer, next to the button it disables.
- After Deploy, follow `state/state-async-submit`: the drawer is the review, so it closes and the run starts in the package run store (`useAsyncRun().startRun` from `@aziontech/ui/use-async-run`); its one toast turns from Deploying… into the outcome, with exactly Edit (reopens the drawer with the same choices) and Redeploy, and keeps reporting after the page that opened the drawer unmounts. The user stays where they are. The variants' `composables/use-deploy-run.ts` shows the wiring over a sample timer; replace the timer with the deploy request.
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
- A section that reloads carries `aria-busy="true"` with its `Skeleton` rows `aria-hidden`, and a `role="status"` line reads Loading the projects this deployment reaches, or Loading dependencies.
- A locked environment's radio is `disabled`; its reason is the card's description, so it is read with the choice.
- The Shared tag sits in a focusable wrapper so its `Tooltip` opens from the keyboard, and its name already says who else references it.
- A disabled Deploy is described by the footer line that explains why (`aria-describedby`).
- Run progress and outcome reach screen readers through the toast region, so the user hears them from any page.
- Glyphs in rows are decorative and carry `aria-hidden="true"`; the `StatusIndicator` and the tags give the state in words.

## States

- Service: a service deploying environment first (the records passed in; the primary preview passes none, so only its trigger and an empty drawer show, and the variants pass `sampleDeployTargets`); Resources, Project with the last used project, Environment and Projects impacted, and the footer counting the one version change that goes live in Production.
- Building: no pinned version (`build` is set); titled Build and deployment with a Building row in place of Resources, the other sections faded and inert, Deploy disabled.
- ServiceProjectFirst: the project-first flow, its own SFC on the sample resources; Resources, the Project card with the last used project and a Change popover, then every environment.
- Project: deploying a project; its service and storage in Resources, Production and Preview, and a warning about other projects that share its storefront settings.
- Environment: a locked Strict environment, an Also deploys tag, the replace and multi-environment `Alert`s, Projects impacted grouped per environment and reloaded on switch; the run ends in a success toast with Edit and Redeploy.
- Loading: the resources and environments resolving (`loading` on the Service drawer; this variant shows the project drawer); `Skeleton` blocks under the Resources and Environment titles, an `aria-busy` region with a status line, Deploy disabled.
- LoadError: the deploy targets failed to load (`error` on the Service drawer, with `retry`; this variant shows the project drawer); a danger `Alert` with Retry, which reloads them as Skeletons, and Deploy disabled.
- NoEnvironment: nothing bound and no environment; a one-line empty Resources card, an `EmptyState` with Add environment, and Deploy disabled with the reason in the footer.
- ResourceDeployments: a resource deployed to the deployments that use it; `target-label="Deployment"`, two deployments as the choices, no Project and no Projects impacted.
- ProgressHandoff: Production goes live through three Deployment Settings, so Deploy emits `handoff` and closes, and the progress dialog opens on those targets with their per-target status; the last fails on the first run and Retry failed sends it again. Preview has one, so it reports through the run toast.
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

- `Service` — primary (the code below)
- `Building` — Deploy without a pinned version: the drawer opens as Build and deployment, a Building row with the new version and its elapsed seconds stands in for the Resources card, and the Project, Environment and Projects impacted sections stay faded and inert, with Deploy disabled, until the build lands.
- `ServiceProjectFirst` — The project-first flow: the same Resources card, a Project card with the last used project, its domain and a Change popover of the projects serving the service, then every environment as a radio block.
- `Project` — Deploy on a project: the Resources card with the service it serves and its dependencies, then its storage, which is not versioned; Production and Preview below, with a warning that shared-storefront also publishes to project-05 and project-09.
- `Environment` — The environment decision at its edges: Staging is locked by Strict Deployment Settings (a disabled choice card with a Strict tag and the reason), Preview is tagged Also deploys because Production's shared settings reach it, an info Alert says the deploy replaces legacy-web on the chosen project and a warning Alert says it goes live in two environments at once. Projects impacted are grouped per environment with a heading and a count, and switching environment reloads them with Skeleton rows, aria-busy and a status line. Deploy closes the drawer and reports through one toast that turns from Deploying… into the outcome with Edit and Redeploy.
- `Dependencies` — The Dependencies disclosure open: each module and integration with its own version and Change version menu, auth-gateway tagged Shared with a Tooltip naming the services that also reference it and one info Alert saying a shared dependency deploys at one version, payments-api not versioned (a note instead of the menu), and geo-redirect with no ready version, which disables Deploy with the reason in the footer. Changing the service version reloads the dependencies with Skeleton rows, aria-busy and a status line; a second resource that references nothing says so. The first run fails and its toast carries Edit and Redeploy; Redeploy succeeds.
- `Loading` — The drawer resolving what it deploys: Skeleton blocks stand in for the Resources card and the two environment choice cards under their real section titles, the region is aria-busy with one status line, and Deploy stays disabled until they land.
- `LoadError` — The deploy targets could not be loaded: a danger Alert says so in place of the sections, with an outlined Retry that reloads them as Skeletons; Deploy stays disabled.
- `NoEnvironment` — A project with nothing bound and no environment: the Resources card says nothing is bound yet, the Environment section is a bordered EmptyState with Add environment, and Deploy is disabled with the reason beside it in the footer.
- `ResourceDeployments` — Deploying a resource to the deployments that use it: `target-label="Deployment"` with two deployments as the choice cards, no Project section and no Projects impacted, because neither is passed.
- `ProgressHandoff` — A multi-target deploy handed to `create/create-deploy-progress-dialog`: Production goes live through three Deployment Settings, so Deploy emits `handoff` with them and closes, and the page opens the progress dialog on those targets with their per-target status; the last one fails on the first run and Retry failed sends it again. Preview has one Deployment Setting, so its Deploy reports through the drawer's run toast instead.

Each variant is the same screen in another state: `get_block("create/create-deploy-drawer", { variant })`, or the file under `blocks/create/create-deploy-drawer/variants/`.

## Code (`Service`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, ref, useId, watch } from 'vue'

  import BuildItem from './parts/build-item.vue'
  import DeployDrawerFrame from './parts/deploy-drawer-frame.vue'
  import DeployLeaveDialog from './parts/deploy-leave-dialog.vue'
  import DeployLoading from './parts/deploy-loading.vue'
  import DeployResourcesCard from './parts/deploy-resources-card.vue'
  import EnvironmentChoices from './parts/environment-choices.vue'
  import ImpactedProjects from './parts/impacted-projects.vue'
  import ProjectCard from './parts/project-card.vue'
  import type {
    DeployDrawerBuild,
    DeployDrawerDependency,
    DeployDrawerEnvironment,
    DeployDrawerImpact,
    DeployDrawerProject,
    DeployDrawerProjectGroup,
    DeployDrawerProjectMode,
    DeployDrawerResource,
    DeployDrawerTarget,
    DeployDrawerValues,
    DeployDrawerVersion
  } from './types'

  export type {
    DeployDrawerBuild,
    DeployDrawerDependency,
    DeployDrawerDomainGroup,
    DeployDrawerEnvironment,
    DeployDrawerExistingProject,
    DeployDrawerImpact,
    DeployDrawerImpactedProject,
    DeployDrawerProject,
    DeployDrawerProjectGroup,
    DeployDrawerProjectMode,
    DeployDrawerResource,
    DeployDrawerTarget,
    DeployDrawerValues,
    DeployDrawerVersion
  } from './types'

  export interface DeployDrawerProps {
    /** The resources and their dependencies. */
    resources?: DeployDrawerResource[]
    /** The projects to pick from, in groups. Empty or left out, the Project section is hidden. */
    projectGroups?: DeployDrawerProjectGroup[]
    /** The project Create new makes. Left out, Project offers no Create new. */
    newProject?: DeployDrawerProject
    /** The targets to go live in: environments, or the deployments that use this resource. */
    environments?: DeployDrawerEnvironment[]
    /** The projects reached through shared Deployment Settings. Empty or left out, the Projects impacted section is hidden. */
    impacted?: DeployDrawerImpact[]
    /** What a target is called: the label of its section and its radio group, e.g. `Deployment`. */
    targetLabel?: string
    /** The hint under the target section. */
    targetHint?: string
    /** Renders the Deploy trigger button; false leaves opening to the app through `v-model:open`. */
    trigger?: boolean
    /** The values the form opens with; every open resets to them. */
    defaultValues?: Partial<DeployDrawerValues>
    /** A build in progress: it replaces the resources and the rest waits, inert. */
    build?: DeployDrawerBuild
    /** The deploy targets are loading; skeletons stand in for the sections. */
    loading?: boolean
    /** Why the deploy targets could not load; a danger alert with Retry replaces the sections. */
    error?: string
    /** Opens every Dependencies disclosure when the drawer opens. */
    dependenciesOpen?: boolean
    /** Keys of the resources whose dependencies are reloading; skeleton rows stand in and Deploy waits. */
    dependenciesLoadingKeys?: string[]
    /** The projects impacted are reloading; skeleton rows stand in and Deploy waits. */
    impactedLoading?: boolean
    /** Why Deploy cannot run, said in the footer; empty leaves Deploy to the other states. */
    blocker?: string
    /** The Deployment Settings the chosen environment goes live through; two or more make Deploy hand them off in `handoff`. */
    targets?: DeployDrawerTarget[]
  }

  const props = withDefaults(defineProps<DeployDrawerProps>(), {
    resources: () => [],
    projectGroups: () => [],
    newProject: undefined,
    environments: () => [],
    impacted: () => [],
    targetLabel: 'Environment',
    targetHint:
      'Where the deployment goes live, from the environments this project serves. Each one goes live with the Deployment Settings set on the project.',
    trigger: true,
    defaultValues: () => ({}),
    build: undefined,
    loading: false,
    error: '',
    dependenciesOpen: false,
    dependenciesLoadingKeys: () => [],
    impactedLoading: false,
    blocker: '',
    targets: () => []
  })

  const emit = defineEmits<{
    submit: [event: Event, values: DeployDrawerValues]
    retry: [event: MouseEvent]
    handoff: [event: Event, targets: DeployDrawerTarget[]]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  /** The picked version id per resource key; every open resets it to defaultValues. */
  const picks = defineModel<Record<string, string>>('versions', { default: () => ({}) })

  /** The environment it goes live in; every open resets it to defaultValues. */
  const environment = defineModel<string>('environment', { default: '' })

  defineSlots<{
    /** Alerts under the environment choices, for what the chosen environment changes. */
    'environment-alerts'(props: { environment: string; project: DeployDrawerProject }): unknown
  }>()

  const pending = computed(() => props.loading || props.error !== '')
  const resources = computed<DeployDrawerResource[]>(() => (pending.value ? [] : props.resources))
  const projectGroups = computed<DeployDrawerProjectGroup[]>(() =>
    pending.value ? [] : props.projectGroups.filter((group) => group.projects.length)
  )
  const newProject = computed<DeployDrawerProject>(() => props.newProject ?? { name: '' })
  const environmentChoices = computed<DeployDrawerEnvironment[]>(() =>
    pending.value ? [] : props.environments
  )
  const impacted = computed<DeployDrawerImpact[]>(() => (pending.value ? [] : props.impacted))
  const hasProjects = computed(() => projectGroups.value.length > 0)
  const initial = computed<DeployDrawerValues>(() => ({
    versions: {},
    projectMode: 'existing',
    projectId: '',
    environment: environmentChoices.value[0]?.name ?? '',
    ...props.defaultValues
  }))

  type Dependency = DeployDrawerDependency
  type ProjectView = DeployDrawerProject

  picks.value = { ...initial.value.versions }
  environment.value = initial.value.environment
  const projectMode = ref<DeployDrawerProjectMode>(initial.value.projectMode)
  const projectId = ref(initial.value.projectId)

  const project = computed<ProjectView>(() =>
    projectMode.value === 'new' && newProject.value.name
      ? newProject.value
      : (projectGroups.value
          .flatMap((group) => group.projects)
          .find((entry) => entry.id === projectId.value) ??
        projectGroups.value[0]?.projects[0] ?? { name: '' })
  )

  const versionOf = (row: Dependency): DeployDrawerVersion | undefined =>
    row.versions.find((entry) => entry.id === picks.value[row.key]) ?? row.versions[0]

  const liveVersionId = (row: Dependency) =>
    (row.versions.find((entry) => entry.active) ?? row.versions[0])?.id ?? ''

  const changeCount = computed(
    () =>
      resources.value
        .flatMap((row) => [row, ...row.dependencies])
        .filter((row) => row.versions.length && versionOf(row)?.id !== liveVersionId(row)).length
  )

  const changeSummary = computed(
    () =>
      `${changeCount.value} ${changeCount.value === 1 ? 'change goes' : 'changes go'} live in ${environment.value}.`
  )

  const blockerId = useId()

  const apply = (values: DeployDrawerValues) => {
    picks.value = { ...values.versions }
    projectMode.value = values.projectMode
    projectId.value = values.projectId
    environment.value = values.environment
  }

  const leaveGuard = useLeaveGuard<DeployDrawerValues>(
    () => ({
      versions: { ...picks.value },
      projectMode: projectMode.value,
      projectId: projectId.value,
      environment: environment.value
    }),
    { enabled: open, onDiscard: apply }
  )

  watch(open, (isOpen) => {
    if (!isOpen) return
    apply(initial.value)
    leaveGuard.commit()
  })

  const blocked = computed(
    () =>
      pending.value ||
      !!props.build ||
      !!props.blocker ||
      props.impactedLoading ||
      props.dependenciesLoadingKeys.length > 0
  )

  const title = computed(() => (props.build ? 'Build and deployment' : 'Deploy'))

  const submit = (event: Event) => {
    if (blocked.value) return
    emit('submit', event, {
      versions: Object.fromEntries(
        resources.value
          .flatMap((row) => [row, ...row.dependencies])
          .filter((row) => row.versions.length)
          .map((row) => [row.key, versionOf(row)?.id ?? ''])
      ),
      projectMode: hasProjects.value ? projectMode.value : 'existing',
      projectId: hasProjects.value ? (project.value.id ?? '') : '',
      environment: environment.value
    })
    if (props.targets.length > 1) emit('handoff', event, props.targets)
    open.value = false
  }
</script>

<template>
  <DeployDrawerFrame
    v-model:open="open"
    :title="title"
    :blocked="blocked"
    :reason-id="blocker ? blockerId : ''"
    :confirm-close="leaveGuard.confirmLeave"
    :trigger="trigger"
    @submit="submit"
  >
    <Transition
      mode="out-in"
      enter-active-class="animate-content-enter motion-reduce:animate-none"
    >
      <DeployLoading
        v-if="loading"
        :target-label="targetLabel"
        :target-hint="targetHint"
      />

      <SettingsGroup
        v-else-if="error"
        label="Deploy targets"
      >
        <div class="flex min-w-0 flex-col items-start gap-(--spacing-sm)">
          <Alert
            severity="danger"
            :label="error"
          />
          <Button
            label="Retry"
            variant="outline"
            size="small"
            icon="az az-refresh"
            @click="(event: MouseEvent) => emit('retry', event)"
          />
        </div>
      </SettingsGroup>

      <fieldset
        v-else
        class="m-0 flex min-w-0 flex-col border-0 p-0"
      >
        <legend class="sr-only">{{ title }}</legend>
        <SettingsGroup
          label="Resources"
          hint="The service version this deployment sends live, and the version of every module and integration it references."
        >
          <BuildItem
            v-if="build"
            :build="build"
          />
          <DeployResourcesCard
            v-else
            v-model:picks="picks"
            :resources="resources"
            :dependencies-open="dependenciesOpen"
            :dependencies-loading-keys="dependenciesLoadingKeys"
          />
        </SettingsGroup>

        <div
          :inert="!!build || undefined"
          :data-pending="build ? 'true' : undefined"
          class="mt-(--layout-section-gap) flex min-w-0 flex-col data-[pending]:opacity-50"
        >
          <SettingsGroup
            key="settings-group-2"
            v-if="hasProjects"
            label="Project"
            hint="The project whose domains serve the service. Create one to deploy it on a new domain."
          >
            <ProjectCard
              v-model:project-mode="projectMode"
              v-model:project-id="projectId"
              :project="project"
              :project-groups="projectGroups"
              :creatable="!!newProject.name"
            />
          </SettingsGroup>

          <SettingsGroup
            :label="targetLabel"
            :hint="targetHint"
          >
            <EnvironmentChoices
              v-model="environment"
              :label="targetLabel"
              :environments="environmentChoices"
              name="service-deploy-environment"
            />

            <slot
              name="environment-alerts"
              :environment="environment"
              :project="project"
            />
          </SettingsGroup>

          <SettingsGroup
            key="settings-group-3"
            v-if="impacted.length"
            label="Projects impacted"
            hint="This environment deploys with shared Deployment Settings, so the deployment reaches every project below, in every environment they are linked to, and the domains they serve."
          >
            <ImpactedProjects
              :impacted="impacted"
              :loading="impactedLoading"
            />
          </SettingsGroup>
        </div>

        <span
          class="sr-only"
          role="status"
        >
          {{ impactedLoading ? 'Loading the projects this deployment reaches' : '' }}
        </span>
      </fieldset>
    </Transition>
    <template #footer-start>
      <p
        v-if="blocker"
        :id="blockerId"
        class="flex min-w-0 items-start gap-(--spacing-xs) text-body-sm text-(--warning-foreground)"
      >
        <i
          class="az az-triangle-alert mt-0.5 shrink-0 text-body-xs"
          aria-hidden="true"
        />
        <span>{{ blocker }}</span>
      </p>
      <p
        v-else-if="changeCount && !build"
        class="flex min-w-0 items-center gap-(--spacing-2xs) text-body-xs text-(--text-muted)"
      >
        <i
          class="az az-circle-info shrink-0"
          aria-hidden="true"
        />
        <span class="truncate">{{ changeSummary }}</span>
      </p>
      <span v-else />
    </template>
  </DeployDrawerFrame>
  <DeployLeaveDialog :guard="leaveGuard" />
</template>
```

## `sample.ts`

```ts
import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
import ethanBrooksAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
import jordanKimAvatar from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
import samLeeAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
import rileyCarterAvatar from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
import chrisTaylorAvatar from '@aziontech/ui/assets/placeholder-avatar-8.jpg'

import type {
  DeployDrawerDependency,
  DeployDrawerDomainGroup,
  DeployDrawerEnvironment,
  DeployDrawerImpact,
  DeployDrawerProject,
  DeployDrawerProjectGroup,
  DeployDrawerResource,
  DeployDrawerTarget,
  DeployDrawerValues,
  DeployDrawerVersion
} from './create-deploy-drawer.vue'

export const sampleResources: DeployDrawerResource[] = [
  {
    key: 'service',
    label: 'Service',
    name: 'web-app',
    icon: 'az az-server',
    note: '',
    total: 6,
    versions: [
      {
        id: 'AEO25I38',
        name: 'AEO25I38',
        author: 'Sam Lee',
        authorAvatar: samLeeAvatar,
        createdAt: '2026-11-09T12:00:00Z',
        active: true
      },
      {
        id: 'AG1VVDJP',
        name: 'AG1VVDJP',
        author: 'Priya Patel',
        authorAvatar: priyaPatelAvatar,
        createdAt: '2026-11-07T12:00:00Z'
      },
      {
        id: 'AHFPL906',
        name: 'AHFPL906',
        author: 'Chris Taylor',
        authorAvatar: chrisTaylorAvatar,
        createdAt: '2026-11-07T12:00:00Z'
      },
      {
        id: 'AITJB4GN',
        name: 'AITJB4GN',
        author: 'Riley Carter',
        authorAvatar: rileyCarterAvatar,
        createdAt: '2026-11-06T12:00:00Z'
      },
      {
        id: 'AK7D0ZX4',
        name: 'AK7D0ZX4',
        author: 'Ethan Brooks',
        authorAvatar: ethanBrooksAvatar,
        createdAt: '2026-11-04T12:00:00Z'
      }
    ],
    owner: true,
    dependencies: [
      {
        key: 'service@AG1VVDJP:module-auth-gateway',
        label: 'Module',
        name: 'auth-gateway',
        icon: 'az az-code',
        note: '',
        total: 8,
        versions: [
          {
            id: 'APICRFV0',
            name: 'APICRFV0',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AQW6HBBH',
            name: 'AQW6HBBH',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-07T12:00:00Z'
          },
          {
            id: 'ASA076RY',
            name: 'ASA076RY',
            author: 'Chris Taylor',
            authorAvatar: chrisTaylorAvatar,
            createdAt: '2026-11-05T12:00:00Z'
          },
          {
            id: 'ATNTX28F',
            name: 'ATNTX28F',
            author: 'Riley Carter',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-05T12:00:00Z'
          },
          {
            id: 'AV1NMXOW',
            name: 'AV1NMXOW',
            author: 'Ethan Brooks',
            authorAvatar: ethanBrooksAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          }
        ]
      },
      {
        key: 'service@AG1VVDJP:module-geo-redirect',
        label: 'Module',
        name: 'geo-redirect',
        icon: 'az az-code',
        note: '',
        total: 11,
        versions: [
          {
            id: 'AK16MQ4R',
            name: 'AK16MQ4R',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'ALF0CLL8',
            name: 'ALF0CLL8',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AMSU2H1P',
            name: 'AMSU2H1P',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AO6NSCI6',
            name: 'AO6NSCI6',
            author: 'Chris Taylor',
            authorAvatar: chrisTaylorAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          },
          {
            id: 'APKHI7YN',
            name: 'APKHI7YN',
            author: 'Riley Carter',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          }
        ]
      },
      {
        key: 'service@AG1VVDJP:integration-payments-api',
        label: 'Integration',
        name: 'payments-api',
        icon: 'az az-link',
        note: '',
        total: 11,
        versions: [
          {
            id: 'ASEKWJQF',
            name: 'ASEKWJQF',
            author: 'Riley Carter',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-09T15:00:00Z'
          },
          {
            id: 'ATSEMF6W',
            name: 'ATSEMF6W',
            author: 'Ethan Brooks',
            authorAvatar: ethanBrooksAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AV68CAND',
            name: 'AV68CAND',
            author: 'Jordan Kim',
            authorAvatar: jordanKimAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AWK2263U',
            name: 'AWK2263U',
            author: 'Taylor Reed',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-07T12:00:00Z'
          },
          {
            id: 'AXXVS1KB',
            name: 'AXXVS1KB',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-05T12:00:00Z'
          }
        ]
      }
    ]
  }
]

export const sampleNewProject: DeployDrawerProject = {
  name: 'web-app',
  domain: 'web-app.example.com'
}

export const sampleProjectGroups: DeployDrawerProjectGroup[] = [
  {
    key: 'serving',
    label: 'Serving web-app',
    projects: [
      {
        id: '1020655',
        name: 'project-01',
        detail: '2 environments',
        domains: [
          {
            environment: 'Production',
            total: 8,
            summary: '8 domains',
            domains: [
              'project-1.example.com',
              'project-1-alias-1.example.com',
              'project-1-alias-2.example.com',
              'project-1-alias-3.example.com',
              'project-1-alias-4.example.com',
              'project-1-alias-5.example.com',
              'project-1-alias-6.example.com',
              'project-1-alias-7.example.com'
            ]
          }
        ]
      }
    ]
  },
  {
    key: 'flexible',
    label: 'Flexible',
    projects: [
      {
        id: '1031410004',
        name: 'campaign-landing',
        detail: 'Serves black-friday-2025',
        domains: [
          {
            environment: 'Production',
            total: 1,
            summary: '1 domains',
            domains: ['campaign.example.com']
          }
        ]
      },
      {
        id: '1031410005',
        name: 'docs-site',
        detail: 'Serves docs-web, Preview only',
        domains: [
          {
            environment: 'Preview',
            total: 1,
            summary: '1 domains',
            domains: ['*-preview.docs.example.com']
          }
        ]
      },
      {
        id: '1021001',
        name: 'project-03',
        detail: 'Serves analytics-pro',
        domains: [
          {
            environment: 'Production',
            total: 22,
            summary: '10 of 22 domains',
            domains: [
              'project-3.example.com',
              'project-3-alias-1.example.com',
              'project-3-alias-2.example.com',
              'project-3-alias-3.example.com',
              'project-3-alias-4.example.com',
              'project-3-alias-5.example.com',
              'project-3-alias-6.example.com',
              'project-3-alias-7.example.com',
              'project-3-alias-8.example.com',
              'project-3-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1021866',
        name: 'project-08',
        detail: 'Serves ecommerce-v2',
        domains: [
          {
            environment: 'Production',
            total: 57,
            summary: '10 of 57 domains',
            domains: [
              'project-8.example.com',
              'project-8-alias-1.example.com',
              'project-8-alias-2.example.com',
              'project-8-alias-3.example.com',
              'project-8-alias-4.example.com',
              'project-8-alias-5.example.com',
              'project-8-alias-6.example.com',
              'project-8-alias-7.example.com',
              'project-8-alias-8.example.com',
              'project-8-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1022731',
        name: 'project-13',
        detail: 'Serves mobile-app',
        domains: [
          {
            environment: 'Production',
            total: 92,
            summary: '10 of 92 domains',
            domains: [
              'project-13.example.com',
              'project-13-alias-1.example.com',
              'project-13-alias-2.example.com',
              'project-13-alias-3.example.com',
              'project-13-alias-4.example.com',
              'project-13-alias-5.example.com',
              'project-13-alias-6.example.com',
              'project-13-alias-7.example.com',
              'project-13-alias-8.example.com',
              'project-13-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1023596',
        name: 'project-18',
        detail: 'Serves react-dashboard',
        domains: [
          {
            environment: 'Production',
            total: 28,
            summary: '10 of 28 domains',
            domains: [
              'project-18.example.com',
              'project-18-alias-1.example.com',
              'project-18-alias-2.example.com',
              'project-18-alias-3.example.com',
              'project-18-alias-4.example.com',
              'project-18-alias-5.example.com',
              'project-18-alias-6.example.com',
              'project-18-alias-7.example.com',
              'project-18-alias-8.example.com',
              'project-18-alias-9.example.com'
            ]
          }
        ]
      }
    ]
  }
]

export const sampleEnvironments: DeployDrawerEnvironment[] = [
  {
    name: 'Production',
    description: 'Live traffic. One version serves the domain, and deploying replaces it.',
    tag: 'Last used'
  },
  {
    name: 'Preview',
    description:
      'Every other branch. Each version keeps its own URL, so a build can be read before it is live.',
    tag: ''
  }
]

export const sampleImpacted: DeployDrawerImpact[] = [
  {
    environment: 'Production',
    projects: [
      {
        id: '1020655',
        name: 'project-01',
        selected: true,
        domains: [
          {
            environment: 'Production',
            total: 8,
            summary: '8 domains',
            domains: [
              'project-1.example.com',
              'project-1-alias-1.example.com',
              'project-1-alias-2.example.com',
              'project-1-alias-3.example.com',
              'project-1-alias-4.example.com',
              'project-1-alias-5.example.com',
              'project-1-alias-6.example.com',
              'project-1-alias-7.example.com'
            ]
          }
        ]
      },
      {
        id: '1021347',
        name: 'project-05',
        domains: [
          {
            environment: 'Production',
            total: 36,
            summary: '10 of 36 domains',
            domains: [
              'project-5.example.com',
              'project-5-alias-1.example.com',
              'project-5-alias-2.example.com',
              'project-5-alias-3.example.com',
              'project-5-alias-4.example.com',
              'project-5-alias-5.example.com',
              'project-5-alias-6.example.com',
              'project-5-alias-7.example.com',
              'project-5-alias-8.example.com',
              'project-5-alias-9.example.com'
            ]
          }
        ]
      },
      {
        id: '1022039',
        name: 'project-09',
        domains: [
          {
            environment: 'Production',
            total: 64,
            summary: '10 of 64 domains',
            domains: [
              'project-9.example.com',
              'project-9-alias-1.example.com',
              'project-9-alias-2.example.com',
              'project-9-alias-3.example.com',
              'project-9-alias-4.example.com',
              'project-9-alias-5.example.com',
              'project-9-alias-6.example.com',
              'project-9-alias-7.example.com',
              'project-9-alias-8.example.com',
              'project-9-alias-9.example.com'
            ]
          }
        ]
      }
    ]
  }
]

export const sampleDefaultValues: Partial<DeployDrawerValues> = {
  versions: { service: 'AG1VVDJP' },
  projectId: '1020655'
}

export interface DeployDrawerEnvironmentEntry {
  name: string
  description: string
  lock?: string
}

export interface DeployDrawerReach {
  settings: string
  replaced: string
  groups: DeployDrawerImpact[]
}

const domainGroup = (slug: string, environment: string, total: number): DeployDrawerDomainGroup => {
  const shown = Math.min(total, 10)
  return {
    environment,
    total,
    summary:
      total > shown
        ? `${shown} of ${total} domains`
        : `${total} ${total === 1 ? 'domain' : 'domains'}`,
    domains: Array.from({ length: shown }, (_, index) =>
      index ? `${slug}-alias-${index}.example.com` : `${slug}.example.com`
    )
  }
}

export const sampleEnvironmentEntries: DeployDrawerEnvironmentEntry[] = [
  {
    name: 'Production',
    description: 'Live traffic. One version serves the domain, and deploying replaces it.'
  },
  {
    name: 'Staging',
    description: 'A copy of production for the last checks before a deploy.',
    lock: 'storefront-strict is Strict, so checkout-api stays bound to Staging.'
  },
  {
    name: 'Preview',
    description:
      'Every other branch. Each version keeps its own URL, so a build can be read before it is live.'
  }
]

export const sampleLastUsedEnvironment = 'Production'

export const sampleEnvironmentReach: Record<string, DeployDrawerReach> = {
  Production: {
    settings: 'shared-storefront',
    replaced: 'legacy-web',
    groups: [
      {
        environment: 'Production',
        projects: [
          {
            id: '1020655',
            name: 'project-01',
            selected: true,
            domains: [domainGroup('project-1', 'Production', 8)]
          },
          {
            id: '1021347',
            name: 'project-05',
            domains: [domainGroup('project-5', 'Production', 36)]
          },
          {
            id: '1022039',
            name: 'project-09',
            domains: [domainGroup('project-9', 'Production', 64)]
          }
        ]
      },
      {
        environment: 'Preview',
        projects: [
          {
            id: '1021347',
            name: 'project-05',
            domains: [domainGroup('preview-project-5', 'Preview', 1)]
          }
        ]
      }
    ]
  },
  Staging: { settings: 'storefront-strict', replaced: '', groups: [] },
  Preview: {
    settings: 'web-app-preview',
    replaced: '',
    groups: [
      {
        environment: 'Preview',
        projects: [
          {
            id: '1020655',
            name: 'project-01',
            selected: true,
            domains: [domainGroup('preview-project-1', 'Preview', 1)]
          }
        ]
      }
    ]
  }
}

const authorAvatars: Record<string, string> = {
  'John Smith': johnSmithAvatar,
  'Ethan Brooks': ethanBrooksAvatar,
  'Jordan Kim': jordanKimAvatar,
  'Priya Patel': priyaPatelAvatar,
  'Sam Lee': samLeeAvatar,
  'Riley Carter': rileyCarterAvatar,
  'Chris Taylor': chrisTaylorAvatar,
  'Taylor Reed': rileyCarterAvatar
}

const version = (
  id: string,
  author: string,
  createdAt: string,
  active = false
): DeployDrawerVersion => ({
  id,
  name: id,
  author,
  authorAvatar: authorAvatars[author] ?? '',
  createdAt,
  active
})

const authGateway = (prefix: string): DeployDrawerDependency => ({
  key: `${prefix}:module-auth-gateway`,
  label: 'Module',
  name: 'auth-gateway',
  icon: 'az az-code',
  note: '',
  sharedWith: ['checkout-api', 'account-api'],
  total: 8,
  versions: [
    version('APICRFV0', 'Sam Lee', '2026-11-08T12:00:00Z', true),
    version('AQW6HBBH', 'Priya Patel', '2026-11-07T12:00:00Z'),
    version('ASA076RY', 'Chris Taylor', '2026-11-05T12:00:00Z')
  ]
})

const paymentsApi = (prefix: string): DeployDrawerDependency => ({
  key: `${prefix}:integration-payments-api`,
  label: 'Integration',
  name: 'payments-api',
  icon: 'az az-link',
  note: 'Not versioned. Deploys with its current settings.',
  sharedWith: [],
  total: 0,
  versions: []
})

const geoRedirect = (prefix: string, ready: boolean): DeployDrawerDependency => ({
  key: `${prefix}:module-geo-redirect`,
  label: 'Module',
  name: 'geo-redirect',
  icon: 'az az-code',
  note: '',
  sharedWith: [],
  buildHref: '/modules/geo-redirect/versions',
  total: ready ? 11 : 0,
  versions: ready
    ? [
        version('AK16MQ4R', 'John Smith', '2026-11-08T12:00:00Z', true),
        version('ALF0CLL8', 'Sam Lee', '2026-11-06T12:00:00Z'),
        version('AMSU2H1P', 'Priya Patel', '2026-11-06T12:00:00Z')
      ]
    : []
})

const sampleDependenciesByVersion = (id: string): DeployDrawerDependency[] => {
  const prefix = `service@${id}`
  return [authGateway(prefix), geoRedirect(prefix, id !== 'AG1VVDJP'), paymentsApi(prefix)]
}

const dependencyResources: Omit<DeployDrawerResource, 'dependencies'>[] = [
  {
    key: 'service',
    label: 'Service',
    name: 'web-app',
    icon: 'az az-server',
    note: '',
    total: 6,
    versions: [
      version('AEO25I38', 'Sam Lee', '2026-11-09T12:00:00Z', true),
      version('AG1VVDJP', 'Priya Patel', '2026-11-07T12:00:00Z'),
      version('AHFPL906', 'Chris Taylor', '2026-11-07T12:00:00Z'),
      version('AITJB4GN', 'Riley Carter', '2026-11-06T12:00:00Z'),
      version('AK7D0ZX4', 'Ethan Brooks', '2026-11-04T12:00:00Z')
    ],
    owner: true
  },
  {
    key: 'config',
    label: 'Resource',
    name: 'web-app-config',
    icon: 'az az-box',
    note: '',
    total: 2,
    versions: [
      version('AB3K9QX2', 'Riley Carter', '2026-11-08T12:00:00Z', true),
      version('AC71ZT0M', 'Jordan Kim', '2026-11-02T12:00:00Z')
    ],
    owner: true
  }
]

export const sampleDependencyResources = (serviceVersion: string): DeployDrawerResource[] =>
  dependencyResources.map((row) => ({
    ...row,
    dependencies: row.key === 'service' ? sampleDependenciesByVersion(serviceVersion) : []
  }))

export const sampleProjectResources: DeployDrawerResource[] = [
  {
    key: 'service',
    label: 'Service',
    name: 'project-01-web',
    icon: 'az az-server',
    note: '',
    total: 12,
    versions: [
      {
        id: 'AWPT11GA',
        name: 'AWPT11GA',
        author: 'Taylor Reed',
        authorAvatar: rileyCarterAvatar,
        createdAt: '2026-11-09T15:00:00Z',
        active: true
      },
      {
        id: 'AY3MQWWR',
        name: 'AY3MQWWR',
        author: 'John Smith',
        authorAvatar: johnSmithAvatar,
        createdAt: '2026-11-08T12:00:00Z'
      },
      {
        id: 'AZHGGSD8',
        name: 'AZHGGSD8',
        author: 'Sam Lee',
        authorAvatar: samLeeAvatar,
        createdAt: '2026-11-06T12:00:00Z'
      },
      {
        id: 'A1VA6NTP',
        name: 'A1VA6NTP',
        author: 'Priya Patel',
        authorAvatar: priyaPatelAvatar,
        createdAt: '2026-11-06T12:00:00Z'
      },
      {
        id: 'A393WJA6',
        name: 'A393WJA6',
        author: 'Chris Taylor',
        authorAvatar: chrisTaylorAvatar,
        createdAt: '2026-11-04T12:00:00Z'
      }
    ],
    owner: true,
    dependencies: [
      {
        key: 'service@AWPT11GA:module-image-optimizer',
        label: 'Module',
        name: 'image-optimizer',
        icon: 'az az-code',
        note: '',
        total: 6,
        versions: [
          {
            id: 'ATNSEE8Y',
            name: 'ATNSEE8Y',
            author: 'Taylor Reed',
            authorAvatar: rileyCarterAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AV1M49PF',
            name: 'AV1M49PF',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-07T12:00:00Z'
          },
          {
            id: 'AWFFU55W',
            name: 'AWFFU55W',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AXT9K0MD',
            name: 'AXT9K0MD',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          },
          {
            id: 'AZ739W2U',
            name: 'AZ739W2U',
            author: 'Chris Taylor',
            authorAvatar: chrisTaylorAvatar,
            createdAt: '2026-11-04T12:00:00Z'
          }
        ]
      },
      {
        key: 'service@AWPT11GA:integration-search-index',
        label: 'Integration',
        name: 'search-index',
        icon: 'az az-link',
        note: '',
        total: 3,
        versions: [
          {
            id: 'AHMVCHSJ',
            name: 'AHMVCHSJ',
            author: 'John Smith',
            authorAvatar: johnSmithAvatar,
            createdAt: '2026-11-08T12:00:00Z'
          },
          {
            id: 'AJ0P2D90',
            name: 'AJ0P2D90',
            author: 'Sam Lee',
            authorAvatar: samLeeAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          },
          {
            id: 'AKEIS8PH',
            name: 'AKEIS8PH',
            author: 'Priya Patel',
            authorAvatar: priyaPatelAvatar,
            createdAt: '2026-11-06T12:00:00Z'
          }
        ]
      }
    ]
  },
  {
    key: 'storage',
    label: 'Storage',
    name: 'project-01-storage',
    icon: 'az az-database',
    note: 'Not versioned',
    total: 0,
    versions: [],
    owner: false,
    dependencies: []
  }
]

/** An environment of the Project variant, with the Deployment Settings it goes live with. */
export interface DeployDrawerProjectEnvironment extends DeployDrawerEnvironment {
  /** The Deployment Settings and the projects that share them. */
  setting: { name: string; shared: boolean; projects: string[] }
}

export const sampleProjectEnvironments: DeployDrawerProjectEnvironment[] = [
  {
    name: 'Production',
    description: 'Live traffic. One version serves the domain, and deploying replaces it.',
    tag: 'Last used',
    setting: { name: 'shared-storefront', shared: true, projects: ['project-05', 'project-09'] }
  },
  {
    name: 'Preview',
    description:
      'Every other branch. Each version keeps its own URL, so a build can be read before it is live.',
    tag: '',
    setting: { name: 'project-01-preview', shared: false, projects: [] }
  }
]

/** A project the service is already bound to. */
export interface DeployDrawerBoundProject extends DeployDrawerProject {
  /** Stable key. */
  id: string
  /** The environment it last deployed to; empty for none. */
  environment: string
}

export const sampleBoundProjects: DeployDrawerBoundProject[] = [
  {
    id: '1020655',
    name: 'project-01',
    domain: 'project-1.example.com',
    environment: 'Production'
  }
]

export const sampleServiceEnvironments: DeployDrawerEnvironment[] = [
  ...sampleEnvironments,
  {
    name: 'Stage',
    description: 'A rehearsal before Production. Each version keeps its own URL.',
    tag: ''
  }
]

export const sampleDeployTargets = {
  resources: sampleResources,
  projectGroups: sampleProjectGroups,
  newProject: sampleNewProject,
  environments: sampleEnvironments,
  impacted: sampleImpacted,
  defaultValues: sampleDefaultValues
}

export const sampleResourceDeployments: DeployDrawerEnvironment[] = [
  {
    name: 'web-app-production',
    description: 'Serves app.example.com. Deploying replaces the version it runs.',
    tag: 'Last used'
  },
  {
    name: 'web-app-staging',
    description: 'Serves staging.example.com, a rehearsal before production.',
    tag: ''
  }
]

export const sampleTargetsByEnvironment: Record<string, DeployDrawerTarget[]> = {
  Production: [
    {
      id: 'shared-storefront',
      name: 'shared-storefront',
      environments: 'Production and Preview · 3 projects'
    },
    { id: 'storefront-cache', name: 'storefront-cache', environments: 'Production · 2 projects' },
    { id: 'storefront-waf', name: 'storefront-waf', environments: 'Production · 1 project' }
  ],
  Preview: [{ id: 'web-app-preview', name: 'web-app-preview', environments: 'Preview · 1 project' }]
}

export const sampleHandoffFailure =
  'A rule points at an integration that does not exist, so it kept its version.'
```

## `lib/list-format.ts`

```ts
export function listFormat(names: string[]): string {
  return names.length > 1
    ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
    : (names[0] ?? '')
}
```

## `parts/build-item.vue`

```ts
<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import Spinner from '@aziontech/ui/spinner'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'

  import type { DeployDrawerBuild } from '../types'

  export interface BuildItemProps {
    /** The build in progress. */
    build: DeployDrawerBuild
  }

  defineProps<BuildItemProps>()

  const { formatNumber } = useLocale()
  const seconds = (value: number) =>
    formatNumber(value, { style: 'unit', unit: 'second', unitDisplay: 'narrow' })
</script>

<template>
  <Item
    variant="outline"
    size="small"
    aria-live="polite"
  >
    <Item.Media>
      <span
        class="flex size-7 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
      >
        <i
          class="az az-server text-body-xs text-(--text-default)"
          aria-hidden="true"
        />
      </span>
    </Item.Media>
    <Item.Content>
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <Item.Title>{{ build.name }}</Item.Title>
        <Tag
          :label="build.version"
          severity="neutral"
          size="small"
          class="shrink-0"
        />
      </span>
      <Item.Description
        >Building… Project and environment unlock when the build finishes.</Item.Description
      >
    </Item.Content>
    <Item.Actions>
      <span
        class="whitespace-nowrap text-label-code-sm tabular-nums text-(--text-muted)"
        data-testid="build-item__elapsed"
        >{{ seconds(build.elapsed) }}</span
      >
      <span class="flex size-4 shrink-0 text-(--text-default)">
        <Spinner class="w-full" />
      </span>
    </Item.Actions>
  </Item>
</template>
```

## `parts/deploy-leave-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'

  export interface DeployLeaveDialogProps {
    /** The leave guard of the drawer's form. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'dialogProps' | 'labels' | 'savable' | 'keepEditing' | 'discardAndLeave' | 'saveAndLeave'
    >
  }

  defineProps<DeployLeaveDialogProps>()
</script>

<template>
  <ConfirmDialog
    v-bind="guard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        :disabled="guard.dialogProps.value.loading"
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="outline"
        size="medium"
        :disabled="guard.dialogProps.value.loading"
        @click="guard.discardAndLeave"
      />
      <Button
        v-if="guard.savable.value"
        :label="guard.labels.value.save"
        variant="primary"
        size="medium"
        :loading="guard.dialogProps.value.loading"
        @click="guard.saveAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```

## `parts/deploy-loading.vue`

```ts
<script setup lang="ts">
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface DeployLoadingProps {
    /** What a target is called. */
    targetLabel?: string
    /** The hint under the target section. */
    targetHint?: string
  }

  withDefaults(defineProps<DeployLoadingProps>(), {
    targetLabel: 'Environment',
    targetHint:
      'Where the deployment goes live, from the environments this project serves. Each one goes live with the Deployment Settings set on the project.'
  })
</script>

<template>
  <div
    class="flex min-w-0 flex-col"
    aria-busy="true"
  >
    <SettingsGroup
      label="Resources"
      hint="The service version this deployment sends live, and the version of every module and integration it references."
    >
      <div aria-hidden="true">
        <Skeleton height="var(--size-40)" />
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="targetLabel"
      :hint="targetHint"
    >
      <div
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
        aria-hidden="true"
      >
        <Skeleton
          v-for="row in 2"
          :key="row"
          height="var(--size-16)"
        />
      </div>
    </SettingsGroup>

    <span
      class="sr-only"
      role="status"
    >
      Loading the resources and targets for this deployment.
    </span>
  </div>
</template>
```

## `parts/deploy-resources-card.vue`

```ts
<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Separator from '@aziontech/ui/separator'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { reactive } from 'vue'

  import { listFormat } from '../lib/list-format'
  import type { DeployDrawerDependency, DeployDrawerResource } from '../types'
  import VersionPicker from './version-picker.vue'

  export interface DeployResourcesCardProps {
    /** The resources the deployment sends live, each with the resources it references. */
    resources: DeployDrawerResource[]
    /** Opens every Dependencies disclosure. */
    dependenciesOpen?: boolean
    /** Keys of the resources whose dependencies are reloading; skeleton rows stand in. */
    dependenciesLoadingKeys?: string[]
  }

  const props = withDefaults(defineProps<DeployResourcesCardProps>(), {
    dependenciesOpen: false,
    dependenciesLoadingKeys: () => []
  })

  /** The picked version id per resource key; a resource with no pick shows its first version. */
  const picks = defineModel<Record<string, string>>('picks', { default: () => ({}) })

  const versionOpen = reactive<Record<string, boolean>>({})

  const versionOf = (row: DeployDrawerDependency) =>
    row.versions.find((entry) => entry.id === picks.value[row.key]) ?? row.versions[0]

  const pickVersion = (row: DeployDrawerDependency, id: string) => {
    picks.value = { ...picks.value, [row.key]: id }
    versionOpen[row.key] = false
  }

  const sharedDependency = (row: DeployDrawerResource) =>
    row.dependencies.find((dependency) => dependency.sharedWith?.length)

  const sharedDependencyLabel = (row: DeployDrawerResource) => {
    const shared = sharedDependency(row)
    return (
      `${shared?.name} is shared, so it deploys at one version. ` +
      `Changing it here changes it for ${listFormat(shared?.sharedWith ?? [])} too.`
    )
  }

  const dependenciesLoading = (row: DeployDrawerResource) =>
    props.dependenciesLoadingKeys.includes(row.key)
</script>

<template>
  <Card :padded="false">
    <template #default>
      <template
        v-for="(row, index) in resources"
        :key="row.key"
      >
        <Separator v-if="index" />
        <Item
          size="small"
          data-testid="deploy-resources-card__row"
        >
          <Item.Media>
            <span
              class="flex size-7 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
            >
              <i
                :class="row.icon"
                class="text-body-xs text-(--text-default)"
                aria-hidden="true"
              />
            </span>
          </Item.Media>
          <Item.Content>
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <span class="shrink-0 text-body-sm text-(--text-muted)">
                {{ row.label }}
              </span>
              <Item.Title>{{ row.name }}</Item.Title>
              <StatusIndicator
                v-if="!row.note"
                :label="row.versions.length ? 'Ready' : 'No ready version'"
                :severity="row.versions.length ? 'success' : 'warning'"
                class="shrink-0"
              />
            </span>
            <Item.Description>
              {{ row.note || versionOf(row)?.name }}
            </Item.Description>
          </Item.Content>
          <Item.Actions
            v-if="!row.note"
            class="basis-full sm:basis-auto"
          >
            <VersionPicker
              v-model:open="versionOpen[row.key]"
              :row="row"
              :selected-id="versionOf(row)?.id"
              @pick="(id: string) => pickVersion(row, id)"
            />
          </Item.Actions>
        </Item>
        <template v-if="row.owner">
          <Separator />
          <Accordion
            type="single"
            collapsible
            size="medium"
            :default-value="dependenciesOpen ? 'dependencies' : undefined"
          >
            <Accordion.Item value="dependencies">
              <Accordion.Trigger>
                <span class="text-label-sm text-(--text-default)">Dependencies</span>
              </Accordion.Trigger>
              <Accordion.Content>
                <div class="min-w-0">
                  <div
                    v-if="dependenciesLoading(row)"
                    aria-busy="true"
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <div
                      v-for="line in row.dependencies.length"
                      :key="line"
                      aria-hidden="true"
                      class="flex min-w-0 items-center gap-(--spacing-sm)"
                    >
                      <Skeleton
                        width="var(--size-4)"
                        height="var(--size-4)"
                      />
                      <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
                        <Skeleton
                          width="40%"
                          height="var(--size-3)"
                        />
                        <Skeleton
                          width="70%"
                          height="var(--size-3)"
                        />
                      </div>
                      <Skeleton
                        width="var(--size-24)"
                        height="var(--size-7)"
                      />
                    </div>
                  </div>
                  <p
                    v-else-if="!row.dependencies.length"
                    class="text-body-sm text-(--text-muted)"
                  >
                    {{ row.name }} references no other resources.
                  </p>
                  <div
                    v-else
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <Alert
                      v-if="sharedDependency(row)"
                      severity="info"
                      size="small"
                      :label="sharedDependencyLabel(row)"
                    />
                    <Item.Group>
                      <Item
                        v-for="dependency in row.dependencies"
                        :key="dependency.key"
                        variant="inline"
                        size="small"
                      >
                        <Item.Media>
                          <span class="flex size-5 items-center justify-center">
                            <i
                              :class="dependency.icon"
                              class="text-body-xs text-(--text-muted)"
                              aria-hidden="true"
                            />
                          </span>
                        </Item.Media>
                        <Item.Content>
                          <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
                            <span class="shrink-0 text-body-sm text-(--text-muted)">
                              {{ dependency.label }}
                            </span>
                            <Item.Title>{{ dependency.name }}</Item.Title>
                            <Tooltip
                              v-if="dependency.sharedWith?.length"
                              :content="`Also referenced by ${listFormat(dependency.sharedWith ?? [])}.`"
                            >
                              <span
                                tabindex="0"
                                class="inline-flex shrink-0 rounded-(--shape-button) focus-ring"
                                :aria-label="`Shared, also referenced by ${listFormat(dependency.sharedWith ?? [])}`"
                              >
                                <Tag
                                  label="Shared"
                                  severity="info"
                                  size="small"
                                  icon="az az-link"
                                />
                              </span>
                            </Tooltip>
                            <StatusIndicator
                              v-if="!dependency.note"
                              :label="dependency.versions.length ? 'Ready' : 'No ready version'"
                              :severity="dependency.versions.length ? 'success' : 'warning'"
                              class="shrink-0"
                            />
                          </span>
                          <Item.Description>
                            {{
                              dependency.note ||
                              versionOf(dependency)?.name ||
                              'Build a version to deploy it.'
                            }}
                          </Item.Description>
                        </Item.Content>
                        <Item.Actions v-if="!dependency.note">
                          <VersionPicker
                            v-model:open="versionOpen[dependency.key]"
                            :row="dependency"
                            :selected-id="versionOf(dependency)?.id"
                            @pick="(id: string) => pickVersion(dependency, id)"
                          />
                        </Item.Actions>
                      </Item>
                    </Item.Group>
                  </div>
                  <span
                    class="sr-only"
                    role="status"
                  >
                    {{ dependenciesLoading(row) ? 'Loading dependencies' : '' }}
                  </span>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
        </template>
      </template>
    </template>
  </Card>
</template>
```

## `parts/domain-group-item.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Input from '@aziontech/ui/input'
  import Link from '@aziontech/ui/link'
  import Popover from '@aziontech/ui/popover'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'

  import type { DeployDrawerDomainGroup } from '../types'

  export interface DomainGroupItemProps {
    /** The domains of a project in one environment. */
    group: DeployDrawerDomainGroup
  }

  defineProps<DomainGroupItemProps>()
</script>

<template>
  <li class="flex min-w-0 items-center gap-(--spacing-xs)">
    <Tag
      :label="group.environment"
      severity="neutral"
      size="small"
      class="shrink-0"
    />
    <div class="flex min-w-0">
      <Tooltip
        :content="`Open ${group.domains[0]} in a new tab`"
        class="w-full"
      >
        <Link
          class="max-w-full"
          :href="`https://${group.domains[0]}`"
          target="_blank"
          size="small"
        >
          <span class="grid grid-cols-1">
            <span
              class="truncate"
              dir="ltr"
              data-testid="domain-group-item__domain"
              >{{ group.domains[0] }}</span
            >
          </span>
        </Link>
      </Tooltip>
    </div>
    <Popover
      v-if="group.total > 1"
      side="bottom"
      align="start"
      size="small"
    >
      <Popover.Trigger :aria-label="`${group.total - 1} more domains`">
        <div class="relative shrink-0 cursor-pointer">
          <span
            aria-hidden="true"
            data-slot="touch-target"
            class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
          />
          <Tag
            :label="`+${group.total - 1}`"
            severity="neutral"
            size="small"
          />
        </div>
      </Popover.Trigger>
      <Popover.Content>
        <div
          class="flex flex-col gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) pb-(--spacing-xs) pt-(--spacing-sm)"
        >
          <p class="text-label-sm text-(--text-muted)">
            {{ group.summary }}
          </p>
          <Input
            v-if="group.total > 10"
            size="medium"
            placeholder="Search domains"
            aria-label="Search domains"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </div>

        <div class="max-h-(--container-xs) overflow-auto overscroll-contain p-(--spacing-2xs)">
          <div
            v-for="domain in group.domains"
            :key="domain"
            class="flex min-w-0 px-(--spacing-xs) py-(--spacing-2xs)"
          >
            <Link
              :label="domain"
              :href="`https://${domain}`"
              target="_blank"
              size="small"
            />
          </div>
        </div>

        <div
          v-if="group.total > group.domains.length"
          class="border-t border-(--border-default) p-(--spacing-2xs)"
        >
          <Button
            :label="`Load ${Math.min(10, group.total - group.domains.length)} more`"
            variant="ghost"
            size="small"
            class="w-full"
          />
        </div>

        <span
          class="sr-only"
          role="status"
        >
          {{ group.summary }}
        </span>
      </Popover.Content>
    </Popover>
  </li>
</template>
```

## `parts/environment-choices.vue`

```ts
<script setup lang="ts">
  import RadioGroup from '@aziontech/ui/radio-group'
  import Tag from '@aziontech/ui/tag'

  import type { DeployDrawerEnvironment } from '../types'

  export interface EnvironmentChoicesProps {
    /** The environments to go live in. */
    environments: DeployDrawerEnvironment[]
    /** The name of the radio group. */
    name: string
    /** What a target is called, naming the radio group. */
    label?: string
  }

  withDefaults(defineProps<EnvironmentChoicesProps>(), { label: 'Environment' })

  /** The environment it goes live in. */
  const environment = defineModel<string>({ required: true })
</script>

<template>
  <RadioGroup
    v-model="environment"
    variant="card"
    :name="name"
    :aria-label="label"
  >
    <template
      v-for="entry in environments"
      :key="entry.name"
    >
      <RadioGroup.Item
        :value="entry.name"
        :description="entry.disabled ? '' : entry.description"
        :disabled="entry.disabled"
      >
        {{ entry.name }}
        <template
          v-if="entry.tag && !entry.disabled"
          #tag
        >
          <Tag
            :label="entry.tag"
            :severity="entry.tagSeverity ?? 'info'"
            size="small"
          />
        </template>
      </RadioGroup.Item>
      <p
        v-if="entry.disabled && entry.description"
        class="flex items-start gap-(--spacing-xs) px-(--spacing-sm) text-body-xs text-(--text-muted)"
      >
        <Tag
          v-if="entry.tag"
          :label="entry.tag"
          :severity="entry.tagSeverity ?? 'info'"
          size="small"
        />
        <span class="min-w-0 pt-px">{{ entry.description }}</span>
      </p>
    </template>
  </RadioGroup>
</template>
```

## `parts/impacted-projects.vue`

```ts
<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { DeployDrawerImpact } from '../types'
  import DomainGroupItem from './domain-group-item.vue'
  import ProjectMedia from './project-media.vue'

  export interface ImpactedProjectsProps {
    /** The projects reached through shared Deployment Settings, per environment. */
    impacted: DeployDrawerImpact[]
    /** The projects are reloading; skeleton rows stand in. */
    loading?: boolean
  }

  const props = withDefaults(defineProps<ImpactedProjectsProps>(), { loading: false })

  const impactedCount = computed(() =>
    props.impacted.reduce((total, group) => total + group.projects.length, 0)
  )

  const projectsLabel = (count: number) => `${count} ${count === 1 ? 'project' : 'projects'}`
</script>

<template>
  <Transition
    mode="out-in"
    enter-active-class="animate-content-enter motion-reduce:animate-none"
  >
    <div
      v-if="loading"
      aria-busy="true"
      class="flex min-w-0 flex-col gap-(--spacing-xs)"
    >
      <div
        v-for="row in impactedCount"
        :key="row"
        aria-hidden="true"
        class="flex min-w-0 items-center gap-(--spacing-sm) rounded-(--shape-control) border border-(--border-default) p-(--spacing-sm)"
      >
        <Skeleton
          width="var(--size-7)"
          height="var(--size-7)"
        />
        <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
          <Skeleton
            width="40%"
            height="var(--size-3)"
          />
          <Skeleton
            width="70%"
            height="var(--size-3)"
          />
        </div>
      </div>
    </div>
    <div
      v-else
      class="flex min-w-0 flex-col gap-(--spacing-md)"
    >
      <div
        v-for="group in impacted"
        :key="group.environment"
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
      >
        <p
          v-if="impacted.length > 1"
          class="flex items-center gap-(--spacing-xs) text-label-sm text-(--text-muted)"
        >
          <i
            class="az az-sitemap text-body-xs"
            aria-hidden="true"
          />
          <span>{{ group.environment }}, {{ projectsLabel(group.projects.length) }}</span>
        </p>
        <ul
          class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-xs) p-0"
          :aria-label="`Projects impacted in ${group.environment} (${group.projects.length})`"
        >
          <li
            v-for="target in group.projects"
            :key="target.id"
            class="min-w-0"
          >
            <Item
              variant="outline"
              size="small"
            >
              <ProjectMedia />
              <Item.Content>
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <Item.Title>{{ target.name }}</Item.Title>
                  <Tag
                    v-if="target.selected"
                    label="Selected"
                    severity="neutral"
                    size="small"
                    class="shrink-0"
                  />
                </span>
                <ul class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-2xs) p-0">
                  <DomainGroupItem
                    v-for="domainGroup in target.domains"
                    :key="domainGroup.environment"
                    :group="domainGroup"
                  />
                </ul>
              </Item.Content>
            </Item>
          </li>
        </ul>
      </div>
    </div>
  </Transition>
</template>
```

## `parts/project-card.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import Item from '@aziontech/ui/item'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'

  import type {
    DeployDrawerProject,
    DeployDrawerProjectGroup,
    DeployDrawerProjectMode
  } from '../types'
  import DomainGroupItem from './domain-group-item.vue'
  import ProjectMedia from './project-media.vue'

  export interface ProjectCardProps {
    /** The project the deployment goes live on. */
    project: DeployDrawerProject
    /** The projects to pick from, in groups. */
    projectGroups: DeployDrawerProjectGroup[]
    /** Offers Create new beside Use existing. */
    creatable?: boolean
  }

  withDefaults(defineProps<ProjectCardProps>(), { creatable: true })

  /** Use an existing project or create one. */
  const projectMode = defineModel<DeployDrawerProjectMode>('projectMode', { required: true })

  /** The existing project picked. */
  const projectId = defineModel<string>('projectId', { required: true })

  const projectModes = [
    { value: 'existing', label: 'Use existing' },
    { value: 'new', label: 'Create new' }
  ]
</script>

<template>
  <Card :padded="false">
    <template
      v-if="creatable"
      #header
    >
      <ToggleGroup
        v-model="projectMode"
        :options="projectModes"
        size="medium"
        fluid
        aria-label="Project"
        class="w-full"
      />
    </template>
    <template #default>
      <div class="flex min-w-0 flex-col gap-(--spacing-sm) p-(--spacing-lg)">
        <Item
          variant="outline"
          size="small"
        >
          <ProjectMedia />
          <Item.Content>
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Item.Title>{{ project.name }}</Item.Title>
              <Tag
                v-if="projectMode === 'new'"
                label="New"
                severity="success"
                size="small"
                class="shrink-0"
              />
            </span>
            <Item.Description v-if="projectMode === 'new'">
              Gets its domains on the first deploy.
            </Item.Description>
            <ul
              v-else
              class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-2xs) p-0"
            >
              <DomainGroupItem
                v-for="domainGroup in project.domains"
                :key="domainGroup.environment"
                :group="domainGroup"
              />
            </ul>
          </Item.Content>
          <Item.Actions
            v-if="projectMode === 'existing'"
            class="basis-full sm:basis-auto"
          >
            <DropdownMenu
              side="bottom"
              align="end"
              @select="(_event, id) => (projectId = String(id))"
            >
              <DropdownMenu.Trigger>
                <Button
                  label="Change"
                  variant="outline"
                  size="small"
                  icon="az az-chevron-down"
                  icon-position="trailing"
                />
              </DropdownMenu.Trigger>
              <DropdownMenu.Group
                v-for="group in projectGroups"
                :key="group.key"
                :label="group.label"
              >
                <DropdownMenu.Item
                  v-for="entry in group.projects"
                  :key="entry.id"
                  :value="entry.id"
                  :label="entry.name"
                  :selected="entry.id === project.id"
                >
                  <template #trailing>
                    <span class="truncate text-body-xs text-(--text-muted)">
                      {{ entry.detail }}
                    </span>
                  </template>
                </DropdownMenu.Item>
              </DropdownMenu.Group>
            </DropdownMenu>
          </Item.Actions>
        </Item>
      </div>
    </template>
  </Card>
</template>
```

## `parts/version-picker.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import Input from '@aziontech/ui/input'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'

  import type { DeployDrawerDependency } from '../types'

  export interface VersionPickerProps {
    /** The resource whose Ready versions the menu lists. */
    row: DeployDrawerDependency
    /** The version picked now, marked selected. */
    selectedId?: string
  }

  withDefaults(defineProps<VersionPickerProps>(), { selectedId: '' })

  const emit = defineEmits<{
    pick: [id: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const versionSummary = (row: DeployDrawerDependency) =>
    row.total > row.versions.length
      ? `${row.versions.length} of ${row.total} Ready versions`
      : `${row.total} Ready versions`

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')
</script>

<template>
  <Button
    v-if="!row.versions.length && row.buildHref"
    :href="row.buildHref"
    label="Build version"
    :aria-label="`Build a version of ${row.name}`"
    variant="outline"
    size="small"
    icon="az az-arrow-right"
    icon-position="trailing"
  />
  <DropdownMenu
    v-else
    v-model:open="open"
    side="bottom"
    align="end"
    @select="(_event, id) => emit('pick', String(id))"
  >
    <DropdownMenu.Trigger>
      <Button
        label="Change version"
        :aria-label="`Change version of ${row.name}`"
        variant="outline"
        size="small"
        icon="az az-chevron-down"
        icon-position="trailing"
        :disabled="!row.versions.length"
      />
    </DropdownMenu.Trigger>
    <template #header>
      <div class="flex flex-col gap-(--spacing-xs) px-(--spacing-xs) pb-(--spacing-xs)">
        <p class="text-label-sm text-(--text-muted)">
          {{ versionSummary(row) }}
        </p>
        <Input
          v-if="row.total > row.versions.length"
          size="medium"
          placeholder="Search versions"
          aria-label="Search versions"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
    </template>
    <DropdownMenu.Group>
      <DropdownMenu.Item
        v-for="entry in row.versions"
        :key="entry.id"
        :value="entry.id"
        :label="entry.name"
        :selected="entry.id === selectedId"
        :aria-label="`${entry.name}${entry.active ? ', active' : ''}, by ${entry.author}, ${ago(entry.createdAt)}`"
      >
        <template #leading>
          <Avatar
            :src="entry.authorAvatar"
            :alt="entry.author"
            :label="entry.author"
            size="small"
            variant="square"
          />
        </template>
        <span class="inline-flex min-w-0 items-center gap-(--spacing-xs)">
          <span class="truncate">{{ entry.name }}</span>
          <StatusIndicator
            v-if="entry.active"
            label="Active"
            severity="success"
            class="shrink-0"
          />
        </span>
        <template #trailing>
          <span class="text-body-xs text-(--text-muted)">{{ ago(entry.createdAt) }}</span>
        </template>
      </DropdownMenu.Item>
    </DropdownMenu.Group>
    <template
      v-if="row.total > row.versions.length"
      #bottom
    >
      <div class="border-t border-(--border-default) px-(--spacing-2xs) pt-(--spacing-2xs)">
        <Button
          :label="`Load ${Math.min(row.versions.length, row.total - row.versions.length)} more`"
          variant="ghost"
          size="small"
          class="w-full"
        />
      </div>
    </template>
  </DropdownMenu>
</template>
```

## `types.ts`

```ts
import type { TagSeverity } from '@aziontech/ui/tag'

/** One Ready version of a resource. */
export interface DeployDrawerVersion {
  /** Stable key, the version id. */
  id: string
  /** The version name. */
  name: string
  /** Who built it. */
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  /** When it was built, as an ISO 8601 string. */
  createdAt: string
  /** Whether it is the version live now. */
  active?: boolean
}

/** A resource the deployment sends live, or one it references. */
export interface DeployDrawerDependency {
  /** Stable key; picked versions are keyed by it. */
  key: string
  /** The kind of resource (Service, Module, Integration). */
  label: string
  /** The resource name. */
  name: string
  /** The kind glyph, an icon class. */
  icon: string
  /** A note shown instead of the version picker; empty for a pickable resource. */
  note: string
  /** Other services that reference it; set, it carries a Shared tag and deploys at one version for all of them. */
  sharedWith?: string[]
  /** How many Ready versions exist; the list may hold only the most recent. */
  total: number
  /** The most recent Ready versions, newest first. */
  versions: DeployDrawerVersion[]
  /** Where a version of it is built; set, a row with no Ready version links there in place of the version menu. */
  buildHref?: string
}

/** A top-level resource with the resources it references. */
export interface DeployDrawerResource extends DeployDrawerDependency {
  /** Whether the project owns it. */
  owner: boolean
  /** The modules and integrations it references. */
  dependencies: DeployDrawerDependency[]
}

/** The domains of a project in one environment. */
export interface DeployDrawerDomainGroup {
  /** The environment they answer in. */
  environment: string
  /** How many domains there are. */
  total: number
  /** The count, already phrased (10 of 22 domains). */
  summary: string
  /** The first domains. */
  domains: string[]
}

/** A project the deployment can go live on. */
export interface DeployDrawerProject {
  /** Stable key; absent for the project Create new makes. */
  id?: string
  /** The project name. */
  name: string
  /** The domain a new project answers on. */
  domain?: string
  /** One line on what the project serves. */
  detail?: string
  /** Its domains per environment. */
  domains?: DeployDrawerDomainGroup[]
}

/** A project that already exists. */
export interface DeployDrawerExistingProject extends DeployDrawerProject {
  /** Stable key. */
  id: string
}

/** A group of projects in the project picker. */
export interface DeployDrawerProjectGroup {
  /** Stable key. */
  key: string
  /** The group heading. */
  label: string
  /** The projects in it. */
  projects: DeployDrawerExistingProject[]
}

/** An environment the deployment can go live in. */
export interface DeployDrawerEnvironment {
  /** The environment name, also its value. */
  name: string
  /** One sentence on what deploying there does. */
  description: string
  /** A short tag beside the name (Last used); empty for none. */
  tag: string
  /** The color of the tag; info when left out. */
  tagSeverity?: TagSeverity
  /** Locked: the choice card shows but cannot be picked. */
  disabled?: boolean
}

/** A project the deployment reaches through shared Deployment Settings. */
export interface DeployDrawerImpactedProject {
  /** Stable key. */
  id: string
  /** The project name. */
  name: string
  /** Whether it is the project picked above. */
  selected?: boolean
  /** Its domains per environment. */
  domains: DeployDrawerDomainGroup[]
}

/** The projects reached in one environment. */
export interface DeployDrawerImpact {
  /** The environment name. */
  environment: string
  /** The projects reached there. */
  projects: DeployDrawerImpactedProject[]
}

/** A build in progress before the deployment can go live. */
export interface DeployDrawerBuild {
  /** The resource being built. */
  name: string
  /** The version being built. */
  version: string
  /** Seconds since the build started. */
  elapsed: number
}

/** Whether the deployment uses an existing project or creates one. */
export type DeployDrawerProjectMode = 'existing' | 'new'

/** What the form holds, and what submit sends. */
export interface DeployDrawerValues {
  /** The picked version id per resource key. */
  versions: Record<string, string>
  /** Use an existing project or create one. */
  projectMode: DeployDrawerProjectMode
  /** The existing project picked. */
  projectId: string
  /** The environment it goes live in. */
  environment: string
}

/** One Deployment Setting a deploy goes live through; two or more hand the run to the progress dialog. */
export interface DeployDrawerTarget {
  /** Stable key. */
  id: string
  /** The Deployment Setting name. */
  name: string
  /** The environments and projects it reaches, already phrased. */
  environments: string
}
```

## `parts/deploy-drawer-frame.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Skeleton from '@aziontech/ui/skeleton'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { ref } from 'vue'

  export interface DeployDrawerFrameProps {
    /** Drawer title and form name. */
    title?: string
    /** One line under the title; empty for none. */
    description?: string
    /** The deploy targets are loading: skeletons stand in for the body. */
    loading?: boolean
    /** Deploy cannot run: the button is disabled and submit does nothing. */
    blocked?: boolean
    /** The id of the footer text that says why Deploy cannot run. */
    reasonId?: string
    /** Asked before Cancel, Esc or the overlay closes the drawer; resolves false to keep it open. */
    confirmClose?: () => Promise<boolean>
    /** Renders the Deploy trigger button; false leaves opening to `v-model:open`. */
    trigger?: boolean
  }

  const props = withDefaults(defineProps<DeployDrawerFrameProps>(), {
    title: 'Deploy',
    description: '',
    loading: false,
    blocked: false,
    reasonId: '',
    confirmClose: undefined,
    trigger: true
  })

  const emit = defineEmits<{
    submit: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  defineSlots<{
    /** The sections of the drawer body. */
    default(): unknown
    /** What sits before Cancel and Deploy in the footer, such as why Deploy cannot run. */
    'footer-start'(): unknown
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  const requestOpen = async (next: boolean) => {
    if (next || !props.confirmClose || (await props.confirmClose())) open.value = next
  }

  const onSubmit = (event: Event) => {
    if (props.blocked) return
    emit('submit', event)
    open.value = false
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Deploy',
    group: 'Drawer',
    element: formEl,
    when: () => open.value && !props.blocked,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    @update:open="requestOpen"
    size="large"
    side="end"
  >
    <DrawerTrigger v-if="trigger">
      <Button
        label="Deploy"
        variant="outline"
        size="medium"
        icon="az az-cloud-upload"
      />
    </DrawerTrigger>

    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p
              v-if="description"
              class="text-body-sm text-(--text-muted)"
            >
              {{ description }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <div
            v-if="loading"
            class="flex min-w-0 flex-col"
            aria-busy="true"
          >
            <SettingsGroup
              label="Resources"
              hint="Everything this project serves, at the version this deployment sends live, with the version of every dependency they reference."
            >
              <div aria-hidden="true">
                <Skeleton height="var(--size-40)" />
              </div>
            </SettingsGroup>

            <SettingsGroup
              label="Environment"
              hint="Where the deployment goes live. Each environment goes live with its own Deployment Settings."
            >
              <div
                class="flex min-w-0 flex-col gap-(--spacing-xs)"
                aria-hidden="true"
              >
                <Skeleton
                  v-for="row in 2"
                  :key="row"
                  height="var(--size-16)"
                />
              </div>
            </SettingsGroup>

            <span
              class="sr-only"
              role="status"
            >
              Loading the resources and environments for this deployment.
            </span>
          </div>
          <slot v-else />
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-between gap-(--spacing-sm)">
            <slot name="footer-start">
              <div class="flex min-w-0 items-center gap-(--spacing-sm)" />
            </slot>
            <div class="ms-auto flex items-center gap-(--spacing-sm)">
              <Button
                type="button"
                label="Cancel"
                variant="outline"
                size="medium"
                @click="requestOpen(false)"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                data-testid="create-deploy-drawer__deploy"
                :disabled="blocked"
                :aria-describedby="reasonId || undefined"
                :aria-keyshortcuts="
                  shortcutsEnabled && !blocked ? toAriaKeyshortcuts('meta+enter') : undefined
                "
              >
                Deploy
                <Kbd
                  v-if="!blocked"
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/project-media.vue`

```ts
<script setup lang="ts">
  import Item from '@aziontech/ui/item'
</script>

<template>
  <Item.Media>
    <span
      class="flex size-7 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
    >
      <i
        class="az az-box text-body-xs text-(--text-default)"
        aria-hidden="true"
      />
    </span>
  </Item.Media>
</template>
```
