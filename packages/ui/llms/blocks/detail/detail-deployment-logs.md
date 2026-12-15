# DetailDeploymentLogs (`detail/detail-deployment-logs`)

> The deploy logs of a build or deploy run with known steps, wherever it is shown: `LogViewer.Steps` lists the pipeline as an Accordion of steps, each with its status glyph and the status in words for assistive technology, its title and sentence, its time and its own LogViewer, or every line as one continuous LogViewer in the Complete view, with a flush Progress on the bottom edge while it runs. On its own its toolbar row reports the step count and the step in flight, or the run status, the time and the Phased or Complete switch once it has settled. In a create flow (InCreateFlow) it sits in a Card titled Deployment that opens on a cloning splash (a source tile, a marching dashed connector and a large destination tile) with a Cloning StatusIndicator, and once a run fails the card header carries the view switch and its footer Edit and Redeploy. On a deployment page (DeploymentDetail, DeploymentError, DeploymentQueued) it is the Deployment logs card under a status banner and the Deployment details card. Built from `LogViewer` (`LogViewer.Steps`), `Card`, `StatusIndicator`, `ToggleGroup` and `Button`; the deployment pages add `Tag`, `Alert`, `Accordion`, `Avatar`, `KeyValueList`, `TableCellLink`, `Timestamp`, `DropdownMenu`, `IconButton` and `Tooltip`. The deployment pages are page bodies for ConsoleLayout.

