---
title: "Status Code"
description: "Use StatusCode only for an HTTP status code or method (200, 404, GET); for resource state use StatusIndicator, and for any other word use Tag."
import: "@aziontech/ui/status-code"
structure: monolithic
stability: ga
url: https://design.azion.run/components/status-code
md_url: https://design.azion.run/components/status-code.md
json_url: https://design.azion.run/components/status-code.json
---

# Status Code

> Use StatusCode only for an HTTP status code or method (200, 404, GET); for resource state use StatusIndicator, and for any other word use Tag. StatusCode shows the HTTP status of a request, optionally preceded by its method, as one compact monospace pill whose colour comes from the status class: informational, success and redirect responses (1xx, 2xx, 3xx) stay neutral, client errors (4xx) take the warning colour and server errors (5xx) the danger colour, so failures stand out in a long request log without every successful row competing for attention. Anything that is not a status from 100 to 599 renders muted, as written. It composes `Tag` for the surface, so its sizes, shape and colours are the tag's; the component owns only the mapping from status to colour and the method plus code layout that every logs table would otherwise repeat.

- Import: `import StatusCode from '@aziontech/ui/status-code'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [status-code.json](status-code.json)

## Usage

```vue
<script setup>
  import StatusCode from '@aziontech/ui/status-code'
</script>

<template>
  <StatusCode
    :code="503"
    method="POST"
  />
</template>
```

## When to use

- A request log, an invocation list or a trace detail shows the HTTP status of each request (`GET 200`, `POST 503`).
- A detail panel summarizes the response of one request next to its timing and size.

## When not to use

- The status is a resource lifecycle (`Active`, `Pending`, `Failed`): use `status-indicator`, or `TableCellStatus` in a table cell.
- The value is a security or incident level: use `severity-tag`.
- A dot that says whether a service is up: use `status-indicator`.

## Do

- Pass the status as it comes from the log (`404` or `'404'`); the component derives the colour, so do not pick a colour per row.
- Pass `method` only when the list mixes methods; a list of `GET` requests reads better with the code alone.
- Keep the column narrow: the pill never wraps and is at most `GET` plus three digits wide for real traffic.

## Related

- [tag](tag.md): the surface StatusCode composes; use it directly for statuses that are not HTTP codes.
- [table](table.md): place StatusCode inside a `#cell-<id>` slot of a request log.
- [severity-tag](severity-tag.md): ordered severity levels with a bar glyph.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `number \| string` | `''` | HTTP status, as a number or a string (`404`, `'404'`). 1xx to 3xx render neutral, 4xx warning, 5xx danger; anything else renders muted as written, empty a dash. |
| `method` | `string` | `''` | Request method shown before the code (`GET`, `POST`), upper-cased. Empty shows the code alone. |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token forwarded to `Tag`; `medium` is 24px tall, `small` is 20px. |

## States

- `data-size` mirrors `size` (set by `Tag`).
- `invalid` mutes the text; an empty `code` shows a dash, any other invalid value shows as written.
- Non-interactive: no hover, focus, active or disabled state.

## Accessibility

- Keyboard map: none.
- ARIA: plain text inside a `span`; the status number carries the meaning, so the colour is never the only cue (WCAG 1.4.1). Screen readers read `POST 503`.

## Right-to-left

- Layout: the pill renders `dir="ltr"` so `GET 404` keeps its order inside right-to-left text; it uses logical gap only.
- Icons: none.
- Keyboard: none.
- User data: the method and code are Latin protocol tokens, isolated with `dir="ltr"`.

## Responsive

- Container queries: none.
- Narrow: `whitespace-nowrap` and `shrink-0`; at most about 9 characters wide, so it fits a 320 px column and a narrow table cell.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Statuses

#### Default

Use for the outcome of a request in a log or a detail panel: a `GET` that returned `200`. A 2xx code stays neutral, so the rows that went wrong stand out.

File: `examples/status-code/default.vue`

#### Informational

Use for a 1xx interim response, such as `101` when a connection switches to WebSocket. It stays neutral, like 2xx and 3xx.

File: `examples/status-code/informational.vue`

#### Redirect

Use for a 3xx response that sends the client elsewhere, such as `301`. It stays neutral.

File: `examples/status-code/redirect.vue`

#### Client error

Use for a 4xx response, a request the client got wrong, such as a `POST` that returned `404`. It takes the warning colour.

File: `examples/status-code/client-error.vue`

#### Server error

Use for a 5xx response, a failure on the server, such as a `PUT` that returned `503`. It takes the danger colour.

File: `examples/status-code/server-error.vue`

### Sizes

#### Sizes

Both sizes side by side on the same request: `small` (20px) for a dense table, `medium` (24px, the default) elsewhere.

File: `examples/status-code/sizes.vue`

### States

#### Invalid

Use when the value is not an HTTP status, such as `n/a` from a log source: it renders muted, as written.

File: `examples/status-code/invalid.vue`

#### Empty

Use for a request with no status yet: an empty `code` shows a dash, muted, so the column keeps its shape.

File: `examples/status-code/empty.vue`

### Content

#### Without method

Use where the method is shown elsewhere or does not matter: leave `method` empty and the code shows alone, here `201`.

File: `examples/status-code/without-method.vue`

### Compositions

#### Request log

Use in the status column of a request log, where the neutral 2xx rows let the client and server errors stand out.

File: `examples/status-code/request-log.vue`
