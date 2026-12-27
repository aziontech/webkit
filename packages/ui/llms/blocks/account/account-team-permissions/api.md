# AccountTeamPermissions API (`account/account-team-permissions`)

> The sections of [AccountTeamPermissions](../account-team-permissions.md) this page holds in full: Data.

## Data

The list takes its teams through props and emits every action; it fetches nothing. `TeamPermissionsTeam` and `TeamPermissionsProps` are exported from `account-team-permissions.vue`, and `sample.ts` holds the teams the preview passes. With `teams` left out the page says there is no team yet, never a sample. CreateTeam and EditTeam are separate pages (`parts/create-team-page.vue`, `parts/edit-team-page.vue`) with their own form state, props in and events out:

- CreateTeam takes `saving` (the request is in flight), `error` (set when it failed, so the unsaved-changes guard stays) and `homeHref` (where the product mark leads, default `/home`), and emits `submit` with `CreateTeamValues` (name, description, active, permissions); on success the app opens the new team.
- EditTeam takes `team` (`EditTeamRecord`, the saved team; left out, the page says `Team not found` and links back to the list), `users` (`EditTeamUser[]`, the account users Add member lists; left out, there is nobody to add), `saving` and `deleting`. It emits `submit` with the edited `EditTeamRecord`: run the request, then pass the saved team back as `team`, which resets what Discard returns to. It emits `delete` once Delete team is confirmed: run the request and navigate back to the teams list; the dialog closes when `deleting` ends.

| Prop | Type | What it does |
| --- | --- | --- |
| `teams` | `TeamPermissionsTeam[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none. |
| `loading` | `boolean` | A request is in flight. With no teams it is the first load (the table shows its loading rows); with teams Refresh spins. |
| `error` | `ResourceErrorInput` | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `labels` | `TeamPermissionsLabels` | Copy that replaces the English defaults, key by key; the parts take the same `labels`. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `row-action` | `(event, { value, team })` | Edit or Duplicate in the row menu. |
| `delete` | `(event, team)` | The delete dialog was confirmed; the row is already gone from the table. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { useTeams } from '@/api'
  import AccountTeamPermissions from './account-team-permissions.vue'

  const { data, pending, error, refresh } = useTeams()
  const loadError = 'The teams could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountTeamPermissions
    :teams="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts`; the page never imports it.
