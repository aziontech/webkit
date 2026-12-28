---
name: doc-heading
category: docs
structure: monolithic
status: implemented
spec_version: 9
template: 2
checksum: 3bf341026ebd8b6b42ad09fbe445254a1f975082ad89840b5b6109dc09491f35
created: 2026-11-11
last_updated: 2026-12-28
---

# DocHeading — Component Spec

## Purpose

A documentation section heading that is also the link to itself. The whole text links to its own `anchor` (the heading's `id`), so a reader can copy the URL to the section; a rule under the text and a chain glyph after it appear on hover and keyboard focus without taking layout. The click goes through `useHeadingNavigation`, so the page decides how to scroll; with no page it falls back to the native hash jump. MDX renderers and hand-composed pages both render headings through it, so the two authoring paths cannot drift. Inside `DocLayout`, a level 2 or 3 heading with an `anchor` registers itself (through `useHeadingOutline`) as an entry of the layout's "On this page" rail, with its rendered text and its level, once it mounts, and leaves the rail when it unmounts; the page never lists its headings anywhere else.

## When to use

- Use DocHeading only for h2/h3 inside documentation pages; a console page band uses Subheader.
- Every `h2`–`h4` on a docs page that the page rail lists.
- Section headings on a designed docs page composed in Vue.

## When NOT to use

- For the page title: use `DocPageHeader`.
- On marketing pages: use `ModuleHeader`.

## Related

- `DocTableOfContents`: the rail that points at the ids.
- `useHeadingNavigation`: the page-provided scroll handler.
- `DocProse`: skips `[data-doc-anchor]` in its link rules.

## Best practices

- Give every heading a stable, slug-like `anchor`.
- Without an `anchor` the heading renders plain text with no anchor (a link to nowhere is never drawn) and stays out of the layout's outline; a page with no outline rail (the docs home) leaves its headings unanchored.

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

## Props

| Prop     | Type               | Default | Required | JSDoc                                                                                                                             |
| -------- | ------------------ | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `level`  | `1 \| 2 \| 3 \| 4` | `2`     | false    | Heading level; drives the tag and the prose type scale.                                                                           |
| `anchor` | `string`           | `''`    | false    | In-page anchor: the heading's id, what the page rail entry and the copied URL point at. Empty renders the heading without a link. |
| `label`  | `string`           | `''`    | false    | Fallback text when the default slot is empty.                                                                                     |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes             |
| --------- | ----- | ----------------- |
| `default` | —     | The heading text. |

## States

- `data-doc-heading` mirrors `level` for the `DocProse` type scale.
- Hover and focus-visible reveal the underline and the link glyph.

## Motion & Animations

The glyph fades in with `transition-opacity duration-moderate-01`; `motion-reduce:transition-none`.

## Tokens

| Region        | Token (TOKENS.md)                     |
| ------------- | ------------------------------------- |
| underline     | `var(--border-strong)`                |
| glyph         | `var(--text-muted)`, `.text-label-md` |
| focus         | `var(--ring-color)`                   |
| scroll margin | `var(--spacing-lg)`                   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- A real `h1`–`h4`; the link name is the heading text (the glyph is `aria-hidden`).
- Keyboard: `Tab` reaches the link, `Enter` follows it; the focus outline is visible.
- Touch target: the link answers across at least 24px of height with a mouse and 44 by 44px on a coarse pointer, through a hidden hit area; the heading does not grow.
- The glyph meets 3:1 as a non-text indicator only when shown; the text keeps the heading colour.

## Internationalization

- Built-in strings: none. Every visible string is content and arrives through props or slots, so the page supplies it in its own language.

## Right-to-left

- Layout: the glyph sits at the inline end (`ms-*`).
- Icons: `az-link` is not mirrored.
- Keyboard: unchanged.

## Responsive

- Plain inline flow, so a long heading wraps with the glyph trailing the last word.

## Performance

- Bundle budget: the `doc-heading` entry in `.size-limit.json`.

## Examples

- Default: an `h2` with an anchor, inside `DocProse`, which owns the type scale.
- Levels: `h1` to `h4`, inside `DocProse`, so each level shows its size.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
