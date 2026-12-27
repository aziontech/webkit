# CreateReleaseImpact API (`create/create-release-impact`)

> The sections of [CreateReleaseImpact](../create-release-impact.md) this page holds in full: Data.

## Data

The block takes the release and its impact through props and emits every action; it fetches nothing and runs no deploy of its own. `ReleaseImpactResource`, `ReleaseImpactSettings` and `ReleaseImpactProps` (with the version, dependency, environment and project types) are exported from `create-release-impact.vue`, and `sample.ts` holds the sample resources and Deployment Settings. The block never reads the sample: the variants import it and pass it as props. `resources` and `impact` default to `[]`. The switches and version selects edit a local copy of `resources`; `deploy` carries the included resources at the versions picked.

| Prop | Type | What it does |
| --- | --- | --- |
| `resources` | `ReleaseImpactResource[]` | The resource cards; a resource with no `versions` blocks the deploy. Empty, there is nothing to release. |
| `impact` | `ReleaseImpactSettings[]` | The Deployment Settings the release reaches, with their environments and projects (Tree and Flow). |
| `loading` | `boolean` | The impact is being computed: the Impact card shows its skeleton and the footer says Computing impact…. |
| `error` | `string` | Why the impact could not be read, shown in the warning alert with Try again. The release can still deploy. |
| `truncated` | `boolean` | The projects list came back truncated; a warning sits above the tree. |
| `deploying` | `boolean` | The run is in flight: Deploy release spins, the switches lock and the loading toast shows. |
| `deployed` | `boolean` | The last run deployed: the success `Alert` with Edit and Redeploy. |
| `deployError` | `string` | Why the last run failed, shown in the danger `Alert` with Edit and Redeploy. |
| `failedResource` | `string` | The resource the last run was refused on, by name; its card's Version field turns invalid. |
| `failedReason` | `string` | Why that resource was refused, shown under its Version field; Edit focuses that field. |
| `cancelHref` | `string` | Where Cancel links: the resource the release started from. Left out, Cancel is a button that emits `cancel`. |
| `resourceOptions` | `ReleaseImpactResourceOption[]` | The resources the release can start from; given, a Resource `Select` heads the page. |
| `v-model:resource` | `string` | The resource picked in that `Select`; the page loads its resources and impact when it changes. |
| `labels` | `ReleaseImpactLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `deploy` | `(event, resources)` | The confirm dialog was accepted, or Redeploy pressed; the included resources. |
| `retry` | `(event)` | Try again in the unavailable impact alert. |
| `edit` | `(event)` | Edit in the outcome alert; the alert closes and focus moves to Resources. |
| `cancel` | `(event)` | Cancel in the footer; the app goes back to where the release started. |

`parts/choose-settings-page.vue` (the ChooseSettings step) takes `groups` (`ReleaseImpactSettingsGroup[]`, the Deployment Settings under their headings; empty, it says there are none yet), `default-selected` (the ids selected when it opens) and `cancelHref`, and emits `cancel` with `(event)` and `continue` with `(event, settingIds)`, the ids of the selected Deployment Settings.

To go live, render the block from a page that owns the release, the impact request and the run:

```vue
<script setup lang="ts">
  import { useDeployRelease, useRelease, useReleaseImpact } from '@/api'
  import CreateReleaseImpact from './create-release-impact.vue'

  const { release } = useRelease()
  const { data: impact, pending, error, refresh } = useReleaseImpact(release)
  const { run, running, done, failure } = useDeployRelease()
  const impactError =
    'The projects that deploy with these settings could not be read, so the impact is unknown. Try again, or deploy without the preview.'
</script>

<template>
  <CreateReleaseImpact
    :resources="release"
    :impact="impact ?? []"
    :loading="pending"
    :error="error ? impactError : ''"
    :truncated="impact?.truncated"
    :deploying="running"
    :deployed="done"
    :deploy-error="failure ?? ''"
    @retry="refresh"
    @deploy="(_event, resources) => run(resources)"
  />
</template>
```

Then delete `sample.ts` and every import of it.
