# StateAsyncSubmit (`state/state-async-submit`)

> A deploy page for a run of about half a minute that goes on if the person leaves: Deploy, live logs, then a danger or success alert, with toasts wherever they are. Use it when a submit starts a long run. For a form that answers at once, use `state/state-form-validation`.

- Surface: app
- Source: `blocks/state/state-async-submit/state-async-submit.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-async-submit")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [EmptyState](../../components/empty-state.md), [LogViewer](../../components/log-viewer.md), [PageHeader](../../components/page-header.md), [StatusIndicator](../../components/status-indicator.md), [ToggleGroup](../../components/toggle-group.md), `use-async-run`
- Skills: `azion-ui-errors`, `azion-ui-states`, `azion-ui-form`

## Asked as

async submit; long running action; background job status; deploy in progress; async deploy result; operation status; envio assíncrono; ação demorada; status da operação; result reaches me later

The async-action pattern, and the standard for every build and deploy screen. A long-running action the user is free to walk away from: a deploy that runs for about half a minute and asks nothing while it does. The user's job is to start it, go on working anywhere in the console, and learn how it ended without coming back to check. The page that started the run shows its status in the heading, the logs while it runs and an inline outcome when it ends; in a full app the run lives outside the page, so its progress travels with the user as a toast, and its outcome comes back as a toast when the user is not looking at this page, on success and on failure.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

The run toast rides the app's one toast region, never the page's: the app installs `ToastPlugin` (`app.use(ToastPlugin, { position: 'bottom-end' })`) or mounts one `Toaster` near its root, beside `ConsoleLayout`, and this page body only reports through the run store. A `Toaster` inside a page body is a second region for the whole app: only the first `Toaster` to mount is active, and it gives that up when it unmounts, so a page's copy is either inert or, when it mounted first, stops every toast once the user leaves the page, the opposite of a run toast that follows the user. The docs preview mounts one region around the block the way an app root does, so its frames show the toasts; a copy of the page shows them wherever the app has mounted the region.

The run and its toasts live in the package run store, `@aziontech/ui/use-async-run`: module-scope runs, one toast per run id, so each state replaces the last and a Redeploy turns the outcome back into progress. `startRun` raises the progress toast (no action); the outcome is the success toast (`closable`, the default duration) or the failure toast (permanent, `closable`), each with exactly **Edit** and **Redeploy** (Try again for a run that is not a deploy). The block reports the state it is given under its run id: the Running frame starts the run, Error and Success settle it. When the run ends while this page is on screen, the outcome `Alert` is the outcome and the store dismisses the progress toast (`reportsInline`): a toast repeating the Alert would cover the failed step on a phone. When the page is out of view (`document.visibilityState === 'hidden'`) or the user has left it, the store raises the outcome toast. Leaving the page never dismisses the run's toast: the run keeps reporting after the page unmounts. When the app starts the run itself, from this page or from a list, it passes `:show-toasts="false"` and that run raises the toasts.

## When to use

- Use state-async-submit when the action runs long enough that the user leaves (build, deploy, import) and the result must reach them later.
- Any action that takes long enough to leave: build, deploy, redeploy, import, provision, a bulk change.
- When the outcome must reach the user on whatever page they are on when it lands.
- As the reference for the idle, running, failed and succeeded states of a run started from a page.

## When not to use

- A save that answers in about a second: use `state/state-form-validation`.
- A run the user watches to the end inside a create flow, or a deployment's own page: use `detail/detail-deployment-logs` (InCreateFlow, DeploymentDetail).
- Confirming a finished deploy with next steps: use `create/create-deploy-success`.
- A deploy configured in a side panel: use `create/create-deploy-drawer`.

## Building blocks

### A. Actions — `Button` (required)

**Deploy**, the `EmptyState` action, emits `deploy`; the outcome `Alert`s carry Edit and Redeploy, which emit `edit` and `redeploy`, and the success `Alert` adds Open service.

### B. Page heading — `PageHeader` (required)

The default size, the page title and one sentence on what the run does. Its `#meta` slot carries the run status as a `StatusIndicator` beside the title, at its own width on every screen, so the state of the run is readable from the heading in every state.

### C. Run status — `StatusIndicator` (required)