- Surface: app
- Source: `blocks/detail/detail-deployment-logs/detail-deployment-logs.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-deployment-logs")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), `johnSmithAvatar`, `taylorReedAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [DropdownMenu](../../components/dropdown-menu.md), [IconButton](../../components/icon-button.md), [KeyValueList](../../components/key-value-list.md), [LogViewer](../../components/log-viewer.md), [OutcomeIcon](../../components/outcome-icon.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), `TableCellLink`, [Tag](../../components/tag.md), [Timestamp](../../components/timestamp.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-locale`
- Skills: `azion-ui-states`, `azion-ui-errors`, `azion-ui-layout`

## Asked as

deployment logs; deploy logs; build logs; pipeline steps; log viewer; phased logs; logs do deploy; logs de build; etapas do pipeline; deployment progress; creation progress; deployment status; build pipeline; deploy failed; status da implantação; deploy flow; fluxo de deploy; first deploy; primeiro deploy; deployment detail; deployment failed; deployment queued; deployment page; página da implantação; implantação na fila

The user started a deployment and wants to know where it is, whether it went live and, when it did not, exactly which step failed and why. This block shows the pipeline as ordered steps, each with its status, its one-line outcome, its time and its own log output, so the user can follow the run as it streams, then read the full output once it settles. It is the one deploy-log block: the same steps sit in the deploy card of a create flow and on a deployment's own page.

## When to use

- Use detail-deployment-logs wherever a build or deploy run with known steps is shown, in a create flow (InCreateFlow) or on a deployment page.
- Inside the deploy card of a create flow (a template deploy, an import from Git, a provisioning run), from the moment Deploy is pressed until the run finishes or fails.
- On a deployment's own page, under its status banner and Deployment details card (DeploymentDetail, DeploymentError, DeploymentQueued).
- Any build or deploy pipeline with a fixed, known list of steps whose output the user needs to read.

## When not to use

- A run of half a minute or more the user is expected to leave and come back to: use `state/state-async-submit`, which reports the outcome where the user returns (its logs card composes the same `LogViewer.Steps`).
- The outcome once a create flow's run has finished: hand the column to `create/create-deploy-success`; do not keep the finished card as the last screen.
- A dropped folder being uploaded before anything is built: use the Initializing overlay in `state/state-project-intake`.
- The overview of the resource the deployment belongs to: use `detail/detail-resource`.
- One function run with its request path and trace: use `detail/detail-invocations`.
- Events or logs explored over time with filters and a chart: use `view/view-events-explorer`.

## Building blocks

### A. Steps — `LogViewer.Steps` (required)

`LogViewer.Steps` (`@aziontech/ui/log-viewer`, or `@aziontech/ui/log-viewer-steps` on its own) takes the steps in run order, each with its key, title, one sentence of outcome, status (`success`, `running`, `error`, `skipped`, `pending`), time and its own log lines. It draws a single collapsible `Accordion` with the status glyph, a visually hidden status word, the title, the sentence and the time per step, and a borderless `LogViewer` per open step. Only one step is open at a time: unbound, the running step opens, else the failed one; bind `v-model:open-step` to open the last step after a success. A failed step's sentence wraps in full in danger color; pending and skipped titles go muted; the running step's sentence shimmers only when motion is allowed. Put a step's status as a `StatusIndicator` (Failed, Skipped) in the `step-meta` slot and the skipped step's sentence in `step-empty`. Never rebuild this list by hand from `Accordion` and `LogViewer`.

### B. Toolbar row — `LogViewer.Steps` header slot, `StatusIndicator` (required)

The `header` slot starts the toolbar row with a level-2 "Deployment logs" heading (or "Logs" inside a card). While the run goes it holds the step count and the step in flight, computed from the steps, in a `role="status"` region that stays in place once the run settles, with `:view-switch="false"`, `:copyable="false"` and `progress` for the flush progress bar on the bottom edge. Once settled it holds the run status as a `StatusIndicator` (Completed, or "Failed:" and the failed step's title) and the total time, and the built-in Phased or Complete switch (`v-model:view`) ends the row; the Complete view shows every line printed as one `LogViewer`, nothing from steps that never ran.

### C. Load states — `Skeleton`, `Alert` (required)

While `loading` is set, the toolbar row keeps its level-2 heading over `Skeleton` lines in place of the steps; when `error` is set, it holds a danger `Alert` with the message and a Retry `Button` that emits `retry`. The sample steps never show in either state.

## Create-flow card (InCreateFlow, InCreateFlowError)

`Card :padded="false"` at the full width of the flow's column, titled Deployment (Provisioning when the flow provisions rather than deploys). Its header carries the run status opposite the title: a loading `StatusIndicator` with `severity="info"`, Cloning during the splash, then Building (or Creating). The content opens on the cloning splash, which fades in: a small source tile (the Git provider glyph), a dashed connector whose dashes march toward the destination (`animate-flow-dash`, still under `motion-reduce`) and a large destination tile, with one polite live line naming the repository and the scope. Once the first step starts, the content becomes the steps with their controls moved up to the card header: after a failure the header swaps the indicator for the Phased or Complete `ToggleGroup` bound to `v-model:view` (`:view-switch="false"` on the steps) and the footer holds Edit (outlined, back to the form with the values kept) and Redeploy (secondary, never primary on a failure, with its loading state and a Redeploying indicator). Every deploy surface ends a failure with the same two actions (`create/create-deploy-drawer`, `create/create-deploy-progress-dialog`, `state/state-async-submit`, `create/create-release-impact`).

Both create-flow variants compose `parts/create-flow-card.vue`, which reads the phase from the steps and makes each piece optional:

| Prop / model / slot | Type                 | What it does                                                                                                                  |
| ------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `steps`             | `LogViewerStep[]`    | The run's steps. Until one leaves `pending`, the card shows the clone splash, or the pending steps when `cloneStep` is false. |
| `cloneStep`         | `boolean`            | The flow clones a repository first. Defaults to true; false skips the splash and the Cloning status for flows with no clone.  |
| `repository`        | `string`             | The repository on the splash line, as owner and name.                                                                         |
| `destination`       | `string`             | The account the repository is cloned into.                                                                                    |
| `title`             | `string`             | Deployment by default; Provisioning when the flow provisions.                                                                 |
| `runningLabel`      | `string`             | The header status while steps run. Building by default, or Creating.                                                          |
| `footerActions`     | `boolean`            | A failed run ends with Edit and Redeploy. Defaults to true; false leaves the footer out when the page owns those actions.     |
| `editHref`          | `string`             | Where Edit goes. Empty makes Edit a button that emits `edit`.                                                                 |
| `redeploying`       | `boolean`            | Redeploy loads and the header reads Redeploying.                                                                              |
| `v-model:view`      | `LogViewerStepsView` | Phased or Complete, switched from the header once the run settles.                                                            |
| `v-model:open-step` | `string`             | Key of the open step; unbound, the running step, else the failed one.                                                         |
| `#footer`           | `{ failed }`         | Replaces the Edit and Redeploy footer.                                                                                        |
| `@edit`             | `(event)`            | Edit was pressed with no `editHref`.                                                                                          |
| `@redeploy`         | `(event)`            | Redeploy was pressed.                                                                                                         |

## Deployment page (DeploymentDetail, DeploymentError, DeploymentQueued)

A page body for `ConsoleLayout`, with no tabs: a status banner (success; danger with Redeploy; info while queued), the Deployment details card with every fact and its Deployment Settings band, then the Deployment logs card. The logs card header carries the duration or the status and the Phased or Complete switch; the steps drop their own toolbar row and keep the progress bar while a step runs. Visit stays disabled until the deployment is live. The facts of the details card are one `KeyValueList` (three columns), never a hand-made label and value grid. The Created fact is a relative `Timestamp` (`createdOn`, ISO) that opens the exact local and UTC time. Every value that opens a record is a `TableCellLink` led by its resource glyph (Service `az-server`, Resource `az-box`, Storage `az-inbox`, Domains `az-globe` with `copyable`): `--text-default` with no underline at rest, underlined on hover only, never the link colour (LNK-2). The storage version (`storageVersion`, a label and the route to the bucket at that version) follows the bucket as a neutral `Tag` with `az-tag` and `href`, so the version itself opens the bucket at that version. With no steps the card shows a borderless `LogViewer` in its own states, never a hand-made `EmptyState`: `queued` shows its loading state (Waiting for a runner…), otherwise its empty state (No log lines yet.); there is no switch.

The page composes `parts/deployment-page.vue`. Its `target` prop (`DeploymentTarget`, exported from `parts/deployment-details-card.vue`) holds where the run went and what it was built from: the domain Visit opens, the service, resource and bucket links (`to`, an in-app route), the preset and the deployment settings with their fields (a value, or `enabled` for an on or off capability) and the other workloads that share them. The Deployment Settings band is `parts/deployment-settings-band.vue`: the setting name after the deploy glyph (`az az-deploy-pillar`), a Shared Tag and a warning Alert naming the other workloads when it is shared, and every field in a `KeyValueList`, a capability as a small `OutcomeIcon` (success for Enabled, neutral for Disabled) beside the word; reuse it wherever a deployment setting is summarised, so the band reads the same on every screen. It emits `redeploy` `(event)` from the banner's Redeploy and `select` `(event, value)` from the Deployment actions menu (`logs`, `requests`, `redeploy`); the app routes or toasts from there.

The details card links every record it names: the page part takes them as `target` (the domain, the service, the resource, the preset, the bucket and the deployment setting with its fields, each link as `{ label, to }`) and `storageVersion`, and left out they read `sampleDeploymentTarget` and `sampleStorageVersion` from `sample.ts`, console routes (`/services/1784675753`, `/resources/1784552864`, `/object-storage/web-app-assets`, `/settings/build-deployment`) so a copied page never links to nothing. The actions menu (Logs, Requests, Redeploy) goes out as `select (event, value)`.

## Data

The block takes the run through props; it fetches nothing; the deployment page reports Redeploy and its menu through events. `DeploymentLogsStep` and `DeploymentLogsProps` are exported from `detail-deployment-logs.vue`, and `sample.ts` holds the sample runs (running, succeeded, failed) the block renders when `steps` is left out. Running or settled, the outcome, the counts, the open step and each step's `StatusIndicator` all follow from the step statuses.

| Prop / model        | Type                   | What it does                                                                                                                                       |
| ------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `steps`             | `DeploymentLogsStep[]` | The steps in run order, each with its status and lines. A `running` or `pending` step keeps the run in flight; an `error` step is where it failed. |
| `duration`          | `string`               | How long the settled run took, shown as Deployed in or Failed after. Empty shows no time.                                                          |
| `v-model:view`      | `DeploymentLogsView`   | `phased` (one log per step) or `complete` (every line as one log). Starts at `phased`.                                                             |
| `v-model:open-step` | `string`               | Key of the open step. Unbound, the running step opens, else the failed one, else the last.                                                         |
| `loading`           | `boolean`              | The steps are loading: the heading over skeleton lines.                                                                                            |
| `error`             | `string`               | Why the steps could not load: the heading over a danger `Alert` with Retry, which emits `retry`.                                                   |

To go live, pass the steps the deployment API streams and refresh them as lines arrive:

```vue
<script setup lang="ts">
  import DetailDeploymentLogs from './detail-deployment-logs.vue'

  const { data } = useDeploymentRun(deploymentId)
</script>

<template>
  <DetailDeploymentLogs
    :steps="data?.steps ?? []"
    :duration="data?.duration ?? ''"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Show a step's time only once it has run (done, running, failed); a pending or skipped step shows none.
- Open the failed step automatically and mark every step after it Skipped.
- Show copy buttons only once the run has settled.
- In a create flow, open on the cloning splash the moment Deploy is pressed, so the column never goes blank between the form and the first log line, and hand over to `create/create-deploy-success` a beat after the last line prints.
- Inside a card, move the toolbar controls up to the card header.

## Don't

- Don't hand-build the step list from `Accordion`, `LogViewer` and status glyphs; compose `LogViewer.Steps`.
- Don't open several steps at once or auto-expand every step after a success.
- Don't print lines for steps that never ran in the Complete view.
- Don't summarize the error in a vague sentence; the failed step shows the reason in full.
- Don't put the run status in a toast while the user watches it; it belongs in the toolbar row or the card header.
- Don't auto-advance to the success screen after a failure, or add a Cancel to the card while the run goes.

## Copy

- **Translate or reword through `labels`:** every string lives in `deployment-logs-copy.ts`; pass `labels` with any key (`{ title: 'Logs da implantação' }`) to replace it.
- **Header:** "Deployment logs"; inside a card, "Logs" under a card titled "Deployment" or "Provisioning".
- **Running status:** count and step, e.g. "3/8 steps", "Build"; the card indicator a progressive word, e.g. "Cloning", "Building".
- **Run status:** a past-tense word, or the failure and its step, e.g. "Completed", "Failed: Routing rules".
- **Run time:** past tense with the duration, e.g. "Deployed in 42s", "Failed after 42s".
- **Step titles:** a short noun phrase in sentence case, keeping a product name as written, e.g. "Access token", "Install dependencies", "Routing rules"; descriptions state the outcome without a period, e.g. "478 packages installed".
- **Skipped step:** the description is a fragment with a colon, e.g. "Not run: the deployment stopped at Routing rules"; the open step body says it in two sentences, never a dash, e.g. "Never ran. The deployment stopped at Routing rules."
- **Shared deployment setting:** the Tag counts the workloads in words, e.g. "Shared by 3 workloads", never a typed dot; the Alert names the others, e.g. "This setting is shared, so a deploy with it also goes to acme-store and image-optimizer."
- **Splash line:** names source and destination in fragments, e.g. "Cloning acme/web-app to acme".
- Follow `skills/azion-ui-microcopy` and `skills/azion-ui-errors`: say what failed and why, no "please", no exclamation in console copy.

## Accessibility

- Each step is an accordion trigger, a button that announces expanded or collapsed and is reachable by keyboard in run order; opening a step does not move focus.
- Status glyphs are `aria-hidden`; `LogViewer.Steps` gives each step trigger its status as screen-reader text, and the run's `StatusIndicator` gives it in words, so it never depends on color.
- While the run goes, the step count and step in flight sit in one `role="status"` region, so a screen reader hears each step as it starts; new log lines do not announce one by one.
- When the run settles, the same region announces Completed or Failed: <step> (with the run time) as it replaces the count; the region stays in place, only its content changes.
- The progress bar and the view switch carry the accessible names `LogViewer.Steps` gives them; copy buttons announce what they copy.
- The splash tiles and connector are one `aria-hidden` group; its meaning is the visually hidden live line.
- Shimmer, spinner and connector animations stop under `prefers-reduced-motion`.

## States

- Loading: `loading`; the heading over skeleton lines, no sample.
- LoadError: `error`; the heading over a danger `Alert` with Retry, which emits `retry`.
- Running: the run is in flight (a step is `running` or `pending`); the toolbar shows 3/8 steps and Build, Build is open with the spinner and the progress bar runs along the bottom.
- Success: every step checked (every `steps` status is `success`, `duration` set), the last one open, a Completed `StatusIndicator` with Deployed in 42s and the view switch, copy on every step log.
- Error: a step has status `error`; the Routing rules step is open on its error output with a Failed `StatusIndicator`, the steps after it read Skipped and the toolbar names the failed step.
- ContinuousLog: a finished run in the Complete view (`view` is `complete`), every line as one `LogViewer` with its copy button.
- ContinuousLogError: the failed run in the Complete view (`view` is `complete`), the lines up to the error and nothing from the skipped steps.
- InCreateFlow: Deploy was just pressed in a create flow; the Deployment card with a Cloning indicator on the cloning splash.
- InCreateFlowError: the create-flow card after a failure, the switch in the header, the failed step open and Edit and Redeploy in the footer.
- DeploymentDetail: a deployment that went live, the success banner, the Deployment details card and the Deployment logs card.
- DeploymentError: a deployment the rules rejected, the danger banner with Redeploy, Visit disabled and the logs open on the failed step.
- DeploymentQueued: a deployment waiting for a runner, the info banner, Visit disabled, Queued in the details and the logs header, and the log's own loading state (Waiting for a runner…) in the logs card.

## Related

- `create/create-deploy-template`: the template flow that streams the create-flow card after Deploy.
- `create/create-deploy-success`: where a create flow lands once the run goes live.
- `state/state-async-submit`: a long run the user leaves and comes back to, with the same steps in its logs card.
- `detail/detail-resource`: the overview of the resource a deployment belongs to; its Deployments tab links here.
- `LogViewer`: `LogViewer.Steps` draws the steps; see `skills/azion-ui-states` for the running and failed states.

## Variants

- `Running` — primary (the files below)
- `Success` — A run that went live: every step checked, the last one open, a Completed StatusIndicator with Deployed in 42s and the view switch in the Logs row, and copy on every step log.
- `Error` — A run whose routing rules were rejected: that step is open on its error output with a Failed StatusIndicator and the reason in full, the steps behind it read Skipped, and the Logs row names the failed step beside the view switch.
- `ContinuousLog` — The Complete view of a finished run: every line the pipeline printed as one continuous LogViewer with its copy button.
- `ContinuousLogError` — The Complete view of the failed run: the lines up to the error, as one LogViewer, nothing from the steps that never ran.
- `InCreateFlow` — Deploy was just pressed in a create flow: the Deployment Card with a Cloning StatusIndicator in its header, opening on the cloning splash (the Git provider tile, a dashed connector marching toward a large destination tile, still under reduced motion) with one polite screen-reader line naming the repository and the scope; the steps replace the splash as the first one starts.
- `InCreateFlowError` — The create-flow card after the routing rules were rejected: the Deployment header swaps the status for the Phased or Complete switch, the Logs row names the failed step, that step is open on its error output with a Failed StatusIndicator, the steps behind it read Skipped, and the card footer offers Edit (back to the form, values kept) and Redeploy.
- `DeploymentDetail` — A deployment that went live: the success banner, the Deployment details card with every fact and its Deployment Settings band for Default, and the Deployment logs card with the run duration and the Phased or Complete switch over the steps.
- `DeploymentError` — A deployment the rules rejected: the danger banner with Redeploy, Visit disabled until the deployment is live, and the Deployment logs card with the Error status, open on the failed step with the rest skipped.
- `DeploymentQueued` — A deployment waiting for a runner: the info banner, Visit disabled until the deployment is live, the Deployment details card with Queued as its status and Not started as its duration, and the Deployment logs card with a Queued `StatusIndicator` in its header and the `LogViewer` loading state (Waiting for a runner…) in place of the steps, with no Phased or Complete switch.
- `Loading` — The steps are loading: the Deployment logs heading over skeleton lines; the sample run never shows.
- `LoadError` — The steps could not load: the Deployment logs heading over a danger Alert with Retry, which emits retry.

Each variant is the same screen in another state: `get_block("detail/detail-deployment-logs", { variant })`, or the file under `blocks/detail/detail-deployment-logs/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add detail/detail-deployment-logs`.

- `blocks/detail/detail-deployment-logs/detail-deployment-logs.vue` (`Running`)
- `blocks/detail/detail-deployment-logs/sample.ts`
- `blocks/detail/detail-deployment-logs/deployment-logs-copy.ts`
- `blocks/detail/detail-deployment-logs/parts/cloning-wire.vue`
- `blocks/detail/detail-deployment-logs/parts/create-flow-card.vue`
- `blocks/detail/detail-deployment-logs/parts/deployment-details-card.vue`
- `blocks/detail/detail-deployment-logs/parts/deployment-logs-card.vue`
- `blocks/detail/detail-deployment-logs/parts/deployment-page.vue`
- `blocks/detail/detail-deployment-logs/parts/deployment-settings-band.vue`
