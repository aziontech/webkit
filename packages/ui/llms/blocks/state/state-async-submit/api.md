# StateAsyncSubmit API (`state/state-async-submit`)

> The sections of [StateAsyncSubmit](../state-async-submit.md) this page holds in full: Data.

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
| `showToasts` | `boolean` | `true` by default: the page raises the run toast. `false` hands every toast to a run that outlives the page. |

With none of them set the block is Idle. `loading` wins over `error`, and `error` over `deployment`, so a redeploy after a failure reads Deploying.

| Event | Payload | When |
| --- | --- | --- |
| `deploy` | `(event)` | Deploy in the idle `EmptyState`. |
| `redeploy` | `(event)` | Redeploy in an outcome `Alert` or toast. |
| `edit` | `(event)` | Edit in an outcome `Alert` or toast; the toast closes. |
| `open-service` | `(event)` | Open service in the success `Alert`. |

To go live, start the run in the package run store, which outlives the page, under the block's run id (`async-submit-run`) and pass its state:

```vue
<script setup lang="ts">
  import { useAsyncRun } from '@aziontech/ui/use-async-run'
  import { computed } from 'vue'

  import { api, openSettings } from '@/api'
  import StateAsyncSubmit from './state-async-submit.vue'

  const { startRun, runs } = useAsyncRun()
  const run = computed(() => runs.value.find((entry) => entry.id === 'async-submit-run'))

  const deploy = () =>
    startRun(
      { id: 'async-submit-run', kind: 'deploy', label: 'web-app', href: '/services/web-app' },
      () => api.deploy('web-app')
    )
</script>

<template>
  <StateAsyncSubmit
    :service="{ name: 'web-app', scope: 'acme' }"
    :loading="run?.status === 'running'"
    :error="run?.status === 'failed' ? (run.error ?? '') : ''"
    :deployment="run?.status === 'succeeded' ? { domain: 'web-app.example.com', attempts: run.attempt } : undefined"
    @deploy="deploy"
    @redeploy="deploy"
    @edit="openSettings"
  />
</template>
```

The app installs `installAsyncRuns(router)` once at its root, so the toast's Edit opens the run's `href` even after this page is gone.

Then delete `sample.ts`; the variants are the only files that import it.

### The run outside the page — `createAsyncSubmitRun`

For an app that does not use the package run store, `async-submit-run.ts` is a small one to copy: an app-scope run that owns the request state and the toasts, so it keeps reporting after the page unmounts. Create it once at module scope (never inside `setup`), pass `show-toasts="false"` to the page so the page hands its toasts over, and bind the page to the run:

```vue
<script lang="ts">
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'
  import { deployService, markLive, service } from '@/api'
  import { createAsyncSubmitRun } from './state-async-submit.async-submit-run'

  const router = useRouter()

  const deployRun = createAsyncSubmitRun({
    outcome: (service) => deployService(service.id),
    onEdit: (service) => router.push(`/services/${service.id}/edit`),
    onLive: (service) => markLive(service.id)
  })
</script>

<script setup lang="ts">
  import { asyncSubmitServiceLabels } from './state-async-submit.async-submit-run'
  import StateAsyncSubmit from './state-async-submit.vue'

  const status = computed(() => deployRun.statusOf(service.id))
</script>

<template>
  <StateAsyncSubmit
    :show-toasts="false"
    :labels="asyncSubmitServiceLabels(service)"
    :loading="status === 'running'"
    @deploy="deployRun.start(service)"
    @redeploy="deployRun.start(service)"
    @edit="deployRun.edit"
  />
</template>
```

| Option | Type | What it does |
| --- | --- | --- |
| `outcome` | `(service) => 'success' \| 'error' \| Promise` | The app's deploy request: the run waits on it and runs no timer of its own; a rejected promise reads as `error`. |
| `onEdit` | `(service) => void` | Edit, on the page or in a toast, after the toast closes. |
| `onLive` | `(service) => void` | The run is live, before the success toast shows. |
| `errorSummary` | `string` | One line for the failure toast; left empty, it reads `The deploy failed.` |
| `labels` | `AsyncSubmitLabels` | The same copy keys the page takes. |
| `toastId` | `string` | The one toast id of the run; `async-submit-run` by default. |

It returns `run` (the read-only `status` and `subject`), `statusOf(id)` (idle when the last run deployed another service), `start(service?)` (a redeploy of the last service when left out), `edit()` and `dismiss()`. Every toast reads its words from `async-submit-copy.ts`: `Deploying web-app…` while it runs, then the permanent failure toast or `web-app is live.`, both with **Edit** and **Redeploy**. `asyncSubmitServiceLabels(service, labels?)` names the service in the page's heading, empty state, success `Alert` and toasts.

- **Do:** create the run once at module scope and pass `:show-toasts="false"` to every page bound to it, so a page that unmounts never closes the run's toast.
- **Don't:** create the run inside `setup`, or leave `showToasts` on while a run raises the toasts; two owners close each other's toast.
