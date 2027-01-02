---
name: link
category: navigation
structure: monolithic
status: implemented
spec_version: 11
checksum: 62dea5e05e3f69ab76215d9caba2d8337b2817e7b9ffc0ad3e9c2954b79f86d7
created: 2026-05-22
last_updated: 2026-12-28
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3548-578
  node_id: 3548:578
---

# Link — Component Spec

## Purpose

Helps users move between views or sections. Hover and focus are handled in CSS.

## When to use

- Use Link when the text takes the person to another page, resource or URL.
- A standalone navigation link: a domain, a repository, a docs page, "View all".
- An in-console navigation action ("Add custom domain"): no trailing icon.
- A reference that leaves the app (documentation, a customer's domain, a repository): `target="_blank"`, which draws the one trailing icon a Link has, `az az-external-link`.
- A link inside a sentence: set `inline`, so it takes the size of the text around it and keeps the underline at rest.

## When NOT to use

- An action that changes something instead of navigating: use `button`.
- A text action that runs something instead of navigating: use `button` with `variant="link"`.
- A name in a table or a list, or a value in a `KeyValueList` or a summary fact that opens something: use `table-cell-link`, which reads as default text and underlines on hover.

## Related

- `button`: set `href` when a link must look like a button.
- `breadcrumb`: a trail of links for hierarchical location.

## Best practices

- Always set `href` and a label that names the destination; an empty `href` renders `#` so the anchor stays focusable, and an empty label falls back to the locale catalog (`Learn more`).
- Pass the label as the default slot or the `label` prop; the slot wins when both are set.
- `target="_blank"` adds `rel="noopener noreferrer"` and, when `icon` is empty, the `az az-external-link` glyph so an off-site link reads as one; a `_blank` link also carries visually hidden text from the locale catalog (`common.newTab`, `(opens in a new tab)`) after its label, so a screen reader announces the new tab the glyph shows (the glyph stays `aria-hidden`); same-tab links show no icon. The hidden text carries its own leading space, so the underline stops at the last visible word, and an inline link keeps its last word and its glyph on one line (a word joiner in a no-wrap span).
- The trailing icon is the external-reference mark, `az az-external-link`, and nothing else. It says the link leaves the app, so it belongs only to a link that does: leave `icon` empty and let `target="_blank"` draw it. Never pass `az-arrow-right`, `az-arrow-up-right`, `az-chevron-right`, `az-circle-plus` or any other glyph to `icon`, and never set `icon` on a same-tab link. The component accepts any icon class, so the constraint is the standard, not the type.
- Match `size` to the controls around it; heights follow `button` (40 / 32 / 28 px).
- Inside running prose set `inline`: the link inherits the font size and line height of its sentence, wraps with it and keeps a quiet underline at rest (color alone fails WCAG 1.4.1); `size` does not apply.
- `disabled` drops it from the tab order and suppresses `click`; hide a link that can never be followed instead.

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

## Props

| Prop       | Type                             | Default   | Required | JSDoc                                                                                                                                                                    |
| ---------- | -------------------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `label`    | `string`                         | `''`      | false    | Visible label, the default slot's fallback. Empty uses the locale catalog (`Learn more`).                                                                                |
| `size`     | `'small' \| 'medium' \| 'large'` | `'large'` | false    | Size token; affects height and typography (large 40px, medium 32px, small 28px), matching Button.                                                                        |
| `disabled` | `boolean`                        | `false`   | false    | Disables interaction and applies disabled tokens.                                                                                                                        |
| `icon`     | `string`                         | `''`      | false    | Azion icon class for the trailing icon, reserved for the external-link mark `az az-external-link`; leave empty and `target` `_blank` draws it.                           |
| `href`     | `string`                         | `''`      | false    | Destination URL for the anchor. Empty, or an unsafe URL (`javascript:`, `data:`), renders `#`.                                                                           |
| `target`   | `'_blank' \| '_self'`            | `'_self'` | false    | Link target when navigating.                                                                                                                                             |
| `inline`   | `boolean`                        | `false`   | false    | Renders the link inside running prose: it inherits the size and line height of the text around it, wraps with it and keeps the underline at rest; `size` does not apply. |

## Events

| Event   | Payload      | Notes |
| ------- | ------------ | ----- |
| `click` | `MouseEvent` | —     |

## Slots

| Slot      | Props | Notes                                                      |
| --------- | ----- | ---------------------------------------------------------- |
| `default` | —     | The link text. Fallback: `label`, then the locale catalog. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`
- `hover` and `focus-visible` underline the label (`underline-offset-4`); there is no surface behind the link
- `data-disabled` mirrors the `disabled` prop
- `disabled`: the `not-allowed` cursor and no hover underline; the anchor has no `href`, so neither a click, a middle click nor the browser's link menu can open it, and `click` is not emitted.
- `inline`: the anchor carries the `text-link` style (link colour, underline at rest, stronger on hover, outline focus ring) and `data-inline`; no box height
- Consumer attributes (`id`, `aria-*`, `download`, `rel`, `data-*`, listeners) land on the anchor through `v-bind="$attrs"`; a consumer `rel` overrides the computed one

## Motion & Animations

| Trigger      | Animation / Transition                                            | Token  | Reduced-motion fallback         |
| ------------ | ----------------------------------------------------------------- | ------ | ------------------------------- |
| state change | `transition-colors duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |

## Tokens

| Region     | Token (TOKENS.md)                                             |
| ---------- | ------------------------------------------------------------- |
| typography | .text-button-lg / .text-button-md; `.text-link` when `inline` |
| text       | `var(--text-link)`                                            |
| spacing    | `var(--spacing-xs)`                                           |
| shape      | `var(--shape-button)`                                         |
| ring       | `var(--ring-color)`                                           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- A standalone (not `inline`) link grows its hit area to at least 44 by 44px on a coarse pointer with an invisible `data-slot="touch-target"` layer, the same one `Button` uses; its drawn size does not change. An `inline` link stays the size of the text it sits in.
- `target="_blank"` adds the visually hidden `common.newTab` text (`(opens in a new tab)`) after the label, so a screen reader hears what the external glyph shows.
- Visible focus: `focus-ring-offset`
- Keyboard map: `Tab` focuses; `Enter` activates.
- ARIA: `role="link"` (the anchor has no `href`), `aria-disabled` and `tabindex="-1"` when disabled.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none` on animated states.
- Touch target: the link is drawn at its text size; on a coarse pointer an invisible `data-slot="touch-target"` span extends its hit area to 44 × 44 px. A link inside a sentence is exempt (WCAG inline exception).
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): points at `#`.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: a URL printed as the link text is the consumer's; wrap it in `dir="ltr"` when it sits inside right-to-left prose.

## Examples

- Default
- Sizes
- Disabled
- Inline

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
