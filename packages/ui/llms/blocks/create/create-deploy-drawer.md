# CreateDeployDrawer (`create/create-deploy-drawer`)

> The drawer that deploys one service or one project. It shows what goes out and at which version, where it goes live, and every other project the deploy reaches. Use it from a Deploy button on a page or a list. To release several resources together, use `create/create-release-impact`.

- Surface: app
- Source: `blocks/create/create-deploy-drawer/create-deploy-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-deploy-drawer")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `johnSmithAvatar`, `ethanBrooksAvatar`, `jordanKimAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `rileyCarterAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Popover](../../components/popover.md), [RadioGroup](../../components/radio-group.md), [Separator](../../components/separator.md), [SettingsGroup](../../components/settings-group.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [StatusIndicator](../../components/status-indicator.md), [Tag](../../components/tag.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-leave-guard`, `use-locale`, `use-shortcuts`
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

- A. Trigger and frame — `Drawer`, `DrawerTrigger`, `Button`, `DrawerContent` (required)
- B. Panel header — `PanelHeader`, `DrawerTitle` (required)
- C. Sections — `PanelBody`, `SettingsGroup`, `Skeleton`, `Alert`, `Spinner` (required)
- D. Resources card — `Card`, `Separator`, `Item`, `StatusIndicator`, `DropdownMenu`, `Input`, `Avatar`, `Button` (required)
- E. Dependencies — `Accordion`, `Item`, `StatusIndicator`, `Tag`, `DropdownMenu` (required)
- F. Project — `ToggleGroup`, `Item`, `Tag`, `Link`, `Tooltip`, `Popover`, `DropdownMenu` (required on a service)
- G. Environment — `RadioGroup`, `Tag`, `EmptyState` (required)
- H. Projects impacted and commit — `Item`, `Tag`, `Link`, `Tooltip`, `Popover`, `PanelFooter`, `Button` (required on a service)
- I. Shortcut keycap — `Kbd` (optional)