In the heading: `Idle` (`neutral`), `Deploying` (`info`, with `loading`, so its dot turns to a spinner), `Failed` (`danger`), `Deployed` (`success`). One to two words, never a sentence.

### D. Nothing running — `EmptyState` (idle only)

`bordered`, the deploy glyph, a title, one sentence and **Deploy** as its only action. It gives way to the logs card once a run starts.

### E. Outcome — `Alert` (error and success only)

Under the heading, with a scale-in entrance: `severity="danger"` with the `error` text and Edit and Redeploy when the run failed, `severity="success"` naming the address and the attempts with Edit, Redeploy and Open service when it is live.

### F. Deployment logs — `Card`, `StatusIndicator`, `LogViewer`, `ToggleGroup` (running and error only)

A flush `Card` titled Deployment holding `LogViewer.Steps` over the `steps` prop. While the run is in flight the header carries a loading `StatusIndicator` (Building), the logs header counts the finished steps and names the running one, and a progress bar runs along the bottom edge. After a failure the header carries a `ToggleGroup` for the Phased or Complete view, the logs header a danger `StatusIndicator` naming the failed step, the failed step opens, and the skipped steps say where the run stopped.

## Data

The block takes the run through props and emits every action; it fetches nothing and runs no timer. `AsyncSubmitStep`, `AsyncSubmitDeployment` and `AsyncSubmitProps` are exported from `state-async-submit.vue`, and `sample.ts` holds the running and failed steps, the failure reason and the deployment the variants pass.

| Prop | Type | What it does |
| --- | --- | --- |
| `service` | `AsyncSubmitService` | The service the run deploys (`name`, `scope`), named in the heading, the alerts and the toasts; left out, the text says your service. |
| `loading` | `boolean` | A run is in flight: the heading reads Deploying, the logs card streams and the progress toast shows. |
| `error` | `string` | Why the run failed, in the danger `Alert`; the heading reads Failed and the permanent failure toast shows. |
| `errorSummary` | `string` | One line for the failure toast; left empty, the toast names the failed step. |
| `deployment` | `AsyncSubmitDeployment` | The finished run (`domain`, `attempts`): the heading reads Deployed and the success `Alert` and toast show. |
| `steps` | `AsyncSubmitStep[]` | The steps of the current or the failed run, with their log lines; `[]` by default. |
| `labels` | `AsyncSubmitLabels` | Copy that replaces the English defaults, key by key. |
| `showToasts` | `boolean` | `true` by default: the page raises the run toast. `false` leaves every toast to the run the app starts with `useAsyncRun`. |

With none of them set the block is Idle. `loading` wins over `error`, and `error` over `deployment`, so a redeploy after a failure reads Deploying.

| Event | Payload | When |
| --- | --- | --- |
| `deploy` | `(event)` | Deploy in the idle `EmptyState`. |
| `redeploy` | `(event)` | Redeploy in an outcome `Alert` or toast. |
| `edit` | `(event)` | Edit in an outcome `Alert` or toast; the toast closes. |
| `open-service` | `(event)` | Open service in the success `Alert`. |

To go live, start the run in the package run store, `useAsyncRun`, under one id per service, and bind the page to it with `:show-toasts="false"`. The page and a list page share the same composable, so a run started from a list reports the same way:

```ts
import { asyncSubmitRunMessages } from '@/blocks/state-async-submit.async-submit-messages'
import { useAsyncRun } from '@aziontech/ui/use-async-run'

import { api, type Service } from '@/api'
import router from '@/router'

export function useServiceDeploy() {
  const { startRun, getRun } = useAsyncRun()
  const runId = (service: Service) => `deploy-${service.id}`

  return {
    runOf: (service: Service) => getRun(runId(service)),
    deploy: (service: Service) =>
      startRun(
        {
          id: runId(service),
          kind: 'deploy',
          label: service.name,
          ...asyncSubmitRunMessages(service, { domain: service.domain }),
          onEdit: () => router.push(`/services/${service.id}/edit`)
        },
        async () => {
          await api.deploy(service.id)
          await api.markLive(service.id)
        }
      )
  }
}
```

