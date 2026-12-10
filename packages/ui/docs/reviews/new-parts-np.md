# New parts of lane NP: `useReferenceLabels` and `TableCellCategory`

Lane NP of run "phase 1-2" (2026-12-10). The console review asked for two public parts
(`contributing/docs/CONSOLE_REVIEW_FOLLOWUPS.md`, P2 "rules that exist only as prose", V1.2 "API
data"). This page is the research and reuse step of the build guide (step 2) and the contract of
the composable, which has no `.specs/` file (decision F12-NP-2).

## Reuse audit

| Asked for                     | What already exists                                                                                                                                                                                                                                                                                                                         | Verdict                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TableCellCategory`           | `TableCellStatus` with `severity="neutral"` draws exactly the chip the tables skill asks for (one `Tag`, medium, truncating, a muted dash when empty). `TableCellTags` with one item draws a neutral tag too, but measures with a `ResizeObserver` for overflow, which one value never needs. A bare `Tag` defaults to the primary variant. | A new cell preset that **composes** `TableCellStatus` with the severity fixed to `neutral` (F12-NP-1). It adds no markup of its own, so the look-alikes gate reads it as one part using the other. It is worth an export because the name carries the rule: a category cannot take a severity, so two lists can no longer map one category to two colours, and agents find it under "category". |
| `useReferenceLabels`          | `skills/azion-ui-api-data` § 2 sketches `referenceLabel()` and `resolveMissing()` but ships nothing. `useCollection` loads pages of one collection, not names of another. `useListState` speaks list states. No composable batches a lookup by ids.                                                                                         | A new public composable, `@aziontech/ui/use-reference-labels`. Nothing to extend: the closest, `useCollection`, owns a list's filter, sort and pages, and a name lookup for a column is a second collection beside it.                                                                                                                                                                          |
| `TableCellReference` (option) | `TableCellLink` draws a resolved reference; `StatusIndicator` with `severity="warning"` draws the unresolved one, as the api-data skill says.                                                                                                                                                                                               | Not built: the two existing parts cover the drawing, and the composable gives each cell its state. A cell part would be a third way to draw the same two states.                                                                                                                                                                                                                                |

## `useReferenceLabels` contract

Resolve the ids a list points at to the names of another collection, in the order the api-data
skill gives: the names the page already holds (embedded in the records, or the loaded options of
that collection), then one batched lookup of the ids still missing, then a visible unresolved
state. It is a lifecycle composable ([`composables`](../../../../contributing/rules/composables.md)):
called in a component's `setup` (it reads the locale through `inject`), state per call, `readonly` out, arguments as `MaybeRefOrGetter`, an explicit
exported return type.

It fetches nothing itself. The app passes its own `load`, and the composable only decides when to
call it, as `useCollection` does with its server-mode `fetch`: no HTTP client, no query key, no
cache shared between screens, so it stays inside "Out of scope — the data composable". The cache
lives per call: two tables on one page that point at the same collection each look it up.

```ts
import { useReferenceLabels } from '@aziontech/ui/use-reference-labels'

const { labelOf, stateOf } = useReferenceLabels({
  ids: () => instances.value.map((instance) => instance.function),
  known: () => functionOptions.value,
  load: (ids, { signal }) => api.functions.list({ id__in: ids.join(',') }, { signal }),
  noun: () => t('nouns.function')
})
```

### Options: `UseReferenceLabelsOptions`

| Field          | Type                                                                                            | Required | Meaning                                                                                                                                                                                                                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ids`          | `MaybeRefOrGetter<readonly (ReferenceLabelId \| null \| undefined)[]>`                          | yes      | The ids the screen shows now. `null`, `undefined` and `''` are no id.                                                                                                                                                                                                                                                                            |
| `noun`         | `MaybeRefOrGetter<string>`                                                                      | yes      | What one id points at, lower case, from the app's own translated catalog (`function`, `network list`); it goes into the unknown text.                                                                                                                                                                                                            |
| `known`        | `MaybeRefOrGetter<readonly ReferenceLabelOption[]>`                                             | no       | Names the page already has: embedded in the records, or the loaded options of the collection. They always answer first and are never fetched; an id that turns up here later is `resolved`, whatever a lookup said.                                                                                                                              |
| `knownLoading` | `MaybeRefOrGetter<boolean>`                                                                     | no       | `known` is still loading. While it is true, an id `known` does not answer stays `loading` and no lookup starts, so nothing reads Unknown before the names it could come from arrive.                                                                                                                                                             |
| `load`         | `(ids: string[], context: { signal: AbortSignal }) => Promise<readonly ReferenceLabelOption[]>` | no       | Fetches the names of the ids no other source answered, all in one call (an `id__in` filter or a bulk read). Without it, an id `known` does not answer is `missing`. Entries for ids not asked are ignored; a repeated id keeps its first entry. An API with no `id__in` may fan out inside `load`; the composable still calls it once per batch. |

`ReferenceLabelId` is `string | number`; ids compare as strings, so `1797` and `'1797'` are one id.
`ReferenceLabelOption` is `{ id: ReferenceLabelId; label: string }`. An entry whose `label` is empty or only
whitespace answers nothing: the id stays unresolved, so a resolved reference never draws a dash.

```ts
export type ReferenceLabelId = string | number
export type ReferenceLabelState = 'none' | 'loading' | 'resolved' | 'missing' | 'error'
```

The type prefix is `ReferenceLabel` (one label), the composable `useReferenceLabels` (many); no
check reads composable type names, and `ListStateView` is the same shape.

### Return: `UseReferenceLabelsReturn`

| Field     | Type                                                                 | Meaning                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `labelOf` | `(id: ReferenceLabelId \| null \| undefined) => string`              | The text to show for an id (below).                                                                                                                                                                                                                                                                                                                                                                          |
| `stateOf` | `(id: ReferenceLabelId \| null \| undefined) => ReferenceLabelState` | `none`, `loading`, `resolved`, `missing` (the lookup answered without it), `error` (the lookup threw). `loading` and `error` are the words of `ListStateView` and `CollectionStatus`; the other three are new.                                                                                                                                                                                               |
| `loading` | `Readonly<Ref<boolean>>`                                             | Some current id is `loading` (waiting for `knownLoading`, for mount, for the next microtask or for its lookup), so it always agrees with `stateOf`.                                                                                                                                                                                                                                                          |
| `error`   | `Readonly<Ref<unknown>>`                                             | What the last failed lookup threw, while any current id is in `error`; `null` when none is.                                                                                                                                                                                                                                                                                                                  |
| `reload`  | `() => Promise<void>`                                                | Looks up every current id `known` does not answer again, in one call: revalidate after a save, or Try again. Names already shown stay on screen until the answer replaces them; only `missing` and `error` ids go back to `loading`. It never rejects (a failure shows through `stateOf` and `error`), and before mount, on the server or while `knownLoading` is true it does nothing and resolves at once. |

`labelOf` by state:

| State      | Text                                              | Catalog key                   |
| ---------- | ------------------------------------------------- | ----------------------------- |
| `none`     | empty, so the cell draws its dash                 | —                             |
| `loading`  | the id itself, never Unknown for a lookup not run | —                             |
| `resolved` | the name                                          | —                             |
| `missing`  | `Unknown {noun} (ID {id})`                        | `referenceLabels.unknown`     |
| `error`    | `Name unavailable (ID {id})`                      | `referenceLabels.unavailable` |

An id that is not in the current `ids` is answered from `known` and the answers already fetched;
otherwise it reads as `loading` (or `missing` with no `load`) and starts no lookup.

A failed lookup and a missing id read differently: the first says the name could not be loaded,
the second that the id points at nothing, so a person reports the right problem (V1.2).

### Batching and timing

- Every change of `ids` or `known`, and `knownLoading` turning false, collects the ids that no source answers and that no lookup is
  fetching, marks them `loading` at once, and calls `load` once with all of them on the next
  microtask, so a list that sets its rows in one tick makes one request.
- An id already fetched (`resolved` or `missing`) or `error` is not asked again until `reload()`.
- Each lookup carries a generation. `reload()` aborts the running lookups, starts a new generation
  and asks every current id in one call; an answer from an older generation is dropped, never
  merged. A rejection from an aborted lookup or an older generation never sets `error` and never
  changes a state. The scope's disposal aborts the running lookup too.
- When a `reload()` lookup fails, a name already on screen stays `resolved`; only the ids that
  went back to `loading` turn `error`.
- While `knownLoading` is true an unanswered id is `loading`, with or without `load`.
- Lookups start after mount (`onMounted`), never during setup, and never on the server. On the server and in the first client render an id `known` does not
  answer is `loading` when `load` is given and `missing` when it is not, so server and client
  print the same text and hydration never mismatches.
- The answers live as long as the screen does; a person paging through a long list adds names to
  them, which is a few bytes per id.

### Rendering

The composable draws nothing. In a table: `none` is the cell's muted dash; `loading` is the id in
`TableCellId` (view-table guideline); `resolved` is a `TableCellLink` with the name; `missing` and
`error` are a `StatusIndicator` with `severity="warning"` and `labelOf(id)`, so the state does not
look like data and the id stays readable for support.

### Strings

Two keys in the `referenceLabels` group, read through `useTranslate`, so a `ConfigProvider` above
the screen translates and overrides them. The pt-BR and es forms put the adjective first, so they
never inflect on the noun's gender (they say "not found", a deliberate shift from "unknown" that
reads the same in a cell):

