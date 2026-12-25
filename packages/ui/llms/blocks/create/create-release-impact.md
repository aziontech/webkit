# CreateReleaseImpact (`create/create-release-impact`)

> The Review and deploy page of a release that carries several resources at once. The left column holds one `Card` per resource: its type and icon, a Required or Read-only `Tag` or an include `Switch` named by a `Tooltip`, the resource and a version `Select` that tracks the latest Ready version or pins one (each with a Current `Tag` and its age), an invalid line and Build a version when nothing is Ready, and a Dependencies box whose `Accordion` groups modules and integrations with counts, a Shared `Tag` with the resources that also reference it and one info `Alert` saying a shared dependency deploys at one version. The right column is the sticky Impact `Card`: a `ToggleGroup` switches a Tree (Deployment Settings, their environments and the projects they publish to, with rails and counts) and a Flow (the same as left-to-right cards), and its footer sums up what the release reaches. A sticky footer holds the hint, Cancel and Deploy release, which asks in a `ConfirmDialog` and then runs as an async action: a Deploying release… toast from the package run store (`@aziontech/ui/use-async-run`) follows the run; while the page is on screen it shows the outcome `Alert` with Edit and Redeploy instead of an outcome toast, so no toast covers the bar, and once the user has left the store raises the outcome toast. On a phone the hint hides and Cancel and Deploy release share one row. A ChooseSettings step before it picks the Deployment Settings the release deploys with, as grouped `Field` checkbox choice cards with search, Select all and Clear; given `resourceOptions`, a Resource `Select` heads the review. Built from `Card`, `Tag`, `Switch`, `Tooltip`, `Field`, `Select`, `Checkbox`, `Input`, `Badge`, `Accordion`, `Alert`, `StatusIndicator`, `ToggleGroup`, `Skeleton`, `Spinner`, `Button`, `ConfirmDialog`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body.

- Surface: app
- Source: `blocks/create/create-release-impact/create-release-impact.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-release-impact")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Badge](../../components/badge.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [ConfirmDialog](../../components/confirm-dialog.md), [Field](../../components/field.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [OverflowCount](../../components/overflow-count.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-async-run`, `use-locale`, `use-shortcuts`
- Skills: `azion-ui-create-surface`, `azion-ui-form`, `azion-ui-states`, `azion-ui-errors`

## Asked as

release impact; review and deploy; release composer; what a deploy changes; dependency versions; deployment impact; impacto do release; revisar e implantar; impacto del despliegue; pick the resource to release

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

- A. Page heading — `PageHeader` (required)
- B. Outcome — `Alert`, `Button` (required after a run)
- C. Resource cards — `Card`, `Switch`, `Tag`, `Tooltip` (required)
- D. Resource and version — `KeyValueList`, `Field`, `Select`, `Tag` (required)
- E. Dependencies — `Badge`, `Accordion`, `Alert`, `Tag`, `Tooltip`, `Select` (required when a resource references others)
- F. Impact — `Card`, `ToggleGroup`, `Spinner`, `Skeleton`, `Alert`, `Button` (required)
- G. Footer and commit — `SaveBar`, `Button`, `ConfirmDialog` (required)
- Before the review: choosing the Deployment Settings
- H. Shortcut keycap — `Kbd` (optional)

