# DetailEnvironment API (`detail/detail-environment`)

> The sections of [DetailEnvironment](../detail-environment.md) this page holds in full: Data, Live on API v6.

## Data

The block takes its records through props and emits every action; it calls no API. Every type is exported from `detail-environment.vue`; `sample.ts` holds the sample environment (staging of acme-store), its runs, its domains and the service's environment names. A left-out `environment` renders the sample; a given `environment` with no `deployments` or `domains` shows their empty cards.

| Prop | Type | What it does |
| --- | --- | --- |
| `environment` | `DetailEnvironmentRecord` | The environment and its settings. |
| `deployments` | `EnvironmentDeployment[]` | The latest runs to it, newest first; five is plenty, View all opens the rest. |
| `domains` | `EnvironmentDomain[]` | The domains that route to it. |
| `environmentNames` | `string[]` | Every environment name of the service, so a rename stays unique. |
| `loading` | `boolean` | The environment is loading. |
| `error` | `string` | Why the load failed. |
| `notFound` | `boolean` | No environment has the ID; `environmentId` names it. |
| `draft` | `Partial<EnvironmentSettings>` | Edits the form opens with, such as a draft kept across a reload; applied once. |
| `saving`, `saveError` | `boolean`, `string` | The save in flight and why it failed. |
| `deleteDisabledReason` | `string` | Why the environment cannot be deleted; empty when it can. |
| `deleting`, `deleteError` | `boolean`, `string` | The delete in flight and why it was refused. |
| `notify` | `boolean` | Raises the deleted toast when the delete lands (default `true`). |

| Model | Type | What it holds |
| --- | --- | --- |
| `v-model:tab` | `'overview' \| 'settings'` | The open tab. |
| `v-model:deleteOpen` | `boolean` | The delete confirmation is open. |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(event, values)` | Save or ⌘ S with a valid form; `values` is `EnvironmentSettings`. |
| `delete` | `(event, environment)` | The delete confirmation was confirmed. |
| `retry` | `(event)` | Try again in the error alert. |
| `deploy` | `(event)` | Deploy in the empty Deployments card. |
| `add-domain` | `(event)` | Add domain, in the band or its empty card. |
| `deployment-click` | `(event, deployment)` | A deployment row was clicked or opened with Enter. |

The settings draft registers with the shared leave guard: install it once with `installLeaveGuard(router)` and every route change asks while the settings hold edits. The page also exposes `confirmLeave()`, which asks with the same dialog and resolves `true` when the page may be left, for an app that runs its own guard: `onBeforeRouteLeave(() => pageEl.value?.confirmLeave())`.

## Live on API v6

Not pinned yet: the console review names no environment path in the v6 contract, so no request here is tied to an endpoint. When one is pinned, map it like this and keep the page as it is:

| Block | API v6 | When the API has no such field |
| --- | --- | --- |
| `environment` | not pinned yet | Required; render `notFound` on a 404. |
| `deploymentPolicy`, `robotsPolicy`, `ipAllowlist`, `branchTracking` | not pinned yet | Use the create-drawer's values (`single_version`, `versioned_urls`; `preserve_origin`, `index`, `noindex`; `branch_is`, `branch_starts_with`, `branch_ends_with`). |
| `deploymentSetting` | not pinned yet | Pass `null` and the summary says None. |
| `deployments` | not pinned yet | Query the deployments list filtered by environment; the block takes the result as is. |
| `domains` | not pinned yet | Query the domains filtered by environment, or by the workload's routes to it. |
| `save`, `delete` | not pinned yet | Send `values` as one update; send the delete by ID. |

the page keeps every band because of them.
