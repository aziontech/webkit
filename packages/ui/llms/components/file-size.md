---
title: "File Size"
description: "Shows a byte count as a short, readable size (`1.2 MB`) in the reader's locale, so every screen that lists files, objects or data transferred writes sizes the same way instead of formatting its own string."
import: "@aziontech/ui/file-size"
structure: monolithic
stability: preview
url: https://design.azion.run/components/file-size
md_url: https://design.azion.run/components/file-size.md
json_url: https://design.azion.run/components/file-size.json
---

# File Size

> Shows a byte count as a short, readable size (`1.2 MB`) in the reader's locale, so every screen that lists files, objects or data transferred writes sizes the same way instead of formatting its own string. It wraps `formatFileSize` of `useLocale` (binary steps of 1024, one decimal from KB up) and adds what a bare call does not: one translated placeholder for an unknown size, the exact byte count in a machine-readable `value`, a size that never breaks between number and unit, and one tag a block template or a table cell writes. It renders inline text that takes the type of the text around it.

- Import: `import FileSize from '@aziontech/ui/file-size'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [file-size.json](file-size.json)

## Usage

```vue
<script setup>
import FileSize from '@aziontech/ui/file-size'
</script>

<template>
  <FileSize :bytes="1258291" />
</template>
```

## When to use

- A file, object or bucket size in a table cell, a list row or a details list (Storage file browser, deployment assets, uploads).
- Data transferred or stored, stated as one figure inside a sentence or a key-value list.

## When not to use

- A size measured against a limit or a quota: use `meter`.
- A file shown as a card with its name, type and preview: use `file-preview`, which already prints the size.
- A size that is a headline metric with a trend: use `stat-tile`.

## Do

- Use it in an app (`app` channel) only. It is an inline text atom: a docs page writes a size as text and a site band states sizes in its copy, so it is not registered as a content component (`rules/azion-ui-content-channels.md`).
- Pass the raw byte count, never a preformatted string, so the locale and the unit step stay consistent.
- Leave the size empty when the source does not know it; the component prints its own placeholder.

## Related

- [file-preview](file-preview.md): a whole file card; prints its size the same way.
- [meter](meter.md): a reading against a known limit (storage used of the plan).
- [currency-amount](currency-amount.md): the same idea for money.
- `useLocale().formatFileSize`: the formatter this component wraps; call it directly only where a string is needed (an `aria-label`, a message parameter).

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `bytes` | `number` | `undefined` | Byte count to show; left empty, the component prints its unknown-size placeholder. |

## States

- Visual states: `default` (any finite count of zero or more; `0` prints `0 B`), `unknown` (no byte count, or a value that is not a finite number of zero or more)
- `data-unknown` is set when the size is unknown
- It owns no loading, error, disabled, readonly or invalid state: a table or card around it renders `Skeleton` while the size loads

## Accessibility

- Not interactive and not focusable; no keyboard map.
- With a known size the root is a native `data` element whose `value` holds the exact byte count; with an unknown size it is a `span` (a `data` element needs a `value`). Screen readers read the visible text: the formatted size, or the placeholder.
- Extension points: `data-slot="file-size"` and the `data-testid` fallback `file-size` on the root, a consumer `class` merged onto the root by Vue's attribute fallthrough (`cn` would add tailwind-merge, about 10 KB, to a 2 KB entry, and an inline atom has no utility a consumer needs to override), and the exported `FileSizeProps`.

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

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `fileSize.unknown` | `Unknown size` | — |

- Formatting: `Intl.NumberFormat` with `style: 'unit'` through `formatFileSize` of `useLocale`, with the locale from `ConfigProvider`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use wherever a file or an object shows its size, such as a table cell. Pass the raw `bytes` count; it prints sizes from zero bytes to gigabytes.

File: `examples/file-size/default.vue`

### Unknown

Use when the size is not known yet or never will be. With no `bytes` it prints the translated unknown-size placeholder, in muted text.

File: `examples/file-size/unknown.vue`
