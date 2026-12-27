# AccountHierarchy API (`account/account-hierarchy`)

> The sections of [AccountHierarchy](../account-hierarchy.md) this page holds in full: Data.

## Data

The block takes its records through props and emits every action; it fetches nothing. An organization's `colors` are the three theme colours of the mark picked at onboarding (`['var(--primary)', 'var(--primary)', 'var(--warning)']` for orange); leave them out and the `Avatar` default palette draws it. `AccountHierarchyResource`, `AccountHierarchyRoleBinding` and `AccountHierarchyProps` are exported from `account-hierarchy.vue`, and `sample.ts` holds the hierarchy the preview passes. The page never imports it: with no `resources` it shows its empty state. `sample-requests.ts` answers the events in the preview the way your app does.

| Prop | Type | What it does |
| --- | --- | --- |
| `resources` | `AccountHierarchyResource[]` | Every organization, group and workspace, flat; the tree is built from `parentId`. Pass `[]` for an account with none. |
| `currentId` | `string` | The workspace the person is in, marked with a Current tag. |
| `roleBindings` | `AccountHierarchyRoleBinding[]` | Role bindings, each with the `sourceId` of the resource it is set on; the inspector lists the ones that reach the selected resource and names where each is set. A binding without `sourceId` counts as set on the selection. |
| `selectedKeys` | `string[]` (`v-model:selected-keys`) | The ids of the selected rows; load the role bindings of that resource and its ancestors when it holds one id. |
| `loading` | `boolean` | A request is in flight. With no resources it is the first load (loading rows); with resources a refresh. |
| `error` | `ResourceErrorInput` | Why the load failed, shown in the danger `Alert` with Try again. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `labels` | `AccountHierarchyLabels` | Copy that replaces the English defaults of `hierarchy-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `move` | `(event, { resources, destination })` | Move was confirmed; the rows already sit under the new parent. A resource selected with its parent is not listed: it moves inside it. |
| `labels` | `(event, { resources, add, remove })` | Save labels was confirmed; the rows already show the new labels. |
| `delete` | `(event, resources)` | Delete was confirmed; `resources` holds everything removed, what was inside included. |
| `undo` | `(event, { action, resources })` | Deprecated, never fires: your page raises the toast of a move or a delete and handles its Undo. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import {
    currentWorkspaceId,
    deleteResources,
    moveResources,
    useResources,
    useRoleBindings
  } from '@/api'
  import AccountHierarchy from './account-hierarchy.vue'

  const { data, pending, error, refresh } = useResources()
  const selectedKeys = ref<string[]>([])
  const { data: bindings } = useRoleBindings(selectedKeys)
  const loadError = 'The resources could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountHierarchy
    v-model:selected-keys="selectedKeys"
    :resources="data ?? []"
    :current-id="currentWorkspaceId"
    :role-bindings="bindings ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
    @move="(_event, { resources, destination }) => moveResources(resources, destination)"
    @delete="(_event, resources) => deleteResources(resources)"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.
