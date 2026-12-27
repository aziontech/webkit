# AccountUsers API (`account/account-users`)

> The sections of [AccountUsers](../account-users.md) this page holds in full: Data.

## Data

The block takes its records through props and emits every action; it fetches nothing. `UsersUser`, `UsersTeam`, `UsersInvitation` and `UsersProps` are exported from `account-users.vue`, and `sample.ts` holds the people and teams the preview passes. The page never imports it: with no `users` the table shows No users yet. `sample-requests.ts` answers the events in the preview the way your app does.

| Prop | Type | What it does |
| --- | --- | --- |
| `users` | `UsersUser[]` | The people of the account; filtered, sorted and paged in the browser. The owner alone shows the invite empty state. |
| `teams` | `UsersTeam[]` | Every team, the options of the Teams pickers. |
| `loading` | `boolean` | A request is in flight. With no rows it is the first load; with rows it is a refresh. |
| `error` | `ResourceErrorInput` | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `inviteTeams` | `string[]` | The team values an invitation starts with; left out, none. |
| `defaultInviteOpen` | `boolean` | Opens the invite drawer on mount. |
| `defaultEditRoleId` | `string` | Opens the Edit role drawer for the user with this id on mount. |
| `defaultQuery` | `PropertyFilterQuery` | Filter tokens applied on mount, for a link that opens the list already filtered. |
| `labels` | `UsersLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `invite` | `(event, { email, role, teams })` | Send invitation passed validation; the person is already in the list as Invited. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `role-change` | `(event, { user, role })` | Save role, or Undo in its toast; the row already shows the new role. |
| `teams-change` | `({ user, teams })` | A row's Teams picker closed with a different set of teams, or Undo in its toast. |
| `resend-invitation` | `(event, user)` | Resend invitation in the row menu. |
| `deactivate` | `(event, user)` | Deactivate in the row menu; the row already reads Inactive. |
| `reactivate` | `(event, user)` | Reactivate in the row menu; the row already reads Active. |
| `remove` | `(event, user)` | Remove user or Cancel invitation was confirmed; the row is already gone from the table. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { useUsers } from '@/api'
  import AccountUsers from './account-users.vue'

  const { data, teams, pending, error, refresh, invite, setRole, setTeams, remove } = useUsers()
  const loadError = 'The users could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountUsers
    :users="data ?? []"
    :teams="teams"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
    @invite="(_event, values) => invite(values)"
    @role-change="(_event, { user, role }) => setRole(user.id, role)"
    @teams-change="({ user, teams }) => setTeams(user.id, teams)"
    @remove="(_event, user) => remove(user.id)"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.
