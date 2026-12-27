---
title: Tag
description: "Use Tag for a read-only category or outcome word on an item (Production, Beta, Allowed) that is not a lifecycle state."
import: "@aziontech/ui/tag"
structure: monolithic
stability: ga
url: https://design.azion.run/components/tag
md_url: https://design.azion.run/components/tag.md
json_url: https://design.azion.run/components/tag.json
---

# Tag

> Use Tag for a read-only category or outcome word on an item (Production, Beta, Allowed) that is not a lifecycle state. The state of a resource is a StatusIndicator, a number is a Badge, a removable or selectable token is a Chip, and a level on the critical to info scale is a SeverityTag. A compact, read-only word on an item, colored by its brand look `variant` or its status colour `severity` so the category or outcome reads at a glance (Production in `variant="primary"`, Blocked in `severity="danger"`). It takes an optional leading icon and two sizes, and has one shape; it never counts, and it is static unless `href` makes it the link to the one record its word names: a version of a resource (`az az-tag` beside the resource name) that opens the resource at that version.

- Import: `import Tag from '@aziontech/ui/tag'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [tag.json](tag.json)

## Usage

```vue
<script setup>
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <Tag
    label="Label"
    variant="primary"
    size="medium"
  />
</template>
```

## When to use

- Label or categorize an item with a short descriptive text, optionally with a leading icon.
- Pick the colour from one of two sets, never both on one tag: `severity` when the word is an outcome or a status (`neutral`, `info`, `success`, `warning`, `danger`), `variant` when it is a category that needs emphasis (`primary`, `accent`, `contrast`). `severity` wins when both are set.
- The logo orange (`variant="primary"`) marks **one** value per list or card. When several values need emphasis, use `severity` or `accent`.

## When not to use

- It is purely a count: use `badge`. A live or resource status with its dot: use `status-indicator`.
- The user can select or remove it (filters, multi-select values): use `chip`.
- It opens a resource by its name (a service, a bucket, a domain): use `table-cell-link`. A Tag with `href` is only for a word that is itself a record of that resource, such as its version.

## Do

- Colour comes from `variant` or `severity`; the optional icon is decorative: keep it `aria-hidden`.
- Pick the colour by meaning with the table in When to use. Do not use `danger` for a state that is only off (Inactive): it reads as an error.
- Do not restyle a Tag with colour classes to get a tint; every tint is a `variant` or a `severity`.
- Start every word of the label with a capital letter: Last Used, Rate Limited, Shared by 3 Services. Short joining words (by, of, in, to, the) stay lowercase inside it, and a raw value (a prop value, a slug, a key) is not a tag: show it as code, or write its name (`app` reads App).
- Do not round a Tag into a pill with a class: every Tag has the one control shape, so tags in a row line up.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `severity` values: `secondary` → `neutral`; `primary`, `accent`, `contrast` moved to `variant`.
- `variant` values: `highlight` → `primary`.
- `rounded` was removed: every Tag has the one control shape now; delete the attribute.

## Related

- [badge](badge.md): denser count indicator with no icon affordance.
- [chip](chip.md): interactive/removable token.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Fallback text when the default slot is empty. |
| `variant` | `'primary' \| 'accent' \| 'contrast'` | `'primary'` | Emphasis look of the tag surface and label, used when `severity` is not set: `primary` (the logo orange, one value per list), `accent` and `contrast` (`var(--bg-contrast)` / `var(--text-contrast)`). |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` |  | Status colour of the tag surface and label, the shared `Severity` scale exported from this component; wins over `variant` when set. |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token; `medium` is 24px tall, `small` is 20px. |
| `icon` | `string` | `''` | Azion icon class for the leading icon. |
| `href` | `string` | `''` | Address of the record the tag names (a version of a resource); an in-app path (`/storage/web-app-assets?version=…`); set, the tag renders as an anchor that opens it, with a focus ring and an underline on hover. An address outside the app or an unsafe one renders the static tag. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Main content. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`. A tag is static text: it takes no focus and has no hover or active state. With `href` it is a link: `data-link` is set, the label underlines on hover and the focus ring shows on keyboard focus.
- `data-severity` mirrors `severity` when it is set; otherwise `data-variant` mirrors `variant`.

## Accessibility

- Visible focus: none on a static tag, which is not focusable. With `href` the anchor takes `Tab` and draws the `var(--ring-color)` ring with a 2px offset; give it an `aria-label` that names the resource and the version (`Version 20261209172725 of web-app-assets`) when the word alone does not.
- Keyboard map: none on a static tag. With `href`, `Tab` focuses the link and `Enter` follows it.
- ARIA: no role on a static tag, a `span` read as text; with `href` the root is a native anchor.

## Right-to-left

- Icons: a directional glyph passed to `icon` (the `DIRECTIONAL_ICONS` set) is mirrored under `dir="rtl"` by the stylesheet; Tag adds no mirror class of its own.
- Isolation: the label renders `dir="auto"`, so a value in another script (a domain, an ID) keeps its own direction inside right-to-left UI; a label with no letter (a count, `+10.5%`, `#1024`) renders `dir="ltr"`, so its sign and unit stay in order in every engine.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

The default Tag: `variant="primary"` (the logo orange) at `size="medium"`, for the one value a list singles out. The variants are the three emphasis looks for a category.

File: `examples/tag/default.vue`

#### Accent

`variant="accent"`, the emphasis look for an entity type.

File: `examples/tag/accent.vue`

#### Contrast

`variant="contrast"`, the strongest neutral label.

File: `examples/tag/contrast.vue`

### Severities

#### Neutral

`severity="neutral"` for a plain category. The severities are five colours picked by meaning, on category and outcome words; the state of a resource (Active, Pending) is a `StatusIndicator`, never a Tag.

File: `examples/tag/neutral.vue`

#### Info

`severity="info"` for a second category beside neutral ones.

File: `examples/tag/info.vue`

#### Success

`severity="success"` for a good outcome, such as an allowed request.

File: `examples/tag/success.vue`

#### Warning

`severity="warning"` for an outcome that needs attention, such as a rate-limited request.

File: `examples/tag/warning.vue`

#### Danger

`severity="danger"` for a bad outcome, such as a blocked request.

File: `examples/tag/danger.vue`

### Sizes

#### Sizes

Medium row (24px, `--spacing-xs` padding and gap, the default) and small row (20px, `--spacing-2xs` padding and gap), each with and without an icon.

File: `examples/tag/sizes.vue`

### Icons

#### With icon

Leading icon via the `icon` prop (Azion icon class) across variants and severities, each look with its own glyph, so the meaning never rests on colour alone.

File: `examples/tag/with-icon.vue`

### Compositions

#### Link

A version of a resource: a neutral tag with `az az-tag` beside the resource name, with `href` to the resource at that version, a tooltip naming where it goes and an `aria-label` naming the resource and the version. Only a word that is itself a record takes `href`; a resource name is a `TableCellLink` (default text, underlined on hover).

File: `examples/tag/link.vue`
