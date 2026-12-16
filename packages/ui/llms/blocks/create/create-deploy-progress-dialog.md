# CreateDeployProgressDialog (`create/create-deploy-progress-dialog`)

> The modal progress of one deploy that sends several Deployment Settings live, each on its own, and the drop-to-deploy confirm that starts it. The `Dialog` is titled Deploying… 2 of 5 done while it runs, can be hidden at any time (Hide while running, Close once settled; the toast keeps reporting and Show progress reopens it); under the title the tally says how many succeeded and failed and that the ones that succeeded stay live. A `Progress` bar and Deploying <name> track the run, a `ToggleGroup` filters All, Remaining, Failed and Done with their counts, and each row names the settings and the environments and projects it reaches, with a `StatusIndicator` whose dot turns to a spinner while it deploys and an `OutcomeIcon` once it settles. When the run settles the header gains a large `OutcomeIcon` and the outcome reports through one toast of the package run store (`@aziontech/ui/use-async-run`) with Edit and Redeploy, as every async action does, raised only while the dialog is hidden and kept after the page unmounts so it never covers the dialog's footer; a failed row says why and the footer offers Retry failed. The toast stays the standard for deploys: this dialog is only for the drop-to-deploy and multi-settings path. Built from `Dialog`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Progress`, `ToggleGroup`, `StatusIndicator`, `Tag`, `OutcomeIcon`, `Button`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. The page behind it is a page body for ConsoleLayout.

