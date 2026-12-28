---
name: file-size
category: content
structure: monolithic
status: implemented
stability: preview
spec_version: 5
checksum: 4354272d871b5f4855744c68dad12952adbada1b6ec79be2365bdd17fc2f2c58
template: 2
created: 2026-12-10
last_updated: 2026-12-28
---

# FileSize — Component Spec

## Purpose

Shows a byte count as a short, readable size (`1.2 MB`) in the reader's locale, so every screen that lists files, objects or data transferred writes sizes the same way instead of formatting its own string. It wraps `formatFileSize` of `useLocale` (binary steps of 1024, one decimal from KB up) and adds what a bare call does not: one translated placeholder for an unknown size, the exact byte count in a machine-readable `value`, a size that never breaks between number and unit, and one tag a block template or a table cell writes. It renders inline text that takes the type of the text around it.

## When to use

- A file, object or bucket size in a table cell, a list row or a details list (Storage file browser, deployment assets, uploads).
- Data transferred or stored, stated as one figure inside a sentence or a key-value list.

## When NOT to use

- A size measured against a limit or a quota: use `meter`.
- A file shown as a card with its name, type and preview: use `file-preview`, which already prints the size.
- A size that is a headline metric with a trend: use `stat-tile`.

## Related

- `file-preview`: a whole file card; prints its size the same way.
- `meter`: a reading against a known limit (storage used of the plan).
- `currency-amount`: the same idea for money.
- `useLocale().formatFileSize`: the formatter this component wraps; call it directly only where a string is needed (an `aria-label`, a message parameter).

## Best practices

- Use it in an app (`app` channel) only. It is an inline text atom: a docs page writes a size as text and a site band states sizes in its copy, so it is not registered as a content component (`rules/azion-ui-content-channels.md`).
- Pass the raw byte count, never a preformatted string, so the locale and the unit step stay consistent.
- Leave the size empty when the source does not know it; the component prints its own placeholder.

## Usage

```vue
<script setup>
import FileSize from '@aziontech/ui/file-size'
</script>

<template>
  <FileSize :bytes="1258291" />
</template>
```

## Props

| Prop    | Type     | Default   | Required | JSDoc                                                                              |
| ------- | -------- | --------- | -------- | ---------------------------------------------------------------------------------- |
| `bytes` | `number` | undefined | false    | Byte count to show; left empty, the component prints its unknown-size placeholder. |

## Events

None.

## Slots

None.

## States

- Visual states: `default` (any finite count of zero or more; `0` prints `0 B`), `unknown` (no byte count, or a value that is not a finite number of zero or more)
- `data-unknown` is set when the size is unknown
- It owns no loading, error, disabled, readonly or invalid state: a table or card around it renders `Skeleton` while the size loads

## Motion & Animations

_none_

## Tokens

| Region         | Token (TOKENS.md)   |
| -------------- | ------------------- |
| text (unknown) | `var(--text-muted)` |

## Theme gaps

None.

## Accessibility (WCAG 2.2 AA)

- Not interactive and not focusable; no keyboard map.
- With a known size the root is a native `data` element whose `value` holds the exact byte count; with an unknown size it is a `span` (a `data` element needs a `value`). Screen readers read the visible text: the formatted size, or the placeholder.
- Extension points (`CODE_QUALITY.md` § 3.5): `data-slot="file-size"` and the `data-testid` fallback `file-size` on the root, a consumer `class` merged onto the root by Vue's attribute fallthrough (`cn` would add tailwind-merge, about 10 KB, to a 2 KB entry, and an inline atom has no utility a consumer needs to override), and the exported `FileSizeProps`.
- Contrast: the size inherits the surrounding text colour; the unknown placeholder uses `--text-muted`, a documented pair on every surface (`rules/azion-ui-tokens.md` § Contrast).

## Internationalization

| Key                | English source | Override prop |
| ------------------ | -------------- | ------------- |
| `fileSize.unknown` | `Unknown size` | —             |

- Formatting: `Intl.NumberFormat` with `style: 'unit'` through `formatFileSize` of `useLocale`, with the locale from `ConfigProvider`.

## Right-to-left

- Layout: inline text, no physical sides.
- Icons: none.
- Keyboard: none.
- User data: the root carries `dir="auto"`, so a size formatted with Latin digits and unit (`1.2 MB`) keeps its order inside right-to-left text, and a locale that formats with native digits takes its own direction (a fixed `dir="ltr"` would force Latin order on it).

## Responsive

- Container queries: none: inline text.
- Narrow (≤ 640 px or a narrow container): a known size does not wrap between the number and its unit (`whitespace-nowrap`) and uses tabular figures (`tabular-nums`), so sizes line up in a table column; the translated placeholder may wrap (the longest, pt-BR `Tamanho desconhecido`, is 20 characters).
- Touch: not interactive.
- Reflow: a known size is at most about ten characters and the placeholder wraps, so it never causes horizontal scroll at 320 px.

## Performance

- Bundle budget: the `file-size` entry in `.size-limit.json` (`useLocale` included).
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default: the first example, file `default.vue`: a few sizes from bytes to gigabytes.
- Unknown: the unknown-size placeholder, file `unknown.vue`: the one state the component owns, so a reader sees the placeholder before meeting it in a table.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