What each part takes: [create-release-impact/api.md](create-release-impact/api.md#building-blocks).

## Data

The block takes the release and its impact through props and emits every action; it fetches nothing and runs no deploy of its own. `ReleaseImpactResource`, `ReleaseImpactSettings` and `ReleaseImpactProps` (with the version, dependency, environment and project types) are exported from `create-release-impact.vue`, and `sample.ts` holds the sample resources and Deployment Settings the block renders when `resources` or `impact` is left out (the impact sample never renders while `loading` or `error` is set). The switches and version selects edit a local copy of `resources`; `deploy` carries the included resources at the versions picked.

Prop: `resources`, `impact`, `loading`, `error`, `truncated`, `deploying`, `deployed`, `deployError`, `failedResource`, `failedReason`, `cancelHref`, `resourceOptions`, `v-model:resource`.

Event: `deploy`, `retry`, `edit`, `cancel`.

`parts/choose-settings-page.vue` (the ChooseSettings step) takes `cancelHref` too and emits `cancel` with `(event)` and `continue` with `(event, settingIds)`, the ids of the selected Deployment Settings.

Every prop, event and type, with the go-live code: [create-release-impact/api.md](create-release-impact/api.md#data).

## Do

- Show every resource and dependency with the version that goes out, including the ones the user did not touch.
- Say what tracking the latest Ready version resolves to now.
- Block Deploy release only for something the user can fix here, and say what it is in the footer.
- Keep Deploy possible when the impact cannot be computed; say the impact is unknown.
- Report the outcome in the page `Alert` with Edit and Redeploy while the page is on screen, and let the run store raise the outcome toast once the user has left; never dismiss the run's toast on unmount.

## Don't

- Don't hide shared dependencies; changing one changes it everywhere in the release.
- Don't confirm twice: the page is the review, the `ConfirmDialog` is the only step before the run. Deploying one service or one project is `create/create-deploy-drawer`, which confirms nothing after Deploy; this page is only for a release of several resources.
- Don't keep the user on the page while it runs; the run reports wherever they are.
- Don't draw the Flow view with `FlowDiagram` until its list semantics pass axe.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/release-impact-copy.ts`; pass `labels` with any key (`{ deployRelease: 'Implantar release' }`) to replace it.
- **Title:** "Review and deploy". **Commit:** "Deploy release"; in progress "Deploying…".
- **Confirmation:** "Deploy this release?" and one sentence with the resources, versions and reach. While the impact is computing, or when it could not be read, the sentence says so and names no count; a truncated list says "at least 3 projects".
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
- The Impact region is `aria-busy` while loading and announces it once through the page announcer (`useAnnouncer`).
- In ChooseSettings each group is a `role="group"` named by its heading, each choice card is a `label` around its `Checkbox`, a change of the selected count is announced through the page announcer, and a loading workloads count is read as text rather than a bare `Skeleton`.
- The `ConfirmDialog` traps focus and returns it to Deploy release.
- `⌘ Enter` (`Ctrl Enter` off Apple) opens the deploy confirmation, the same as Deploy release, and does nothing while the release can't be deployed; the release is only deployed from the confirmation. Deploy release carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- ChooseSettings: the step before the review; grouped checkbox choice cards with search, Select all and Clear, a loading workloads count, an inactive setting with its activate link, and Continue disabled until one is selected.
- Ready: `resources` all have a version and `impact` is computed; Tree view.
- Loading: `loading` is set while the impact is computed.
- Unavailable: `error` says the impact could not be read; Try again emits `retry`, and a truncated answer sets `truncated`.
- MissingVersion: a resource in `resources` has no `versions`, which blocks the deploy.
- Error: `deployError` says the last run was refused; the danger page `Alert` announces it with Edit and Redeploy, and no toast covers the bar. With `failedResource` the refused card's Version field shows `failedReason` under it, and Edit moves focus to that field.
- PickResource: `resourceOptions` given, so a Resource `Select` sits under the page heading with web-app picked; it is bound with `v-model:resource` and locked while the release deploys. The picker and this state are preview (new in 6.0): their API may change in a minor release.

## Related

- `create/create-deploy-drawer`: deploying one service or project.
- `create/create-deploy-progress-dialog`: several Deployment Settings activating after the deploy.
- `state/state-async-submit`: the toast rule every deploy follows.
- `detail/detail-version`: one version, its history and revert.

## Variants

- `Ready` — primary (the files below)
- `ChooseSettings` — The step before Review and deploy that picks the Deployment Settings the release deploys with: a search over every setting, the count selected with Select all and Clear, then Field checkbox choice cards grouped as Your Deployment Settings and Managed, each with its policy line, a Shared or Managed `Tag`, up to three environment `Tag`s and a +N `Tag` whose `Tooltip` names the rest, and the workloads it affects (a `Skeleton` while that count loads). An inactive setting sits in its own group as a dashed note with the link that activates it, a search with no match offers Clear search, and Continue stays disabled until one setting is selected, then emits `continue` with the selected ids.
- `Loading` — The impact is being computed: the Impact card shows Computing impact… with a `Spinner` and three `Skeleton` lines, is `aria-busy`, announces it through a status line, hides the view switch and the summary, and the footer says Computing impact… beside Deploy release.
- `Unavailable` — The projects behind the Deployment Settings could not be read: a warning `Alert` says the impact is unknown and that the release can still deploy, the count of settings selected and Try again. Try again emits `retry`; a list that comes back truncated (`truncated`) shows its own warning above the tree.
- `MissingVersion` — edge-policy has no Ready version: its version `Select` is disabled and invalid with the reason under it, Build a version links to its versions, and Deploy release stays disabled with the reason in the footer. Switching edge-policy off the release clears the blocker.
- `Error` — The last run failed: no toast covers the bar; the danger `Alert` at the top says edge-policy was refused and nothing changed in traffic, with Edit (back to the resources) and Redeploy. Redeploy emits `deploy` again; the parent sets `deploying` and the toast follows the run.
- `PickResource` — Preview. The same page with `resourceOptions` given: a Resource `Select` under the page heading names the resource the release starts from (web-app picked, bound with `v-model:resource`), locked while the release deploys.

Each variant is the same screen in another state: `get_block("create/create-release-impact", { variant })`, or the file under `blocks/create/create-release-impact/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-release-impact`, or read every file on [create-release-impact/code.md](create-release-impact/code.md).

- `blocks/create/create-release-impact/create-release-impact.vue` (`Ready`)
- `blocks/create/create-release-impact/sample.ts`
- `blocks/create/create-release-impact/lib/release-impact.ts`
- `blocks/create/create-release-impact/lib/release-impact-copy.ts`
- `blocks/create/create-release-impact/parts/release-impact-panel.vue`
- `blocks/create/create-release-impact/parts/release-resource-card.vue`
- `blocks/create/create-release-impact/types.ts`
- `blocks/create/create-release-impact/parts/outcome-actions.vue`
- `blocks/create/create-release-impact/parts/resource-picker.vue`
- `blocks/create/create-release-impact/composables/use-release-run.ts`