- Surface: app
- Source: `blocks/create/create-deploy-progress-dialog/create-deploy-progress-dialog.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-deploy-progress-dialog")`
- Components: [Button](../../components/button.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [EmptyState](../../components/empty-state.md), [FileSize](../../components/file-size.md), [Item](../../components/item.md), [OutcomeIcon](../../components/outcome-icon.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Progress](../../components/progress.md), [StatusIndicator](../../components/status-indicator.md), [Tag](../../components/tag.md), [ToggleGroup](../../components/toggle-group.md), `use-announcer`, `use-async-run`, `use-locale`
- Skills: `azion-ui-states`, `azion-ui-errors`, `azion-ui-microcopy`

## Asked as

deploy progress; deploy progress dialog; drop to deploy; deploy a folder; multi deploy progress; progresso do deploy; arrastar e implantar; progreso del despliegue

The modal progress of one deploy that sends several Deployment Settings live, each on its own, and the drop-to-deploy confirm that starts it. The user dropped a folder (or started a deploy whose environment deploys through several Deployment Settings) and wants to see each one go live, know which failed and why, and retry only those. The page behind the dialog is a page body for `ConsoleLayout` (the layout owns the rail, the header and the `main`); the dialog teleports over it.

**The toast stays the standard.** Every deploy reports through one toast with Edit and Redeploy (`state/state-async-submit`). This dialog is only for the drop-to-deploy path and for a deploy that fans out to several Deployment Settings; even there the outcome still reaches the user through the toast, so they can close the dialog and leave.

## When to use

- A folder dropped on a service deploys straight to an environment.
- One deploy sends several Deployment Settings live that can succeed or fail independently.

## When not to use

- A deploy of one service or project: use `create/create-deploy-drawer`, which closes and reports through the toast.
- A deploy with build steps and logs: use `detail/detail-deployment-logs`.
- Reviewing what a multi-resource release reaches before it runs: use `create/create-release-impact`.

## Building blocks

### A. Drop confirm — `Dialog`, `PanelHeader`, `DialogTitle`, `DialogDescription`, `Tag`, `PanelFooter`, `Button` (required on the drop path)

Titled "New production deployment" (the environment in lower case), with the dialog's own close button in the header. The service name with the environment as a secondary `Tag`, one sentence on what the files replace and how many Deployment Settings the environment deploys with, then the dropped folder: its file count and total size, and a scrollable list (focusable, named "Dropped files") of the first 100 paths in code type with their sizes, and an "and N more" line for the rest. Sizes go through `Intl.NumberFormat` with `style: 'unit'`. The footer has Cancel (transparent) and "Deploy to production" (primary).

### B. Progress frame — `Dialog`, `DialogContent`, `PanelHeader`, `DialogTitle`, `DialogDescription`, `OutcomeIcon` (required)

`size="medium"` and always `dismissible`: the run keeps going in the background, and the toast reports it once the dialog is hidden. The title counts: "Deploying… 2 of 5 done" while running (the settled count, never the position of the one in progress), "Deployed 5 Deployment Settings" or "Deployed 4 of 5 Deployment Settings" once settled. The description is the tally and, while running or after a failure, the rule that the ones that succeeded stay live; a run where every deploy succeeded just says they are all live. Once settled a large `OutcomeIcon` stands before the title: success when all deployed, warning when some failed.

### C. Progress — `PanelBody`, `Progress` (required)

The share of settled settings while the run goes on, named "Deploy progress", with "Deploying <name>" under it while one runs. Once settled the bar shows the share that succeeded, so a partial failure never reads as a full, successful bar.

### D. Filter — `ToggleGroup` (required)

Small, named "Filter deploys by status": All, Remaining n (deploying and queued), Failed n, Done n. It shows while the run goes on and after a failure; a run where everything succeeded has nothing to filter, so it hides. An empty filter shows a small `EmptyState` ("Nothing failed.").

### E. Rows — `Item`, `OutcomeIcon`, `StatusIndicator`, `EmptyState` (required)

An `Item.List` with one small `Item variant="outline"` per Deployment Setting: its name, the environments and projects it reaches, and, when it failed, the reason in danger text. A queued or running row leads with the settings glyph; a settled row leads with a small `OutcomeIcon`. On the end side a `StatusIndicator`: Queued, Deploying (its dot turns to a spinner), Done, Failed.

### F. Footer — `PanelFooter`, `Button` (required)

Retry failed appears only when the run settled with failures, as a secondary button (never primary: a failure carries no orange button) after an outlined Close, so the footer ends on the action like every other footer of the block; otherwise the primary button reads Hide while the run goes on and Close once it settled; both close the dialog, and Show progress reopens it.

### Outcome toast — through `toast`

The run lives in the package run store (`@aziontech/ui/use-async-run`) under one id, so it keeps reporting after the page unmounts. Its toast shows only while the dialog is hidden, so it never covers the dialog's own footer: the block starts the run in the store (`startRun`) as soon as a row leaves the queue, with `reportsInline` true while the dialog is open, so the loading toast ("It keeps running if you leave.") shows only while the dialog is hidden, and when the rows settle `settleRun` turns it into the success toast or the permanent failure toast (`closable`) with exactly **Edit** and **Redeploy**. Opening the dialog dismisses the progress toast and hiding it raises it again, and a run that settles while the dialog is open (`reportsInline`) already showed its outcome there, so closing it raises no toast. Leaving the page never dismisses the run's toast. Edit reopens the dialog on the failed rows; Redeploy emits `redeploy` so the page runs every setting again. Never View deployments. This page body raises its toasts only through the run store and `toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes the run through props and emits every action; it runs no deploy and fakes no progress. `DeployProgressDialogItem` and `DeployProgressDialogProps` are exported from `create-deploy-progress-dialog.vue`, and `sample.ts` holds the sample runs (`sampleRunningItems` renders when `items` is left out; `sampleDeployedItems` and `samplePartialItems` are what the variants pass). The page updates each row's `status` as the deploy reports it; the title, the bar, the filter counts and the toast follow from the rows.

| Prop           | Type                                         | What it does                                                                                                                             |
| -------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `DeployProgressDialogTarget[]`               | Every Deployment Setting of the run with its `status` (queued, deploying, done, failed; queued when left out) and the failure `message`. |
| `statuses`     | `Record<string, DeployProgressDialogStatus>` | The status per item id; it wins over the item's own, so the targets a drawer handed off pass unchanged.                                  |
| `messages`     | `Record<string, string>`                     | The failure reason per item id; it wins over the item's own.                                                                             |
| `resourceName` | `string`                                     | The resource being deployed, the page heading and the toast description.                                                                 |
| `v-model:open` | `boolean`                                    | Whether the dialog shows; `true` by default, Hide and Close set it to `false`.                                                           |

| Event      | Payload          | When                                                       |
| ---------- | ---------------- | ---------------------------------------------------------- |
| `retry`    | `(event, items)` | Retry failed; `items` are the failed rows to deploy again. |
| `redeploy` | `(event)`        | Redeploy in the outcome toast; deploy every setting again. |

| Slot      | What it holds                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------- |
| `actions` | The page actions under the heading; left empty, Show progress. Drop puts Deploy a folder there instead. |

A run whose rows are all queued has not started: the block raises no toast for it. Drop renders the block with its two Deployment Settings queued, opens its own confirm beside it, and on Deploy to production opens the progress dialog and moves the rows through the run.

To go live, render the block from a page that owns the deploy and pass its rows as they change:

```vue
<script setup lang="ts">
  import CreateDeployProgressDialog from './create-deploy-progress-dialog.vue'

  const { settings, retry, redeploy } = useDeployment(deploymentId)
</script>

<template>
  <CreateDeployProgressDialog
    :items="settings"
    resource-name="web-app"
    @retry="(event, failed) => retry(failed)"
    @redeploy="redeploy"
  />
</template>
```

From `create/create-deploy-drawer`, a deploy with two or more `targets` emits `handoff` (event, targets) and closes: pass those targets as `items` as they are, open the dialog, and report each one's progress through `statuses` and `messages`. The page starts no run toast of its own for it, since this block's run store entry reports it. The Handoff variant shows this side of it (the targets as the drawer emits them, each reported through `statuses`), and the drawer's ProgressHandoff variant the other (Deploy emits `handoff` when the environment has two or more Deployment Settings). A block copies only its own files, so the page that renders both wires the event to the dialog. A page that puts the drawer in the `actions` slot keeps an outline Show progress button beside it (shown once a deploy is handed off), since the slot replaces the default one and the dialog must stay reopenable while the run goes on.

`useDeployment` is the app's own module-scope deploy state (rows by id, `retry`, `redeploy`); the block reports it through the package run store. Then delete `sample.ts` and its import.

## Do

- Let each Deployment Setting settle on its own and keep the ones that succeeded live.
- Say why a row failed on the row itself.
- Offer Retry failed for the failed rows only.
- Report the run through the toast while the dialog is hidden, so the user can hide it and leave; never raise the toast over the open dialog.

## Don't

- Don't use this dialog for a single deploy; the toast is enough.
- Don't trap the user in the dialog while the run goes on; let them hide it (the toast keeps reporting) and reopen it with Show progress.
- Don't roll back the settings that succeeded because another failed.

## Copy

- **Translate or reword through `labels`:** every string lives in `deploy-progress-dialog-copy.ts` (the toast's Edit and Redeploy come from the package catalog of `use-async-run`); pass `labels` with any key (`{ retryFailed: 'Tentar de novo as que falharam' }`) to replace it.
- **Drop:** "New production deployment", "Dropped files", "Deploy to production".
- **Title:** "Deploying… 2 of 5 done", "Deployed 5 Deployment Settings", "Deployed 4 of 5 Deployment Settings".
- **Tally:** "4 succeeded, 1 failed. Each Deployment Setting deploys on its own, and the ones that succeeded stay live."
- **Status:** Queued, Deploying, Done, Failed. **Actions:** Retry failed, Hide (while running), Close.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, the progressive verb with `…`.

## Accessibility

- The dialog traps focus and is named by its title and described by the tally.
- The `Progress` bar is named; the outcome is announced once through the page announcer (`useAnnouncer`) when the run settles.
- `OutcomeIcon` names its outcome; the `StatusIndicator` gives the state in words, glyphs are `aria-hidden`.
- The dropped files list is a focusable scroll region with an `aria-label`; paths are `dir="ltr"`.
- Keyboard: `Esc` hides the dialog like Hide, and the run keeps going. The dialog holds no form, so Hide, Retry failed and Redeploy carry no shortcut and no `Kbd` keycap (rule `azion-ui-keyboard`, R1-GKBD-2).
- Motion: the marks honour reduced motion and the Deploying spinner stops under it.

## States

- Running: `items` has two settled, one deploying and two queued; it advances as the page updates their `status`.
- Drop: the confirm that starts a drop-to-deploy run.
- PartialError: `items` settled with one failed row and its `message`; Retry failed. The dialog shows the outcome, so no toast covers it; the error toast appears only for a run that settles while the dialog is hidden.
- Success: every row in `items` is done; the dialog shows the outcome, and the success toast appears only for a run that settles while the dialog is hidden.
- Handoff: in preview, the three targets `create/create-deploy-drawer` handed off, with no status of their own; the page reports each through `statuses` and `messages`, the last fails on the first run and Retry failed sends it again.

## Related

- `state/state-async-submit`: the toast rule this block follows.
- `create/create-deploy-drawer`: the standard way to deploy; its `handoff` opens this dialog for a multi-target deploy.
- `create/create-release-impact`: what a release reaches, before it runs.
- `OutcomeIcon`: the settled mark.

## Variants

- `Running` — primary (the files below)
- `Drop` — The drop-to-deploy confirm: New production deployment, the service with a Production `Tag`, what the files replace, and the dropped folder with its file count, total size and a scrollable list of up to 100 paths (an 'and N more' line counts the rest) with sizes formatted by `Intl.NumberFormat`. Cancel closes; Deploy to production opens the progress dialog and starts the run.
- `PartialError` — Settled with one failure: Deployed 4 of 5 Deployment Settings with a warning `OutcomeIcon`, staging-settings marked Failed with the reason, the bar at the 4 of 5 that succeeded, an outlined Close then Retry failed as the main action at the end of the footer, and no toast while the dialog shows the outcome; a run that settles while the dialog is hidden raises an error toast with Edit (reopens the dialog on the failed rows) and Redeploy.
- `Success` — Every Deployment Setting deployed: a large animated success `OutcomeIcon` beside Deployed 5 Deployment Settings, every row Done, no filter (nothing to filter), Close enabled, and no toast while the dialog shows the outcome; a run that settles while the dialog is hidden raises a success toast with Edit and Redeploy.
- `Handoff` — A multi-target deploy handed off by `create/create-deploy-drawer`: the three Deployment Settings arrive as the drawer emits them in `handoff`, with no status of their own, and the page reports each one through `statuses` and `messages`. They deploy one at a time, the last fails on the first run with its reason, and Retry failed sends it again until every row is Done.

Each variant is the same screen in another state: `get_block("create/create-deploy-progress-dialog", { variant })`, or the file under `blocks/create/create-deploy-progress-dialog/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add create/create-deploy-progress-dialog`.

- `blocks/create/create-deploy-progress-dialog/create-deploy-progress-dialog.vue` (`Running`)
- `blocks/create/create-deploy-progress-dialog/sample.ts`
- `blocks/create/create-deploy-progress-dialog/deploy-progress-dialog-copy.ts`
- `blocks/create/create-deploy-progress-dialog/lib/status-meta.ts`