| Key                           | en                           | pt-BR                              | es                                |
| ----------------------------- | ---------------------------- | ---------------------------------- | --------------------------------- |
| `referenceLabels.unknown`     | `Unknown {noun} (ID {id})`   | `Não encontrado: {noun} (ID {id})` | `No encontrado: {noun} (ID {id})` |
| `referenceLabels.unavailable` | `Name unavailable (ID {id})` | `Nome indisponível (ID {id})`      | `Nombre no disponible (ID {id})`  |

### Delivery

- Export `./use-reference-labels` → `src/composables/use-reference-labels/index.ts` (typed, with
  its `types` path), which re-exports `useReferenceLabels`, `UseReferenceLabelsOptions`,
  `UseReferenceLabelsReturn`, `ReferenceLabelId`, `ReferenceLabelOption` and `ReferenceLabelState`, the code in `use-reference-labels.ts` and the test in
  `use-reference-labels.test.ts` beside it.
- A `.size-limit.json` entry `use-reference-labels` at 2.35 KB gzip (measured 2.25 KB: the composable plus the
  `useTranslate` it shares with every component).
- The llms page `llms/composables/use-reference-labels.md`, generated from the typed source.

## Where the parts are used

- `TableCellCategory` replaces the category `Tag` in ten blocks: `detail/detail-domains-card` and
  `edit/edit-resource` (environment), `view/view-table` (environment; `environmentSeverity` is
  removed from its `lib/deployments.ts`), `account/account-deployment-settings`,
  `detail/detail-dns-zone`, `edit/edit-schema`, `dashboard/dashboard-alerts` and
  `account/account-hierarchy` (type), `account/account-activity-history` and
  `dashboard/dashboard-breakdown` (category). The hierarchy type loses its accent, info and neutral
  colours: a level is a category, so all three read in one neutral colour (F12-NP-5).
