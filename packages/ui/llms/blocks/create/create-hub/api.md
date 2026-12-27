# CreateHub API (`create/create-hub`)

> The sections of [CreateHub](../create-hub.md) this page holds in full: Data.

## Data

The block takes its accounts, repositories and templates through props and emits every action; it fetches nothing. `CreateHubAccount`, `CreateHubRepository`, `CreateHubTemplateSection` and `CreateHubProps` are exported from `create-hub.vue`, and `sample.ts` holds the sample repositories and templates. The block never reads the sample: a left-out `repositories` or `templates` shows its empty state. The variants import the sample and pass it as props.

| Prop | Type | What it does |
| --- | --- | --- |
| `accounts` | `CreateHubAccount[]` | The connected GitHub accounts. `[]` (the default) shows the connect state. |
| `repositories` | `CreateHubRepository[]` | The repositories of the selected scope, most recently pushed first. `owner` is optional: left out, the selected account owns it. `[]` (the default) shows the empty account. |
| `templates` | `CreateHubTemplateSection[]` | The template sections, Recommended first. `[]` (the default) shows the empty gallery. |
| `connecting` | `boolean` | The GitHub authorization is in flight; Continue with GitHub spins. |
| `connectError` | `string` | Why the connection failed, shown in the danger `Alert` under Continue with GitHub. |
| `loading` | `boolean` | The repositories of the selected scope are loading; skeleton rows show. |
| `error` | `string` | Why the repositories failed to load, shown in the failed state of the list with Try again. |
| `defaultSearch` | `string` | The repository search the page opens with. |
| `backHref` | `string` | Where Back leads: the page Create was opened from (`?from=`), `/home` by default. |
| `accountName` | `string` | The signed-in account shown at the bar's end; left out, a neutral avatar. |
| `accountSrc` | `string` | Photo URL of the signed-in account; replaces the initials. |
| `projectsHref` | `string` | Where a project the account already has is imported; adds the Import an existing project link beside the Import from GitHub heading. |
| `homeHref` | `string` | Where the `Brand` leads, `/home` by default. |
| `providersHref` | `string` | Where connected Git providers are managed; left out, the link is not shown. |
| `now` | `string \| number \| Date` | The time last-push dates count from; left out, the real time. |
| `templateHref` | `(template) => string` | The link of a template card with no `href`; left out, `/create/templates/<slug>`. |
| `labels` | `CreateHubLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:scope` | `string` | The selected account; empty, the first account is selected. |

| Event | Payload | When |
| --- | --- | --- |
| `back` | `(event, href)` | The back link in the header; `preventDefault` and route to `href` in-app. |
| `account` | `(event)` | The account button in the header. |
| `connect` | `(event)` | Continue with GitHub, the first time and on a retry after an error. |
| `add-account` | `(event)` | Add GitHub account in the scope `Select`; the selected account stays. |
| `update:scope` | `(value)` | Another account was selected in the scope `Select`; load its repositories. |
| `retry` | `(event)` | Try again in the failed state of the repository list. |
| `import` | `(event, repository)` | Import on a repository row. |
| `upload` | `(event, files)` | A file or a folder was picked through the system picker. |

To go live, render the block from a page that owns the GitHub requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { openImport, startUpload, useGitAccounts, useRepositories, useTemplates } from '@/api'
  import CreateHub from './create-hub.vue'

  const router = useRouter()

  const { accounts, connect, connecting, connectFailed } = useGitAccounts()
  const scope = ref('')
  const { data, pending, error, refresh } = useRepositories(scope)
  const { data: templates } = useTemplates()
  const connectError =
    "GitHub didn't connect. The authorization window closed before GitHub answered."
  const loadError = "GitHub didn't answer in time."
</script>

<template>
  <CreateHub
    v-model:scope="scope"
    :accounts="accounts"
    :connecting="connecting"
    :connect-error="connectFailed ? connectError : ''"
    :repositories="data ?? []"
    :templates="templates ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @connect="connect"
    @add-account="connect"
    @retry="refresh"
    @import="(_event, repository) => openImport(repository)"
    @upload="(_event, files) => startUpload(files)"
    @back="
      (event, href) => {
        event.preventDefault()
        router.push(href)
      }
    "
  />
</template>
```

The template sections come from your template catalog. Then delete `sample.ts` and every import of it.
