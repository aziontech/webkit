# AccountPersonalTokens API (`account/account-personal-tokens`)

> The sections of [AccountPersonalTokens](../account-personal-tokens.md) this page holds in full: Data.

## Data

The block takes its tokens through props and emits every action; it fetches nothing and never makes a secret. `PersonalTokensToken`, `PersonalTokensCreateValues`, `PersonalTokensScopeField`, `PersonalTokensScopeOption`, `PersonalTokensSecret` and `PersonalTokensProps` are exported from `account-personal-tokens.vue`, and `sample.ts` holds the tokens and the clock the preview passes. With `tokens` left out the page says there is no token yet, never a sample.

| Prop | Type | What it does |
| --- | --- | --- |
| `tokens` | `PersonalTokensToken[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none. |
| `loading` | `boolean` | A request is in flight. With no tokens it is the first load (the table shows its loading rows); with tokens Refresh spins. |
| `error` | `ResourceErrorInput` | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `creating` | `boolean` | The create request is in flight; the drawer's fields lock and its submit spins. |
| `createError` | `string` | Why the create request failed: a danger `Alert` at the top of the drawer, which stays open with the entries kept. |
| `scopeFields` | `PersonalTokensScopeField[]` | Fields of a Scope group in the drawer, one `MultiSelect` each (`{ id, label, options, placeholder?, description?, required? }`); their picks travel in `scopes`. |
| `revocable` | `boolean` | Offers Revoke on a live row (default `true`); `false` for a credential that can only be deleted. |
| `now` | `Date` | The moment Status and the expiry hint count from; left out, the real time. |
| `secret` | `PersonalTokensSecret \| null` | `v-model:secret`: the token the create request returned; set, the reveal dialog opens; closing it sets `null`. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `labels` | `PersonalTokensLabels` | Copy that replaces the English defaults of `personal-tokens-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `create` | `(event, { name, description, expiresInDays, expiresAt, scopes })` | The drawer passed validation and was submitted. |
| `revoke` | `(event, token)` | The revoke dialog was confirmed; the row already reads Revoked. |
| `delete` | `(event, token)` | The delete dialog was confirmed; the row is already gone from the table. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { createPersonalToken, usePersonalTokens } from '@/api'
  import AccountPersonalTokens, {
    type PersonalTokensCreateValues,
    type PersonalTokensSecret
  } from './account-personal-tokens.vue'

  const { data, pending, error, refresh } = usePersonalTokens()
  const loadError = 'The tokens could not be loaded. Nothing was changed; try again.'
  const creating = ref(false)
  const secret = ref<PersonalTokensSecret | null>(null)

  const create = async (_event: Event, values: PersonalTokensCreateValues) => {
    creating.value = true
    secret.value = await createPersonalToken(values)
    creating.value = false
    refresh()
  }
</script>

<template>
  <AccountPersonalTokens
    v-model:secret="secret"
    :tokens="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :creating="creating"
    :now="new Date()"
    @refresh="refresh"
    @retry="refresh"
    @create="create"
  />
</template>
```

Then delete `sample.ts`; the page never imports it.
