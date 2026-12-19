---
title: "Doc Heading"
description: "A documentation section heading that is also the link to itself."
import: "@aziontech/ui/doc-heading"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-heading
md_url: https://design.azion.run/components/doc-heading.md
json_url: https://design.azion.run/components/doc-heading.json
---

# Doc Heading

> A documentation section heading that is also the link to itself. The whole text links to its own `anchor` (the heading's `id`), so a reader can copy the URL to the section; a rule under the text and a chain glyph after it appear on hover and keyboard focus without taking layout. The click goes through `useHeadingNavigation`, so the page decides how to scroll; with no page it falls back to the native hash jump. MDX renderers and hand-composed pages both render headings through it, so the two authoring paths cannot drift. Inside `DocLayout`, a level 2 or 3 heading with an `anchor` registers itself (through `useHeadingOutline`) as an entry of the layout's "On this page" rail, with its rendered text and its level, once it mounts, and leaves the rail when it unmounts; the page never lists its headings anywhere else.

- Import: `import DocHeading from '@aziontech/ui/doc-heading'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [doc-heading.json](doc-heading.json)

## Usage

```vue
<script setup>
  import DocHeading from '@aziontech/ui/doc-heading'
</script>

<template>
  <DocHeading
    :level="2"
    anchor="purge-by-url"
    >Purge by URL</DocHeading
  >
</template>
```

## When to use

- Use DocHeading only for h2/h3 inside documentation pages; a console page band uses Subheader.
- Every `h2`–`h4` on a docs page that the page rail lists.
- Section headings on a designed docs page composed in Vue.

## When not to use

- For the page title: use `DocPageHeader`.
- On marketing pages: use `ModuleHeader`.

## Do

- Give every heading a stable, slug-like `anchor`.
- Without an `anchor` the heading renders plain text with no anchor (a link to nowhere is never drawn) and stays out of the layout's outline; a page with no outline rail (the docs home) leaves its headings unanchored.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `id` is now `anchor`.

## Related

- `DocTableOfContents`: the rail that points at the ids.
- `useHeadingNavigation`: the page-provided scroll handler.
- `DocProse`: skips `[data-doc-anchor]` in its link rules.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `level` | `1 \| 2 \| 3 \| 4` | `2` | Heading level; drives the tag and the prose type scale. |
| `anchor` | `string` | `''` | In-page anchor: the heading's id, what the page rail entry and the copied URL point at. Empty renders the heading without a link. |
| `label` | `string` | `''` | Fallback text when the default slot is empty. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The heading text. |

## States

- `data-doc-heading` mirrors `level` for the `DocProse` type scale.
- Hover and focus-visible reveal the underline and the link glyph.

## Accessibility

- A real `h1`–`h4`; the link name is the heading text (the glyph is `aria-hidden`).
- Keyboard: `Tab` reaches the link, `Enter` follows it; the focus outline is visible.
- The glyph meets 3:1 as a non-text indicator only when shown; the text keeps the heading colour.

## Right-to-left

- Layout: the glyph sits at the inline end (`ms-*`).
- Icons: `az-link` is not mirrored.
- Keyboard: unchanged.

## Responsive

- Plain inline flow, so a long heading wraps with the glyph trailing the last word.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a section heading a reader may link to: the heading links to itself. Hover or focus it to see the underline and the link glyph; neither takes layout. Set it in `DocProse`, which owns the heading type scale; a bare `DocHeading` renders at the surrounding text size.

File: `examples/doc-heading/default.vue`

### Levels

Pick the `level` that matches the outline of the page. Levels one to four are each a real heading tag with its own anchor, here inside `DocProse` so each level takes its size from the prose scale.

File: `examples/doc-heading/levels.vue`
