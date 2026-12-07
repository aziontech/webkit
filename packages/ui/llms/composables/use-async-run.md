# useAsyncRun

Composable `@aziontech/ui/use-async-run`. The signatures and option tables below are read from its typed source, [`src/composables/use-async-run/index.ts`](https://github.com/aziontech/webkit/blob/main/packages/ui/src/composables/use-async-run/index.ts).

```ts
import { useAsyncRun, installAsyncRuns } from '@aziontech/ui/use-async-run'
import type { UseAsyncRunReturn, AsyncRun, AsyncRunKind, AsyncRunMessage, AsyncRunNavigator, AsyncRunOptions, AsyncRunOutcome, AsyncRunStatus } from '@aziontech/ui/use-async-run'
```

## `useAsyncRun`

```ts
function useAsyncRun(): UseAsyncRunReturn
```

## `UseAsyncRunReturn`

What `useAsyncRun` returns.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `runs` | `Readonly<Ref<readonly AsyncRun[]>>` | yes | Every run since the app started, newest last; it outlives the page. |
| `running` | `ComputedRef<readonly AsyncRun[]>` | yes | The runs still in flight. |
| `startRun` | `(options: AsyncRunOptions, work?: () => Promise<unknown>) => AsyncRun` | yes | Starts a run of `work`, or reports one the app drives (no `work`, then `settleRun`). |
| `settleRun` | `(id: string, outcome: AsyncRunOutcome) => void` | yes | Ends a run started without `work`. |
| `restartRun` | `(id: string) => void` | yes | Runs it again under the same id and toast. |
| `getRun` | `(id: string) => AsyncRun \| undefined` | yes | Reads one run. |

## `installAsyncRuns`

```ts
function installAsyncRuns(router: AsyncRunNavigator): () => void
```

## `AsyncRun`

One run in the store.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | yes | The id of the run and of its toast. |
| `kind` | `AsyncRunKind` | yes | What the run does. |
| `label` | `string` | yes | The resource the run acts on. |
| `status` | `AsyncRunStatus` | yes | Where it stands. |
| `error` | `string` | no | The failure message, once failed. |
| `href` | `string` | no | Where Edit goes. |
| `attempt` | `number` | yes | How many times this id has run, from 1. |
| `startedAt` | `number` | yes | When the current attempt started, in epoch milliseconds. |
| `endedAt` | `number` | no | When it ended, in epoch milliseconds. |

## `AsyncRunKind`

What a run does; a `deploy` restarts as Redeploy, everything else as Retry.

```ts
type AsyncRunKind = 'deploy' | 'build' | 'purge' | 'provision' | 'import' | 'task'
```

## `AsyncRunMessage`

The title and description of a run toast.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `title` | `string` | yes | The toast title: `Deploying storefront…`, `storefront is live.`. |
| `description` | `string` | no | The line under the title. |

## `AsyncRunNavigator`

A router (or any object) that can open a path; vue-router's `Router` fits.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `push` | `(to: string) => unknown` | yes | Opens the path Edit points at. |

## `AsyncRunOptions`

How a run is started and reported.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | no | One toast per id: a restart and a second start with the same id update the same toast. Generated when left out. |
| `kind` | `AsyncRunKind` | no | What the run does; picks the restart label (Redeploy for a deploy, Retry otherwise). |
| `label` | `string` | yes | The resource the run acts on, as people read it: `storefront`. Feeds the default toasts. |
| `running` | `AsyncRunMessage` | no | The progress toast; defaults to `Deploying storefront…` (or Running for another kind). |
| `success` | `AsyncRunMessage \| ((result: unknown) => AsyncRunMessage)` | no | The success toast, or a function of the value `work` resolved with. |
| `failure` | `(error: unknown) => AsyncRunMessage` | no | The failure toast, from the error `work` rejected with. |
| `href` | `string` | no | Where Edit goes, through the router given to `installAsyncRuns`. |
| `onEdit` | `() => void` | no | What Edit does; wins over `href`. Without both, the outcome toast has no Edit. |
| `onRestart` | `() => void` | no | What Redeploy or Retry does; defaults to running `work` again under the same id. |
| `reportsInline` | `() => boolean` | no | True while the page that started the run shows its outcome inline: the outcome toast is dismissed instead of raised. |

## `AsyncRunOutcome`

How a run ended, for `settleRun` when the app reports a run it drives itself.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `status` | `Exclude<AsyncRunStatus, 'running'>` | yes | Succeeded or failed. |
| `error` | `string` | no | The failure message. |
| `message` | `AsyncRunMessage` | no | The outcome toast; the run's `success` or `failure` message when left out. |

## `AsyncRunStatus`

Where a run stands.

```ts
type AsyncRunStatus = 'running' | 'succeeded' | 'failed'
```
