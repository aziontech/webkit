# DetailDeploymentLogs API (`detail/detail-deployment-logs`)

> The sections of [DetailDeploymentLogs](../detail-deployment-logs.md) this page holds in full: Building blocks, Copy, Variants.

## Building blocks

### A. Steps — `LogViewer.Steps` (required)

`LogViewer.Steps` (`@aziontech/ui/log-viewer`, or `@aziontech/ui/log-viewer-steps` on its own) takes the steps in run order, each with its key, title, one sentence of outcome, status (`success`, `running`, `error`, `skipped`, `pending`), time and its own log lines. It draws a single collapsible `Accordion` with the status glyph, a visually hidden status word, the title and the time on one line per step, and inside the open step the sentence over a borderless `LogViewer`. Only one step is open at a time: unbound, the running step opens, else the failed one; bind `v-model:open-step` to open the last step after a success. The sentence shows in full, in danger color on a failed step; pending and skipped titles go muted; the running step's sentence shimmers only when motion is allowed. Put a step's status as a `StatusIndicator` (Failed, Skipped) in the `step-meta` slot, beside the sentence, and the skipped step's sentence in `step-empty`. Never rebuild this list by hand from `Accordion` and `LogViewer`.

### B. Toolbar row — `LogViewer.Steps` header slot, `StatusIndicator` (required)

The `header` slot starts the toolbar row with a level-2 "Deployment logs" heading (or "Logs" inside a card). While the run goes it holds the step count and the step in flight, computed from the steps, in a `role="status"` region that stays in place once the run settles, with `:view-switch="false"`, `:copyable="false"` and `progress` for the flush progress bar on the bottom edge. Once settled it holds the run status as a `StatusIndicator` (Completed, or "Failed:" and the failed step's title) and the total time, and the built-in Phased or Complete switch (`v-model:view`) ends the row; the Complete view shows every line printed as one `LogViewer`, nothing from steps that never ran.

### C. Load states — `Skeleton`, `Alert` (required)

While `loading` is set, the toolbar row keeps its level-2 heading over `Skeleton` lines in place of the steps; when `error` is set, it holds a danger `Alert` with the message and a Try again `Button` that emits `retry`. With no steps and neither state, the row sits over an empty `LogViewer` that says No log lines yet.

## Copy

- **Translate or reword through `labels`:** every string lives in `deployment-logs-copy.ts`; pass `labels` with any key (`{ title: 'Logs da implantação' }`) to replace it.
- **Header:** "Deployment logs"; inside a card, "Logs" under a card titled "Deployment" or "Provisioning".
- **Running status:** count and step, e.g. "3/8 steps", "Build"; the card indicator a progressive word, e.g. "Cloning", "Building".
- **Run status:** a past-tense word, or the failure and its step, e.g. "Completed", "Failed: Routing rules".
- **Run time:** past tense with the duration, e.g. "Deployed in 42s", "Failed after 42s".
- **Step titles:** a short noun phrase in sentence case, keeping a product name as written, e.g. "Access token", "Install dependencies", "Routing rules"; descriptions state the outcome without a period, e.g. "478 packages installed".
- **Skipped step:** the description is a fragment with a colon, e.g. "Not run: the deployment stopped at Routing rules"; the open step body says it in two sentences, never a dash, e.g. "Never ran. The deployment stopped at Routing rules."
- **Shared deployment setting:** the Tag counts the workloads in words, e.g. "Shared by 3 Workloads", never a typed dot; the Alert names the others, e.g. "This setting is shared, so a deploy with it also goes to acme-store and image-optimizer."
- **Splash line:** names source and destination in fragments, e.g. "Cloning acme/web-app to acme".
- Follow `skills/azion-ui-microcopy` and `skills/azion-ui-errors`: say what failed and why, no "please", no exclamation in console copy.

## Variants

- `Running` — primary (the files of the block page)
- `Success` — A run that went live. Use it when every step has finished.
- `Error` — A run that failed, open on the failed step. Use it when a step has an error, so the user reads why.
- `ContinuousLog` — The Complete view: every line as one log. Use it when the user reads or copies the whole output, of a finished or a failed run.
- `InCreateFlow` — The create flow card on its cloning splash. Use it from the moment Deploy is pressed.
- `InCreateFlowError` — The create flow card after a failure, with Edit and Redeploy. Use it when the run of a create flow fails.
- `DeploymentDetail` — The page of a deployment that serves traffic. Use it when the user opens a finished deployment.
- `DeploymentError` — The page of a deployment that failed, with Redeploy. Use it when nothing was deployed.
- `DeploymentQueued` — The page of a deployment that waits for a runner. Use it before the first step starts.
- `Loading` — The steps on their first load. Use it while the request for the run is in flight.
- `LoadError` — The steps could not load. Use it when the request fails and the user can try again.

Each variant is the same screen in another state: `get_block("detail/detail-deployment-logs", { variant })`, or the file under `blocks/detail/detail-deployment-logs/variants/`.
