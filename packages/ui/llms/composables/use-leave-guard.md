# useLeaveGuard

> Asks before a route change drops the unsaved draft of a page or of one tab.

Composable `@aziontech/ui/use-leave-guard`. The signatures and option tables below are read from its typed source.

```ts
import { useLeaveGuard, hasUnsavedChanges, installLeaveGuard, leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
import type { UseLeaveGuardOptions, UseLeaveGuardReturn, LeaveGuardHook, LeaveGuardRoute, LeaveGuardRouter } from '@aziontech/ui/use-leave-guard'
```

## `useLeaveGuard`

```ts
function useLeaveGuard<T>(source: MaybeRefOrGetter<T>, options: UseLeaveGuardOptions<T> = {}): UseLeaveGuardReturn<T>
```

## `UseLeaveGuardOptions<T>`

Options of `useLeaveGuard`: the options of `useUnsavedChanges`, plus where the draft lives.

Extends `UseUnsavedChangesOptions<T>`.

| Field | Type | Description |
| --- | --- | --- |
| `scope` | `'page' \| 'tab'` | Where the draft lives. `page` (default) asks only when the path changes; `tab` also asks when only the `?tab=` query changes, for a draft inside one tab of the page. |

## `UseLeaveGuardReturn<T>`

What `useLeaveGuard` returns: the `useUnsavedChanges` state, its leave dialog included.

```ts
type UseLeaveGuardReturn<T> = UseUnsavedChangesReturn<T>
```

## `hasUnsavedChanges`

```ts
function hasUnsavedChanges(): boolean
```

## `installLeaveGuard`

```ts
function installLeaveGuard(router: LeaveGuardRouter): () => void
```

## `leaveWithoutAsking`

```ts
function leaveWithoutAsking<R>(navigate: () => R | Promise<R>): Promise<R>
```

## `LeaveGuardHook`

The navigation hook the leave guard installs: resolves false to cancel the navigation.

```ts
type LeaveGuardHook = (to: LeaveGuardRoute, from: LeaveGuardRoute) => Promise<boolean>
```

## `LeaveGuardRoute`

A route as the leave guard reads it: its path, and the `tab` query for a draft scoped to a tab.

| Field | Type | Description |
| --- | --- | --- |
| `path` | `string` | **Required.** The path without query or hash. |
| `query` | `Record<string, unknown>` | The query; only its `tab` key is read, and only by a guard with `scope: 'tab'`. |

## `LeaveGuardRouter`

Any router with a `beforeEach` hook; vue-router's `Router` fits, and so does a hand-rolled one.

| Field | Type | Description |
| --- | --- | --- |
| `beforeEach` | `(hook: LeaveGuardHook) => unknown` | **Required.** Registers a hook that runs before every navigation; may return a function that removes it. |
