---
title: Link
description: "Helps users move between views or sections."
import: "@aziontech/ui/link"
structure: monolithic
stability: ga
url: https://design.azion.run/components/link
md_url: https://design.azion.run/components/link.md
json_url: https://design.azion.run/components/link.json
---

# Link

> Helps users move between views or sections. Hover and focus are handled in CSS.

- Import: `import Link from '@aziontech/ui/link'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [link.json](link.json)

## Usage

```vue
<script setup>
  import Link from '@aziontech/ui/link'
</script>

<template>
  <Link
    label="View documentation"
    href="https://www.azion.com/en/documentation/"
    target="_blank"
  />
  <Link
    href="/domains/create"
    size="medium"
  >
    Add custom domain
  </Link>
  <p>
    Read the
    <Link
      href="/docs/domains"
      inline
      >domains guide</Link
    >
    before you point a record.
  </p>
</template>
```

## When to use

- Use Link when the text takes the person to another page, resource or URL.
- A standalone navigation link: a domain, a repository, a docs page, "View all".
- An in-console navigation action ("Add custom domain"): no trailing icon.
- A reference that leaves the app (documentation, a customer's domain, a repository): `target="_blank"`, which draws the one trailing icon a Link has, `az az-external-link`.
- A link inside a sentence: set `inline`, so it takes the size of the text around it and keeps the underline at rest.

## When not to use

- An action that changes something instead of navigating: use `button`.
- A text action that runs something instead of navigating: use `button` with `variant="link"`.
- A name in a table or a list, or a value in a `KeyValueList` or a summary fact that opens something: use `table-cell-link`, which reads as default text and underlines on hover.

## Do

- Always set `href` and a label that names the destination; an empty `href` renders `#` so the anchor stays focusable, and an empty label falls back to the locale catalog (`Learn more`).
- Pass the label as the default slot or the `label` prop; the slot wins when both are set.
- `target="_blank"` adds `rel="noopener noreferrer"` and, when `icon` is empty, the `az az-external-link` glyph so an off-site link reads as one; a `_blank` link also carries visually hidden text from the locale catalog (`common.newTab`, `(opens in a new tab)`) after its label, so a screen reader announces the new tab the glyph shows (the glyph stays `aria-hidden`); same-tab links show no icon. The hidden text carries its own leading space, so the underline stops at the last visible word, and an inline link keeps its last word and its glyph on one line (a word joiner in a no-wrap span).
- The trailing icon is the external-reference mark, `az az-external-link`, and nothing else. It says the link leaves the app, so it belongs only to a link that does: leave `icon` empty and let `target="_blank"` draw it. Never pass `az-arrow-right`, `az-arrow-up-right`, `az-chevron-right`, `az-circle-plus` or any other glyph to `icon`, and never set `icon` on a same-tab link. The component accepts any icon class, so the constraint is the standard, not the type.
- Match `size` to the controls around it; heights follow `button` (40 / 32 / 28 px).
- Inside running prose set `inline`: the link inherits the font size and line height of its sentence, wraps with it and keeps a quiet underline at rest (color alone fails WCAG 1.4.1); `size` does not apply.
- `disabled` drops it from the tab order and suppresses `click`; hide a link that can never be followed instead.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `showIcon` was removed: set icon to show a trailing glyph (icon="az az-external-link"); leave it empty to hide it.

## Related

- [button](button.md): set `href` when a link must look like a button.
- [breadcrumb](breadcrumb.md): a trail of links for hierarchical location.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Visible label, the default slot's fallback. Empty uses the locale catalog (`Learn more`). |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | Size token; affects height and typography (large 40px, medium 32px, small 28px), matching Button. |
| `disabled` | `boolean` | `false` | Disables interaction and applies disabled tokens. |
| `icon` | `string` | `''` | Azion icon class for the trailing icon, reserved for the external-link mark `az az-external-link`; leave empty and `target` `_blank` draws it. |
| `href` | `string` | `''` | Destination URL for the anchor. Empty, or an unsafe URL (`javascript:`, `data:`), renders `#`. |
| `target` | `'_blank' \| '_self'` | `'_self'` | Link target when navigating. |
| `inline` | `boolean` | `false` | Renders the link inside running prose: it inherits the size and line height of the text around it, wraps with it and keeps the underline at rest; `size` does not apply. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `click` | `MouseEvent` | — |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` |  | The link text. Fallback: `label`, then the locale catalog. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`
- `hover` and `focus-visible` underline the label (`underline-offset-4`); there is no surface behind the link
- `data-disabled` mirrors the `disabled` prop
- `disabled`: the `not-allowed` cursor and no hover underline; the anchor has no `href`, so neither a click, a middle click nor the browser's link menu can open it, and `click` is not emitted.
- `inline`: the anchor carries the `text-link` style (link colour, underline at rest, stronger on hover, outline focus ring) and `data-inline`; no box height
- Consumer attributes (`id`, `aria-*`, `download`, `rel`, `data-*`, listeners) land on the anchor through `v-bind="$attrs"`; a consumer `rel` overrides the computed one

## Accessibility

- A standalone (not `inline`) link grows its hit area to at least 44 by 44px on a coarse pointer with an invisible `data-slot="touch-target"` layer, the same one `Button` uses; its drawn size does not change. An `inline` link stays the size of the text it sits in.
- `target="_blank"` adds the visually hidden `common.newTab` text (`(opens in a new tab)`) after the label, so a screen reader hears what the external glyph shows.
- Keyboard map: `Tab` focuses; `Enter` activates.
- ARIA: `role="link"` (the anchor has no `href`), `aria-disabled` and `tabindex="-1"` when disabled.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): points at `#`.

## Right-to-left

- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- User data: a URL printed as the link text is the consumer's; wrap it in `dir="ltr"` when it sits inside right-to-left prose.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a standalone link to another page, here off site: `size="large"`, the default, and the `_blank` target adds the external-link icon.

File: `examples/link/default.vue`

### Sizes

#### Sizes

The whole scale side by side: `large` (40px, the default), `medium` (32px) and `small` (28px), matching the Button heights so a link sits level with the buttons beside it; each is an external link with its `az az-external-link` icon. `size` does not apply to an inline link.

File: `examples/link/sizes.vue`

### States

#### Disabled

Use `disabled` when the destination is not available yet: the link leaves the tab order, ignores clicks and uses the disabled text color; hovering it shows the not-allowed cursor.

File: `examples/link/disabled.vue`

### Compositions

#### Inline

Use `inline` for links inside a sentence: they take the paragraph's size, wrap with it and keep the underline at rest; the `_blank` one adds the external-link mark.

File: `examples/link/inline.vue`