```vue
<script setup lang="ts">
  import { computed } from 'vue'

  import { service } from '@/api'
  import router from '@/router'
  import { useServiceDeploy } from '@/use-service-deploy'
  import StateAsyncSubmit from './state-async-submit.vue'

  const { deploy, runOf } = useServiceDeploy()
  const run = computed(() => runOf(service))
</script>

<template>
  <StateAsyncSubmit
    :show-toasts="false"
    :service="service"
    :loading="run?.status === 'running'"
    :error="run?.status === 'failed' ? (run.error ?? 'The deploy failed.') : ''"
    :deployment="
      run?.status === 'succeeded' ? { domain: service.domain, attempts: run.attempt } : undefined
    "
    @deploy="deploy(service)"
    @redeploy="deploy(service)"
    @edit="router.push(`/services/${service.id}/edit`)"
  />
</template>
```

- **The request:** the function passed to `startRun` is the app's deploy request. The run waits on it and runs no timer of its own. A rejection is a failed run and its message is `run.error`, so an API that answers with a failure must throw. What must be true before the success toast shows, such as marking the service live, goes at the end of the same function.
- **The toasts:** `asyncSubmitRunMessages(service, { domain, errorSummary, labels })` gives the run the words of `async-submit-copy.ts`: `Deploying web-app…`, then `web-app is live.` with the address, or `web-app wasn't deployed.` with `errorSummary` (`The deploy failed.` when left empty). The store adds **Edit** and **Redeploy**, in the language of the page that started the run.
- **Edit:** `onEdit`, or `href` with `installAsyncRuns(router)` called once at the app's root; either one works after this page is gone. The toast closes first.
- **Redeploy:** the store runs the same request again under the same id; `restartRun(id)` does it from code. `getRun(id)` is undefined for a service nobody deployed, so its page reads Idle.
- **Close the toast from code:** `toast.dismiss(id)`. The run goes on.
- **While the outcome is on screen:** pass `reportsInline` to `startRun`, a function that is true while this page shows the run, and the store keeps the toast down until the user leaves.

- **Do:** start the run with `useAsyncRun` and pass `:show-toasts="false"` to every page bound to it, so Edit and Redeploy keep working after the page unmounts.
- **Don't:** write a second run store, or leave `showToasts` on while the app's run raises the toasts; two owners close each other's toast.

Then delete `sample.ts`; the variants are the only files that import it.

## Do

- Keep the run and its outcome outside the page component, in the package run store (`@aziontech/ui/use-async-run`), and pass its state in, so leaving the page never cancels it or loses the result.
- Show progress as a `loading` toast (no duration, not closable) that follows the user through the app while the run lasts.
- Report the end wherever the user is, on success and on failure: inline on the page that started the run, and as a toast that follows them everywhere else. A failure toast is permanent (`duration: 0`) and `closable`; a success toast is `closable` with the default 6 second duration.
- Raise the toasts through `toast` only; the app mounts the region once (`ToastPlugin` or one `Toaster` at its root), so the page body never renders a `Toaster`.
- Give both toasts the same two actions through `toast()`'s `actions` option: **Edit** for the item that was deployed, and **Redeploy**. Don't rebuild the toast body in the `Toaster` slot to get two actions.
- On the page that started the run, always show the outcome inline too, with the same two actions the toast carries: a danger `Alert` with the reason, **Edit** and **Redeploy** over the stopped logs, or a success `Alert` naming the new address with **Edit**, **Redeploy** and **Open service**.
- Disable Deploy and the controls that would change the run while it is in progress, with Deploy in `loading`.
- Use one toast id per run, so the progress toast turns into the outcome toast in place, and a Redeploy turns it back into progress.
- Apply this to every build and deploy screen (deploy drawers, deployment flows, redeploys from a list, imports): the run lives outside the page, the page shows the status `StatusIndicator` and the outcome `Alert`, and the toast reports wherever the user is.

## Don't

- Don't tie the run to the component that started it; unmounting a page is not an event the run hears.
- Don't let a failure toast expire; the user was not there when it arrived.
- Don't point the toast at a list of runs ("View deployments"); it carries **Edit** and **Redeploy**.
- Don't block the page with a modal or overlay while the run is in progress; the user must be able to leave.
- Don't claim an outcome before the server confirms it; the heading reads `Deploying` until it does.

