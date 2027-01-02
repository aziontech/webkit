# Property Filter API

> The sections of [Property Filter](../property-filter.md) this page holds in full: props, events and slots.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `properties` | `FilteringProperty[]` | `[]` | Properties the suggestions offer, with their operators and values. |
| `totalCount` | `number` | `undefined` | Items that match the query, announced next to the tokens. Hidden when unset. |
| `placeholder` | `string` | `''` | Placeholder of the field. Empty uses the locale catalog. |
| `ariaLabel` | `string` | `''` | Accessible name of the field. Empty uses the locale catalog. |
| `freeText` | `boolean` | `true` | Accepts typed text with no property as a free-text token. |
| `disabled` | `boolean` | `false` | Disables the field and the tokens. |
| `mode` | `'tokens' \| 'query'` | `'tokens'` | `tokens` turns each choice into a token; `query` edits one query string. |
| `validate` | `(text: string) => string` | `undefined` | Checks the query string in query mode: '' when valid, else the message shown under the field. Replaces the built-in check. |
| `suggest` | `(text: string, caret: number) => PropertyFilterQuerySuggestion[]` | `undefined` | Suggestions for the word at the caret in query mode. Replaces the built-in field, operator, value and AND / OR suggestions. |
| `grouped` | `boolean` | `false` | Tokens mode: tokens go into groups with their own Match all / Match any; Add group starts the next one. |
| `showOperations` | `boolean` | `true` | Shows the Match all / Match any toggle; false keeps the tokens combined with AND (a model that holds only AND conditions, such as a table's filters). |
| `loadValues` | `(property: FilteringProperty, text: string) => Promise<PropertyFilterOption[]>` | `undefined` | Fetches the values of a property for the typed text, after the operator. Replaces its `options` in the suggestions. |
| `showClear` | `boolean` | `true` | Shows the Clear filters button and the match count beside the tokens; false while the host shows its own no-match state with the way back, so the page offers one Clear filters, not two. |

Two-way values (`v-model:query`, `v-model:text`) are in [v-model](../property-filter.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `submit` | `(event: KeyboardEvent, payload: PropertyFilterSubmit)` | Enter with no active suggestion and a valid query; `event` is the Enter keydown. Query mode only. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `value` | { property: FilteringProperty, operator: PropertyFilterOperator, apply: (value: string) => void } | Tokens mode. Rendered under the field, in a named `group`, once the typed text has a property marked `customValue` and an operator; `apply` adds the token and returns focus to the field. |
| `actions` | — | Controls of the same collection (a period, a refresh, a download) on the line of the field, after it and aligned to its top. They keep their own width and the field takes the rest; the tokens, the error and the value editor keep the full width under both. |