What each part takes: [create-deploy-drawer/api.md](create-deploy-drawer/api.md#building-blocks).

## Data

The block takes the deploy targets through props and emits every action; it fetches and deploys nothing. The record types (`DeployDrawerResource`, `DeployDrawerProjectGroup`, `DeployDrawerEnvironment`, `DeployDrawerImpact`, `DeployDrawerBuild`, `DeployDrawerValues`) and `DeployDrawerProps` are exported from `create-deploy-drawer.vue`, and `sample.ts` holds the sample records. The block never reads the sample: the variants import it and pass it as props. Every list defaults to `[]`. When `loading` ends on an open drawer the user has not changed, it takes `defaultValues` and the first environment again; a choice already made stays. With no environment chosen Deploy is disabled and the footer says why. `projectGroups` or `impacted` left out or passed as `[]` hides its section.

Prop: `resources`, `projectGroups`, `newProject`, `environments`, `impacted`, `targetLabel`, `targetHint`, `trigger`, `defaultValues`, `build`, `loading`, `error`, `v-model:open`, `dependenciesOpen`, `dependenciesLoadingKeys`, `impactedLoading`, `blocker`, `v-model:versions`, `v-model:environment`, `targets`, `labels`.

Event: `submit`, `retry`, `handoff`, `load-versions`, `load-domains`.

Slot: `environment-alerts`.

The search stays on screen after the last Load more. The search in a version menu or a domain list narrows the records already loaded; Load more emits, and the page appends the next ones.

The `environment-alerts` slot renders under the environment choices with `{ environment, project }`, for alerts about what the chosen environment changes. A dependency with `sharedWith` carries a Shared `Tag` in a `Tooltip` naming the other services, and one info `Alert` above the list says it deploys at one version; Projects impacted shows only when there are projects, with an environment heading and a count per group once they span more than one environment.

### Deployments that use this resource

A resource that is not deployed through projects and environments (a function, an application or a firewall referenced by deployments) deploys to the deployments that use it. Pass those deployments as `environments`, pass `projectGroups` and `impacted` as `[]`, and set `target-label="Deployment"` with a `target-hint` that says where the version goes live: the Project and Projects impacted sections disappear and the choice cards list the deployments. `submit` carries `projectMode: 'existing'`, an empty `projectId` and the picked deployment in `environment`. ResourceDeployments shows it.

### Multi-target handoff

A deploy whose environment goes live through several Deployment Settings, each settling on its own, hands its run to `create/create-deploy-progress-dialog`. Pass the chosen environment's settings as `targets` (`DeployDrawerTarget`: `id`, `name`, `environments`); with two or more, Deploy emits `submit` and then `handoff` with those targets, and closes. The page opens the progress dialog on them: `:items="targets"` (each starts Queued), `:statuses` and `:messages` keyed by target id as the deploy reports, `v-model:open` set on `handoff`. The run reports through the progress dialog's one entry in the package run store (`@aziontech/ui/use-async-run`), so the page starts no run of its own for a handed-off deploy; a single-target deploy keeps the drawer's run toast. `azion-ui add` copies one block, so add both and wire them in the page; the drawer's ProgressHandoff variant shows the drawer side and the progress dialog's Handoff variant the dialog side. Filling the dialog's `actions` slot replaces its own Show progress button, so put one back beside the drawer once a deploy is handed off: closing the dialog never stops the run, and Show progress reopens it.

When the page already has its own Deploy button (a version page header, a save bar's Deploy), set `:trigger="false"` and open the drawer with `v-model:open`.

Every prop, event and type, with the go-live code: [create-deploy-drawer/api.md](create-deploy-drawer/api.md#data).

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
- When the targets fail to load, replace the sections with one danger `Alert` saying what failed and an outlined Try again; Deploy stays disabled.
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

In full on the API page: [create-deploy-drawer/api.md](create-deploy-drawer/api.md#copy).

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

- Service: a service deploying environment first (the records passed in); Resources, Project with the last used project, Environment and Projects impacted, and the footer counting the one version change that goes live in Production.
- Building: no pinned version (`build` is set); titled Build and deployment with a Building row in place of Resources, the other sections faded and inert, Deploy disabled.
- ServiceProjectFirst: the project-first flow, its own file (`parts/bound-project-card.vue` for the project); Resources, the Project card with the last used project and a Change popover, then every environment.
- Project: deploying a project; its service and storage in Resources, Production and Preview, and a warning about other projects that share its storefront settings.
- Environment: a locked Strict environment, an Also deploys tag, the replace and multi-environment `Alert`s, Projects impacted grouped per environment and reloaded on switch; the run ends in a success toast with Edit and Redeploy.
- Loading: the resources and environments resolving (`loading` on the Service drawer; this variant shows the project drawer); `Skeleton` blocks under the Resources and Environment titles, an `aria-busy` region with a status line, Deploy disabled.
- LoadError: the deploy targets failed to load (`error` on the Service drawer, with `retry`; this variant shows the project drawer); a danger `Alert` with Try again, which reloads them as Skeletons, and Deploy disabled.
- NoEnvironment: nothing bound and no environment; a one-line empty Resources card, an `EmptyState` with Add environment, and Deploy disabled with the reason in the footer.
- ResourceDeployments: in preview, a resource deployed to the deployments that use it; `target-label="Deployment"`, two deployments as the choices, no Project and no Projects impacted.
- ProgressHandoff: in preview, Production goes live through three Deployment Settings, so Deploy emits `submit` and `handoff` and closes; the progress dialog's Handoff variant shows what the page opens next. Preview has one, so it reports through the run toast.
- Dependencies: the open Dependencies disclosure with a Shared dependency, a not-versioned integration and a dependency with no ready version that blocks Deploy; changing the service version reloads the list. The first run fails and its toast offers Edit and Redeploy; Redeploy succeeds.

## Related

- `create/create-drawer`: the drawer that creates items rather than deploying.
- `create/create-deploy-progress-dialog`: where a multi-target deploy goes after `handoff`.
- `detail/detail-deployment-logs`: the run a deploy streams once it starts, and its logs after it ran.
- `state/state-async-submit`: the toast and outcome rule every deploy started here follows.
- `detail/detail-version`: what a version contains before it is deployed.
- `create/create-resource-picker`: the Existing or New pattern the Project section follows.
- `SettingsGroup`: the band each section uses; see `skills/azion-ui-create-surface` for the drawer commit model.

## Variants

- `Service` — primary (the files below)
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

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-deploy-drawer`, or read every file on [create-deploy-drawer/code.md](create-deploy-drawer/code.md).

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