- `useReferenceLabels` resolves the Function column of `detail/detail-version` (Functions Instances
  tab) from the loaded function options. The sample gains an instance whose function was deleted,
  so the block shows `Unknown function (ID geo-redirect)` as a warning `StatusIndicator` instead of
  a link to nothing.
- The recorded copies in `apps/demos` are left as recorded.

## ui-craft review (2026-12-10)

- **Mechanics.** Flat imports (`@aziontech/ui/table-cell-category`,
  `@aziontech/ui/use-reference-labels`), both exports typed and budgeted; the preset has no style
  of its own, so it cannot drift from `TableCellStatus`.
- **Structure and states.** The category cell has one state beyond its label: an empty value is the
  muted dash of `TableCellStatus`. A reference has five (`none`, `loading`, `resolved`, `missing`,
  `error`) and the block draws each: the id while loading, the link when resolved, the warning
  indicator when missing.
- **Tables.** One status chip per row holds in every touched block: the category reads neutral
  beside the row's status, and no block branches a category's colour any more (rule 10 of
  `ui-craft`: one shape per recurring element, built once).
- **Microcopy.** `Unknown {noun} (ID {id})` and `Name unavailable (ID {id})` are sentence case
  with no full stop, like every cell value; the pt-BR and es forms do not inflect on the noun.
- **Right-to-left and themes.** The label is `dir="auto"`, so a Latin name in an Arabic table keeps
  its own order; colours are the neutral `Tag` and warning indicator roles, unchanged in both
  themes.
- **Keyboard.** Nothing new is focusable: the category is text, and the resolved reference is the
  `TableCellLink` the column already had.
- **Verify.** The browser tests (presets, composable, the eleven blocks) pass with axe. The styled
  visual suite needs a pushed branch to regenerate its baselines (the `baselines-regenerate` CI
  workflow), so the pixels of the eleven blocks and the CellPresets example are not re-baselined in
  this lane (F12-NP-6).