## Copy

- **Translate or reword through `labels`:** every string lives in `async-submit-copy.ts`; pass `labels` with any key (`{ redeploy: 'Reimplantar' }`) to replace it.
- **Page heading:** names the action and the resource, sentence case: `Deploy web-app`. Lead: the static purpose only, `Builds acme/web-app and publishes it to production.`; the timing and that the user may leave are said once, in the empty state, and the running and outcome states carry their own lines.
- **Status:** one or two words in a `StatusIndicator`: `Idle`, `Deploying`, `Failed`, `Deployed`.
- **Empty state:** title states the fact, description says what to do: `No deployment running` / `Deploy web-app to build it and publish it to production. It takes about half a minute, and you can leave this page while it runs.`
- **Progress toast:** present progressive with the single-character ellipsis, names the item: `Deploying web-app…`; description names the source and that the user may leave: `acme/web-app. It keeps running if you leave.`
- **Failure toast:** what failed and why, then the ways out: `web-app wasn't deployed.` / `The routing rules were refused.` Actions: `Edit`, `Redeploy`.
- **Success toast:** past tense, names the item and where it is live: `web-app is live.` / `It is available at web-app.example.com.` Actions: `Edit`, `Redeploy`.
- **Failure Alert:** the reason the server gave, as full sentences, with `Edit` and `Redeploy`.
- **Success Alert:** names the address and the attempts: `web-app is live at web-app.example.com. It took 1 attempt.`, with `Edit`, `Redeploy` and `Open service`.
- **Actions:** `Deploy`, `Redeploy` (never "Retry deploy" or "Try again"), `Edit`, `Open service`.

## Accessibility

- The run status is text in the heading's `StatusIndicator`, not color alone.
- Toasts are announced by the app's `Toaster`, politely except the failure toast (`danger`), which interrupts; the progress toast must not steal focus.
- The failure toast's actions and close button are reachable by keyboard, and it stays until closed.
- The logs card (Running and Error) streams into a `LogViewer`; do not announce every log line.
- Page entrance and the outcome `Alert` animate with `motion-reduce:animate-none`.

## States

- Idle: no prop set, nothing running; the heading reads Idle and the `EmptyState` offers Deploy.
- Running: `loading` with the running `steps`; the heading reads Deploying, the logs card streams under the Building status and the progress toast reads `Deploying web-app…`.
- Error: `error` and the failed `steps`, the routing rules were refused; the heading reads Failed, the danger `Alert` carries the reason with Edit and Redeploy, the permanent failure toast carries the same two actions, and the logs stay open on the failed step.
- Success: `deployment` is set, the run is live; the heading reads Deployed, the success `Alert` names the new address with Edit, Redeploy and Open service, the success toast carries Edit and Redeploy, and the logs card is gone.

## Related

- `state/state-form-validation`: the synchronous counterpart: field, section and toast placement for a save that answers right away.
- `detail/detail-deployment-logs`: the deployment logs card (`LogViewer.Steps`) the Running and Error states reuse, and the full logs of a run the page Edit or a failure leads into.
- `create/create-deploy-success`: the confirmation page after a deploy completes.
- `shell/shell-console`: the layout this body renders in, which the user moves through while the run reports back.

## Variants

- `Idle` — primary (the files below)
- `Running` — The logs stream and a toast shows the progress. Use it while the run is in flight.
- `Error` — The reason with Edit and Redeploy over the logs, open on the failed step. Use it when the run stops.
- `Success` — The new address with Edit, Redeploy and Open service. Use it once the run is live.

Each variant is the same screen in another state: `get_block("state/state-async-submit", { variant })`, or the file under `blocks/state/state-async-submit/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add state/state-async-submit`, or read every file on [state-async-submit/code.md](state-async-submit/code.md).

- `blocks/state/state-async-submit/state-async-submit.vue` (`Idle`)
- `blocks/state/state-async-submit/sample.ts`
- `blocks/state/state-async-submit/parts/deployment-logs-card.vue`
- `blocks/state/state-async-submit/use-state-async-submit.ts`
- `blocks/state/state-async-submit/async-submit-copy.ts`
- `blocks/state/state-async-submit/async-submit-messages.ts`
