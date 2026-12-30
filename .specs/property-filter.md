---
name: property-filter
category: data
structure: monolithic
status: implemented
spec_version: 17
template: 2
checksum: 57c8bc97a1d872a90ed2976360baf703736085191c86bfbd24fb29b26d7d3769
created: 2026-11-11
last_updated: 2026-12-30
---

# PropertyFilter — Component Spec

## Purpose

One field that filters a collection by properties and free text. Typing suggests a property, then an operator, then a value, and each choice becomes a removable token (`Status = Active`); text typed without a property becomes a free-text token. Two or more tokens combine with Match all (and) or Match any (or). With `mode="query"` the same field edits one query string instead (`level = Error AND method = GET`): suggestions follow the word at the caret (a field, an operator, a value, then AND or OR), a check explains what is wrong under the field, and Enter submits the text with its flat token list. Tokens mode also builds one level of nested conditions (`grouped`: each group has its own Match all / Match any, and the groups combine with the query's operation, `(Status = Active or Status = Paused) and (Region = US East or Region = EU West)`), fetches the values of a property as the person types (`loadValues`, with a loading and an error row and a count per value), groups the operator suggestions (Equality, Comparison, Text match), and hands the value of a property marked `customValue` to the `value` slot (a date picker, a number range). It edits a `PropertyFilterQuery` and never filters anything itself: `useCollection` (or the server) applies the query, and `propertyFilterProps` binds the query, the properties and the match count in one `v-bind`.

## When to use

- Use PropertyFilter when people type queries with operators (Status = Active, Requests > 100) or free text they want to keep.
- A list or table that people narrow by several fields at once (status, region, owner) and by text.
- Any collection driven by `useCollection`, client or server mode.
- Filters that must survive a reload or a shared link: the query serializes into the URL through `useCollection`.
- With `mode="query"`: an explorer (events, logs) whose users type queries by hand, keep and reuse them as text, or need a grammar of the product (pass `validate` and `suggest`).

## When NOT to use

- A single text search over a short list: use `input` bound to `filterProps`.
- A few fixed choices always on screen: use `toggle-group` or `chip` filters.
- Inside a DataTable toolbar, `TableFilter type="property"` renders this field wired to the table's filters; bind PropertyFilter to `useCollection` yourself only for OR queries or free text.
- Faceted picks from a known set of values per field (status, region, owner), shown as chips: use `filter-menu`. PropertyFilter is for expression search: typed tokens, operators, free text and a query people keep as text.

## Related

- `use-collection`: applies the query; `propertyFilterProps` is the binding.
- `table`: the collection it usually filters.
- `card-list`: the card form of a collection.
- `collection-preferences`: the panel that sits beside it in the controls row.

## Best practices

- Give every property with a closed set of values its `options`, so values are suggested and tokens print labels.
- Set `type: 'number'` or `type: 'date'` on ordered properties to offer `>`, `<`, `>=`, `<=`.
- Bind `totalCount` so people hear how many items match after each change.
- Turn on `grouped` only when people need both and and or in one filter; most filters read better flat.
- Use `loadValues` when a property has too many values to ship (hostnames, users); return at most a few dozen per call, already filtered by the typed text, with `count` when the server knows it.
- Mark a property `customValue` when its value is easier to pick than to type (a date), and render the editor in the `value` slot; call `apply` with the value text.
- Name the field after the collection (`aria-label="Filter resources"`).
- In query mode, fields are written by `key` (no spaces); quote values that hold spaces or operator characters (`"edge cache"`). Apply the `query` of `submit` when it is not null; keep the `text` for saved and recent queries.
- A product grammar (`like`, `between`, parentheses) passes `validate` and `suggest`; `submit` then carries `query: null` for text the built-in grammar cannot flatten, and the product parses `text` itself.

## Usage

```vue
<script setup>
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { ref } from 'vue'

  const properties = [
    { key: 'status', label: 'Status', options: [{ value: 'Active' }, { value: 'Inactive' }] },
    { key: 'requests', label: 'Requests', type: 'number' }
  ]
  const query = ref({ tokens: [], operation: 'and' })
</script>

<template>
  <PropertyFilter
    v-model:query="query"
    :properties="properties"
    :total-count="12"
  />
</template>
```

Groups, async values and a custom value editor:

```vue
<script setup>
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { ref } from 'vue'

  const properties = [
    { key: 'host', label: 'Host' },
    { key: 'created', label: 'Created', type: 'date', customValue: true }
  ]
  const query = ref({ tokens: [], operation: 'and' })
  const loadValues = async (property, text) => {
    const response = await fetch(`/api/values?key=${property.key}&q=${encodeURIComponent(text)}`)
    return response.json()
  }
</script>

<template>
  <PropertyFilter
    v-model:query="query"
    :properties="properties"
    :load-values="loadValues"
    grouped
  >
    <template #value="{ property, apply }">
      <input
        v-if="property.key === 'created'"
        type="date"
        aria-label="Created"
        @change="apply($event.target.value)"
      />
    </template>
  </PropertyFilter>
</template>
```

Query mode:

```vue
<template>
  <PropertyFilter
    v-model:text="text"
    mode="query"
    :properties="properties"
    @submit="(event, { query }) => query && (applied = query)"
  />
</template>
```

## Props

| Prop             | Type                                                                             | Default    | Required | JSDoc                                                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------- | ---------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `properties`     | `FilteringProperty[]`                                                            | `[]`       | false    | Properties the suggestions offer, with their operators and values.                                                                                                                                         |
| `totalCount`     | `number`                                                                         | undefined  | false    | Items that match the query, announced next to the tokens. Hidden when unset.                                                                                                                               |
| `placeholder`    | `string`                                                                         | `''`       | false    | Placeholder of the field. Empty uses the locale catalog.                                                                                                                                                   |
| `ariaLabel`      | `string`                                                                         | `''`       | false    | Accessible name of the field. Empty uses the locale catalog.                                                                                                                                               |
| `freeText`       | `boolean`                                                                        | `true`     | false    | Accepts typed text with no property as a free-text token.                                                                                                                                                  |
| `disabled`       | `boolean`                                                                        | `false`    | false    | Disables the field and the tokens.                                                                                                                                                                         |
| `mode`           | `'tokens' \| 'query'`                                                            | `'tokens'` | false    | `tokens` turns each choice into a token; `query` edits one query string.                                                                                                                                   |
| `validate`       | `(text: string) => string`                                                       | undefined  | false    | Checks the query string in query mode: '' when valid, else the message shown under the field. Replaces the built-in check.                                                                                 |
| `suggest`        | `(text: string, caret: number) => PropertyFilterQuerySuggestion[]`               | undefined  | false    | Suggestions for the word at the caret in query mode. Replaces the built-in field, operator, value and AND / OR suggestions.                                                                                |
| `grouped`        | `boolean`                                                                        | `false`    | false    | Tokens mode: tokens go into groups with their own Match all / Match any; Add group starts the next one.                                                                                                    |
| `showOperations` | `boolean`                                                                        | `true`     | false    | Shows the Match all / Match any toggle; false keeps the tokens combined with AND (a model that holds only AND conditions, such as a table's filters).                                                      |
| `loadValues`     | `(property: FilteringProperty, text: string) => Promise<PropertyFilterOption[]>` | undefined  | false    | Fetches the values of a property for the typed text, after the operator. Replaces its `options` in the suggestions.                                                                                        |
| `showClear`      | `boolean`                                                                        | `true`     | false    | Shows the Clear filters button and the match count beside the tokens; false while the host shows its own no-match state with the way back, so the page offers one Clear filters, not two.                  |

Types (from `@aziontech/ui/use-collection`): `PropertyFilterQuery = { tokens: PropertyFilterToken[]; operation: 'and' | 'or' }`; `PropertyFilterToken = { propertyKey?: string; operator: '=' | '!=' | ':' | '!:' | '^' | '!^' | '>' | '<' | '>=' | '<='; value: string }`; `FilteringProperty = { key: string; label: string; operators?: PropertyFilterOperator[]; options?: PropertyFilterOption[]; type?: 'text' | 'number' | 'date'; customValue?: boolean }`; `PropertyFilterOption = { value: string; label?: string; count?: number }`. Since v4, `PropertyFilterQuery` may carry `groups?: PropertyFilterTokenGroup[]` (`{ tokens, operation }`): each group is one condition next to the tokens, combined with the query's `operation`; `useCollection` matches it, sends it to `fetch` and keeps it in the URL (`groups` key). From `@aziontech/ui/property-filter`: `PropertyFilterQuerySuggestion = { label: string; insert: string; description?: string }` (`insert` replaces the word at the caret); `PropertyFilterSubmit = { text: string; query: PropertyFilterQuery | null }`.

Built-in query grammar: `clause (AND | OR clause)*`, where a clause is `<property key> <operator> <value>` or a lone value (free text, when `freeText`). Operators are the token operators (`=`, `!=`, `:`, `!:`, `^`, `!^`, `>`, `<`, `>=`, `<=`), limited to those of the property; values are a word or a quoted string (`"…"` or `'…'`); AND and OR are case-insensitive. Errors, first one wins: unknown field, operator that does not apply, missing operator, missing value, missing AND / OR, dangling AND / OR, unclosed quote. `query` in `submit` is the token list when every connective is the same (AND gives `and`, OR gives `or`), `{ tokens: [], operation }` for an empty text, and `null` when AND and OR mix or the text does not parse.

## v-model

| Model           | Type                  | Default                            | Emits          | Notes                                                                                                                                                       |
| --------------- | --------------------- | ---------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:query` | `PropertyFilterQuery` | `{ tokens: [], operation: 'and' }` | `update:query` | Via `defineModel('query')`. A token was added or removed, the operation changed, or all cleared. Tokens mode only. Unbound, the field keeps its own tokens. |
| `v-model:text`  | `string`              | `''`                               | `update:text`  | Via `defineModel('text')`. The query string changed (typing, a suggestion, Escape clearing). Query mode only. Unbound, the field keeps its own text.        |

## Events

| Event    | Payload                                                 | Notes                                                                                             |
| -------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `submit` | `(event: KeyboardEvent, payload: PropertyFilterSubmit)` | Enter with no active suggestion and a valid query; `event` is the Enter keydown. Query mode only. |

## Slots

| Slot    | Scope                                                                                               | Notes                                                                                                                                                                                      |
| ------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value` | `{ property: FilteringProperty, operator: PropertyFilterOperator, apply: (value: string) => void }` | Tokens mode. Rendered under the field, in a named `group`, once the typed text has a property marked `customValue` and an operator; `apply` adds the token and returns focus to the field. |

## States

- Visual states: `default`, `focus-visible`, `open` (suggestions shown), `disabled`, `invalid` (query mode: after Enter or blur on a query that fails the check, then live until it passes or is cleared)
- `data-mode` on the field wrapper mirrors `mode`; query mode sets the typed text in the code type through the field's `monospace` prop (`text-field-code`, 12 px on a mouse and 16 px on coarse pointers)
- `aria-expanded` on the field mirrors the open suggestions; `data-active` marks the active option
- `data-disabled` mirrors the `disabled` prop; while disabled nothing is added, removed or submitted (no `update:query`, no `submit`)
- `loading` (values): a `Loading values` row with a spinner in the suggestions while `loadValues` is pending, `aria-busy` on the listbox; `error`: a `Could not load values` row when it rejects. A newer call wins over a stale one.
- Applied filters: All the chips sit on one line, whatever their number: the strip scrolls sideways inside the width of the filter, with no scrollbar and a fade on each edge that has more chips. On a mouse an arrow (`propertyFilter.previous`, `propertyFilter.next`) sits over each such edge and moves about one view on; a trackpad and a wheel with Shift scroll it too. On touch the arrows are hidden and a finger scrolls it. A new chip scrolls into view; removing one leaves the scroll position alone. Clear filters, Add group, the Match toggle and the count stay outside the scroller, so Clear filters is always in reach. The first chip lines up with the start edge of the field.
- Token chips are `Chip` `size="small"` (24 px), below the field's 32 px on every device, and hold their text to `--container-xs`.
- `data-overflow-start` / `data-overflow-end` on the strip's fade layer mark a side with more chips.
- Grouped (`grouped`): each group is a bordered `group` (`data-testid="…__group"`); a pending new group shows a dashed `New group` chip until its first token.
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the suggestion panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Motion & Animations

| Trigger           | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| suggestions open  | `animate-popup-scale-in`                                          | semantic (150ms · cubic-bezier)                        | `motion-reduce:animate-none`    |
| suggestions close | `animate-popup-scale-out`                                         | semantic (110ms · cubic-bezier)                        | `motion-reduce:animate-none`    |
| option hover      | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |
| values loading    | inherits from `Spinner`                                           | inherits from `Spinner`                                | inherits from `Spinner`         |
| strip arrow       | `animate-fade-in`                                                 | semantic                                               | `motion-reduce:animate-none`    |

## Tokens

| Region                   | Token (TOKENS.md)                                                 |
| ------------------------ | ----------------------------------------------------------------- |
| suggestions surface      | `var(--bg-surface-raised)`                                        |
| suggestions border       | `var(--border-default)`                                           |
| suggestions shadow       | `var(--shadow-xs)`                                                |
| active option            | `var(--bg-hover)`                                                 |
| row fill inset (2px gap) | `border-y border-transparent bg-clip-padding`                     |
| muted text               | `var(--text-muted)`                                               |
| gaps                     | `var(--spacing-xs)`                                               |
| shape                    | `var(--shape-control)`                                            |
| group border             | `var(--border-default)`                                           |
| group padding            | `var(--spacing-2xs)` / `var(--spacing-xs)`                        |
| value count              | `.text-label-sm` + `var(--text-muted)`, `tabular-nums`            |
| section heading          | `.text-label-sm` + `var(--text-muted)`                            |
| error row icon | `var(--danger-mark)` |
| value editor             | `var(--border-default)`, `var(--bg-surface)`, `var(--spacing-xs)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the field's own `focus-within` ring (from `input`); tokens and buttons keep theirs.
- Page search key: while mounted and not `disabled`, the filter registers `/` with `useShortcuts` (listed in `ShortcutsDialog` as `propertyFilter.focusShortcut`, Focus search), so `/` focuses the field from anywhere on the page, never while typing in another field, with `⌘`, `Ctrl` or `Alt` held, or from inside a modal layer that does not hold the filter (the console keyboard standard, `rules/azion-ui-keyboard.md`). While the key is live (the keyboard-shortcuts switch on, the filter not `disabled`) the field carries `aria-keyshortcuts="/"`; an `aria-keyshortcuts` the host passes (a key of its own that focuses the filter) lands on the field after it, never on the wrapper. Since spec v14. Tests: `property-filter.test.ts` › page search key.
- Keyboard map (query mode): typing opens the suggestions for the word at the caret; `ArrowDown`/`ArrowUp` move the active option (wrapping); `Enter` applies the active option (it replaces the word and moves the caret after it) or submits the query; `Escape` closes the suggestions, then clears the text; `ArrowLeft`/`ArrowRight`, `Home`/`End` and clicks move the caret and the suggestions follow it; `Backspace` only edits text. In both modes the active option is scrolled into view as it moves (`block: 'nearest'`), and keys are IME-safe: `Enter` and `Escape` are ignored while an input method is composing (they pick or dismiss its candidate).
- An `aria-describedby` (and an `aria-keyshortcuts`) passed to `PropertyFilter` lands on the field (the `combobox`), not on the wrapper, so a note the host draws outside the filter (`CollectionControls`' note about properties that do not filter) describes the element that takes focus; every other attribute stays on the wrapper. Since spec v13.
- In query mode an invalid query sets `aria-invalid` on the field and adds the message under the field to its `aria-describedby`, after any id the host passed, and the message is spoken through the page's one live region (`useAnnouncer`, `CODE_QUALITY.md` § 3.8) when it appears or changes; the token group is not rendered.
- Keyboard map (tokens mode): typing opens the suggestions; `ArrowDown`/`ArrowUp` move the active option (wrapping); `Enter` applies the active option or commits the typed text: the whole name of a property (its label or its key, any case, nothing after it) moves on to that property's operators as picking it would, a complete `property operator value` adds that token (with `=` and `!=`, the label of an option, any case, adds that option's value), and other text becomes a free-text token when `freeText`, also when it starts with a property's name (`Status page`); an unfinished operator (`Status !`) or a missing value (`Status =`) adds nothing. Adding a token (by `Enter`, a click or the `value` slot) closes the suggestions, so the list never covers the new token; typing or `ArrowDown` opens them again; `Escape` closes the suggestions, then clears the text; `Backspace` in an empty field removes the last token (with `grouped`: cancels a pending new group first, then removes the last token of the last group).
- Operator suggestions sit in named `group`s (Equality, Comparison, Text match) inside the listbox; the arrows move across groups as one list.
- Keyboard map (chip strip): `Tab` reaches every remove button; `ArrowRight` / `ArrowLeft` (swapped under `rtl`), `Home` and `End` move between them. The chip that takes focus scrolls into view. The arrows at the edges are out of the tab order. While the filter is `disabled` and some chips are out of view, the strip itself is a tab stop, so the browser's arrow keys scroll it.
- Focus after a removal: removing a token moves focus to the remove button now at its place (or the last one); removing the last token and Clear filters return focus to the field with the suggestions closed.
- `grouped`: each group is a `group` named `Filter group <n>`; its Match all / Match any toggle is named `Combine filters in group <n>`; Add group is a button that returns focus to the field.
- `value` slot: its wrapper is a `group` named `Value of <property>`; the editor inside owns its own keyboard.
- ARIA: the field is a `combobox` (`aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`); the suggestions are a named `listbox` of `option`s with `aria-selected` on the active one; the tokens sit in a named `group`; each token's remove button is named `Remove <token>`; the match count is plain text, and each new count is spoken through the page's one live region (`useAnnouncer`, `propertyFilter.matches`) instead of a `status` region of its own (`CODE_QUALITY.md` § 3.8).
- Option targets are 32 px high (44 px on `pointer: coarse`).
- Contrast ≥4.5:1 from the semantic text tokens.
- WAI-ARIA patterns: `combobox`.

## Internationalization

| Key                                                    | English source                                                                                | Override prop |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ------------- |
| `propertyFilter.label`                                 | Filter                                                                                        | `ariaLabel`   |
| `propertyFilter.focusShortcut`                         | Focus search                                                                                  | —             |
| `propertyFilter.placeholder`                           | Filter by property or text                                                                    | `placeholder` |
| `propertyFilter.suggestions`                           | Suggestions                                                                                   | —             |
| `propertyFilter.useText`                               | Use: “{text}”                                                                                 | —             |
| `propertyFilter.properties`                            | Properties                                                                                    | —             |
| `propertyFilter.values`                                | Values                                                                                        | —             |
| `propertyFilter.tokens`                                | Applied filters                                                                               | —             |
| `propertyFilter.previous`                              | Previous filters                                                                              | —             |
| `propertyFilter.next`                                  | Next filters                                                                                  | —             |
| `propertyFilter.operation`                             | Combine filters                                                                               | —             |
| `propertyFilter.matchAll` / `matchAny`                 | Match all / Match any                                                                         | —             |
| `propertyFilter.and` / `or`                            | and / or                                                                                      | —             |
| `propertyFilter.clear`                                 | Clear filters                                                                                 | —             |
| `propertyFilter.matches`                               | {count} match / {count} matches (plural)                                                      | —             |
| `propertyFilter.equals` … `lessOrEqual`                | operator names (Equals, Contains, …)                                                          | —             |
| `propertyFilter.equality` / `comparison` / `textMatch` | Equality / Comparison / Text match (operator groups)                                          | —             |
| `propertyFilter.addGroup` / `newGroup`                 | Add group / New group                                                                         | —             |
| `propertyFilter.group`                                 | Filter group {index}                                                                          | —             |
| `propertyFilter.groupOperation`                        | Combine filters in group {index}                                                              | —             |
| `propertyFilter.loadingValues` / `valuesError`         | Loading values / Could not load values                                                        | —             |
| `propertyFilter.valueEditor`                           | Value of {property}                                                                           | —             |
| `propertyFilter.queryLabel`                            | Query                                                                                         | `ariaLabel`   |
| `propertyFilter.queryPlaceholder`                      | Type a query, for example status = Active AND requests > 10                                   | `placeholder` |
| `propertyFilter.queryFields`                           | Fields                                                                                        | —             |
| `propertyFilter.queryAll` / `queryAny`                 | Every condition matches / Any condition matches (AND / OR)                                    | —             |
| `propertyFilter.unknownField` … `unclosedQuote`        | the built-in check messages (`{field}`, `{operator}`, `{word}`, `{connective}`, `{position}`) | `validate`    |

- Formatting: value counts use `Intl.NumberFormat` of the active locale; the match count goes through the plural rules and number format of the active locale (`Intl.PluralRules`, `Intl.NumberFormat`).

## Right-to-left

- Layout: logical utilities only (`ms-auto`, `text-start`, `ps-`/`pe-` from `input`); the suggestions anchor to the start edge of the field.
- Icons: the filter glyph is not mirrored.
- Keyboard: `ArrowDown`/`ArrowUp` are not direction-dependent; `ArrowLeft`/`ArrowRight` between chips follow the reading direction (`logicalArrowKey`). The chip strip starts on the right, and its fades and arrows follow.
- User data: suggestion labels sit in `<bdi>` so a value in another script does not reorder the line.
- Query mode: the query string keeps `dir="auto"` from `input`, so a Latin query stays left-to-right inside a right-to-left page; the message sits at the start and the match count at the end (`ms-auto`).
- Teleported content: the teleported suggestions listbox binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.

## Responsive

- Container queries: `@container/property-filter` on the root; the row under the field wraps its controls below `--container-3xl`; the chips stay on one line.
- Narrow (≤ 640 px or a narrow container): the field takes the full width, the chips scroll on one line with Clear filters beside them, and the Match toggle and the count take the next line.
- Touch: options are 44 px high on `pointer: coarse`; the typed text and the options use `text-field` (`text-field-code` in query mode), 16 px on a coarse pointer, so iOS Safari does not zoom the page on focus. A chip's remove button answers across 24 × 24 px with a mouse and 44 × 44 px on touch, and the gap between the chips keeps two targets apart; nothing depends on hover.
- Reflow: the page has no horizontal scroll at 320 px and 200 % zoom (only the chip strip scrolls); long tokens truncate inside the chip.

## Performance

- Bundle budget: the `property-filter` entry in `.size-limit.json` (it carries `input`, `chip`, `button`, `toggle-group`, `spinner` and the placement composable).
- Query mode: the lexer and the checker run once per keystroke over the text (linear in its length); no editor library.
- Runtime budget: suggestions recompute per keystroke over the properties and their options, and the list renders at most 100 rows (the typed-text row always stays last), so a property with thousands of values stays responsive; typing narrows the rest. The `PropertyFilter with 1k values` scenario of `performance.test.ts` measures it.
- `loadValues`: one call per keystroke at the value step; stale responses are dropped by a request id. Debounce in the consumer when the server needs it.
- Groups: matching is linear in tokens; `useCollection` evaluates each group once per item.
- Heavy parts: none; the suggestions are teleported and positioned by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## Examples

- Default: tokens, operation and count.
- WithCollection: bound to `useCollection` and a `Table`; justified because the binding is the main use.
- QueryMode: `mode="query"` with a match count; justified because the mode changes the whole interaction.
- ManyFilters: eight tokens in one narrow field; justified because the strip only scrolls when the tokens outgrow the field.
- Disabled: applied tokens shown read-only; justified because `disabled` locks every control and the state must be visible.
- Groups: `grouped` with two groups bound to `useCollection`; justified because nested and / or is a separate interaction (Add group, per-group toggle).
- AsyncValues: `loadValues` with counts, the loading row and an error, plus a `customValue` date property in the `value` slot; justified because neither the async states nor the slot are reachable from another example.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
