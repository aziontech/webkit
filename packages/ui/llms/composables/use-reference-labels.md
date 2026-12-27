# useReferenceLabels

> Shows the name behind an id that points at another resource, and loads the missing names in batches.

Composable `@aziontech/ui/use-reference-labels`. The signatures and option tables below are read from its typed source.

```ts
import { useReferenceLabels } from '@aziontech/ui/use-reference-labels'
import type { UseReferenceLabelsOptions, UseReferenceLabelsReturn, ReferenceLabelId, ReferenceLabelState, ReferenceLabelOption } from '@aziontech/ui/use-reference-labels'
```

## `useReferenceLabels`

```ts
function useReferenceLabels(options: UseReferenceLabelsOptions): UseReferenceLabelsReturn
```

## `UseReferenceLabelsOptions`

| Field | Type | Description |
| --- | --- | --- |
| `ids` | `MaybeRefOrGetter<readonly (ReferenceLabelId \| null \| undefined)[]>` | **Required.** The ids the screen shows now; null, undefined and empty strings are no id. |
| `noun` | `MaybeRefOrGetter<string>` | **Required.** What one id points at, lower case, from the app's own translated catalog. |
| `known` | `MaybeRefOrGetter<readonly ReferenceLabelOption[]>` | Names the page already holds; they answer first and are never fetched. |
| `knownLoading` | `MaybeRefOrGetter<boolean>` | The known names are still loading: unanswered ids stay loading and no lookup starts. |
| `load` | `( ids: string[], context: { signal: AbortSignal } ) => Promise<readonly ReferenceLabelOption[]>` | Fetches the names of every id no other source answered, in one call per batch. |

## `UseReferenceLabelsReturn`

| Field | Type | Description |
| --- | --- | --- |
| `labelOf` | `(id: ReferenceLabelId \| null \| undefined) => string` | **Required.** The text to show for an id: its name, the id while loading, or the unresolved text. |
| `stateOf` | `(id: ReferenceLabelId \| null \| undefined) => ReferenceLabelState` | **Required.** Where the id stands: none, loading, resolved, missing or error. |
| `loading` | `Readonly<Ref<boolean>>` | **Required.** Some current id is loading. |
| `error` | `Readonly<Ref<unknown>>` | **Required.** What the last failed lookup threw, while a current id is in error; null otherwise. |
| `reload` | `() => Promise<void>` | **Required.** Looks up every current id again in one call; never rejects. |

## `ReferenceLabelId`

```ts
type ReferenceLabelId = string | number
```

## `ReferenceLabelState`

```ts
type ReferenceLabelState = 'none' | 'loading' | 'resolved' | 'missing' | 'error'
```

## `ReferenceLabelOption`

| Field | Type | Description |
| --- | --- | --- |
| `id` | `ReferenceLabelId` | **Required.** The id the option names; compared as a string. |
| `label` | `string` | **Required.** The name shown for the id. An empty label answers nothing. |
