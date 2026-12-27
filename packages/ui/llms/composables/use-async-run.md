# useAsyncRun

> Starts and follows a deploy, build or other long job that outlives its page, with one toast per run.

Composable `@aziontech/ui/use-async-run`. The signatures and option tables below are read from its typed source.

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

| Field | Type | Description |
| --- | --- | --- |
| `runs` | `Readonly<Ref<readonly AsyncRun[]>>` | **Required.** Every run since the app started, newest last; it outlives the page. |
| `running` | `ComputedRef<readonly AsyncRun[]>` | **Required.** The runs still in flight. |
| `startRun` | `(options: AsyncRunOptions, work?: () => Promise<unknown>) => AsyncRun` | **Required.** Starts a run of `work`, or reports one the app drives (no `work`, then `settleRun`). |
| `settleRun` | `(id: string, outcome: AsyncRunOutcome) => void` | **Required.** Ends a run started without `work`. |
| `restartRun` | `(id: string) => void` | **Required.** Runs it again under the same id and toast. |
| `getRun` | `(id: string) => AsyncRun \| undefined` | **Required.** Reads one run. |

## `installAsyncRuns`

```ts
function installAsyncRuns(router: AsyncRunNavigator): () => void
```

## `AsyncRun`

One run in the store.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** The id of the run and of its toast. |
| `kind` | `AsyncRunKind` | **Required.** What the run does. |
| `label` | `string` | **Required.** The resource the run acts on. |
| `status` | `AsyncRunStatus` | **Required.** Where it stands. |
| `error` | `string` | The failure message, once failed. |
| `href` | `string` | Where Edit goes. |
| `attempt` | `number` | **Required.** How many times this id has run, from 1. |
| `startedAt` | `number` | **Required.** When the current attempt started, in epoch milliseconds. |
| `endedAt` | `number` | When it ended, in epoch milliseconds. |

## `AsyncRunKind`

What a run does; a `deploy` restarts as Redeploy, everything else as Try again.

```ts
type AsyncRunKind = 'deploy' | 'build' | 'purge' | 'provision' | 'import' | 'task'
```

## `AsyncRunMessage`

The title and description of a run toast.

| Field | Type | Description |
| --- | --- | --- |
| `title` | `string` | **Required.** The toast title: `Deploying storefront…`, `storefront is live.`. |
| `description` | `string` | The line under the title. |

## `AsyncRunNavigator`

A router (or any object) that can open a path; vue-router's `Router` fits.

| Field | Type | Description |
| --- | --- | --- |
| `push` | `(to: string) => unknown` | **Required.** Opens the path Edit points at. |

## `AsyncRunOptions`

How a run is started and reported.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | One toast per id: a restart and a second start with the same id update the same toast. Generated when left out. |
| `kind` | `AsyncRunKind` | What the run does; picks the restart label (Redeploy for a deploy, Try again otherwise). |
| `label` | `string` | **Required.** The resource the run acts on, as people read it: `storefront`. Feeds the default toasts. |
| `running` | `AsyncRunMessage` | The progress toast; defaults to `Deploying storefront…` (or Running for another kind). |
| `success` | `AsyncRunMessage \| ((result: unknown) => AsyncRunMessage)` | The success toast, or a function of the value `work` resolved with. |
| `failure` | `(error: unknown) => AsyncRunMessage` | The failure toast, from the error `work` rejected with. |
| `href` | `string` | Where Edit goes, through the router given to `installAsyncRuns`. |
| `onEdit` | `() => void` | What Edit does; wins over `href`. Without both, the outcome toast has no Edit. |
| `onRestart` | `() => void` | What Redeploy or Try again does; defaults to running `work` again under the same id. |
| `reportsInline` | `() => boolean` | True while the page that started the run shows its outcome inline: the outcome toast is dismissed instead of raised. |

## `AsyncRunOutcome`

How a run ended, for `settleRun` when the app reports a run it drives itself.

| Field | Type | Description |
| --- | --- | --- |
| `status` | `Exclude<AsyncRunStatus, 'running'>` | **Required.** Succeeded or failed. |
| `error` | `string` | The failure message. |
| `message` | `AsyncRunMessage` | The outcome toast; the run's `success` or `failure` message when left out. |

## `AsyncRunStatus`

Where a run stands.

```ts
type AsyncRunStatus = 'running' | 'succeeded' | 'failed'
```
