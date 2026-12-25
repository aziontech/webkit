---
title: "Highlight Button"
description: "Visually emphasized action trigger built on a violet gradient with a multicolor glow behind the surface that turns once on mount and then rests (`spin-settle`, about 4.2 s) (ported from the `azion-console-kit` Copilot…"
import: "@aziontech/ui/highlight-button"
structure: monolithic
stability: ga
url: https://design.azion.run/components/highlight-button
md_url: https://design.azion.run/components/highlight-button.md
json_url: https://design.azion.run/components/highlight-button.json
---

# Highlight Button

> Visually emphasized action trigger built on a violet gradient with a multicolor glow behind the surface that turns once on mount and then rests (`spin-settle`, about 4.2 s) (ported from the `azion-console-kit` Copilot button). Use it to draw attention to a primary AI / highlight flow that needs to stand out from a regular `Button`. One visual treatment (the gradient + glow); same prop surface as `Button` minus the `variant` axis.

- Import: `import HighlightButton from '@aziontech/ui/highlight-button'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [highlight-button.json](highlight-button.json)

## Usage

```vue
<script setup>
  import HighlightButton from '@aziontech/ui/highlight-button'
</script>

<template>
  <HighlightButton
    label="Ask Azion"
    icon="az az-sparkles"
  />
</template>
```

## When to use

- Use HighlightButton only for the one AI entry point on a screen (Copilot); every other action is Button.
- The single entry point to an AI assistant or highlight flow (for example "Ask Azion") that must stand out from the actions around it.
- A headline action in a header or marketing band where a primary `button` would blend in.

## When not to use

- A regular primary or secondary action: use `button`.
- An icon-only control: use `icon-button`.
- A default action with related alternatives in a menu: use `split-button`.

## Do

- Use at most one per view; the glow loses its meaning when it repeats.
- Keep the label short and verb-led, and pair it with a leading `icon` (for example `az az-sparkles`).
- It always renders `type="button"`; use `button` with `type="submit"` to submit a form.
- `disabled` and `loading` both hide the glow, apply the disabled surface and suppress `click`.
- The glow turns once on mount and then rests, and it never moves under reduced motion, so never use it to convey state.

## Related

- [button](button.md): the default action control; adds `variant`, `iconPosition`, `animated`, `type` and a `leading` slot that this component does not have.
- [icon-button](icon-button.md): icon-only action when there is no room for a label.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` |  | **Required.** Visible label text. Required — use `IconButton` for icon-only controls. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | Size token; affects height, padding, and typography. |
| `disabled` | `boolean` | `false` | Disables interaction and applies disabled tokens. |
| `loading` | `boolean` | `false` | Shows loading state and disables activation. |
| `icon` | `string` | `''` | Azion icon class for the leading icon. |
| `href` | `string` | `''` | When set to a safe URL, renders as an anchor link; a `javascript:`, `data:` or other unsafe URL is ignored and the control stays a button. |
| `target` | `'_blank' \| '_self'` | `'_self'` | Link target when `href` is set. |
| `disabledReason` | `string` | `''` | Why the action is unavailable. While `disabled`, the button stays focusable and carries this text as its description, shown by the browser on hover. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `click` | `MouseEvent` | Fires on activation; suppressed when `disabled` or `loading`. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `hover`, `pressed`, `focus-visible`, `disabled`, `loading`
- `data-disabled` mirrors the `disabled` prop
- With `disabledReason` set on a `disabled` button, the root carries `aria-disabled` instead of the native `disabled` attribute, so it keeps its place in the tab order; `click` is still suppressed and the look is the disabled one. The reason is the root's `title`: the browser shows it on hover and assistive technology reads it as the button's description. It imports no overlay for this; a styled `Tooltip` around it is the consumer's choice.
- `data-loading` mirrors the `loading` prop
- `data-size` mirrors the `size` prop
- Not applicable: `empty`, `error`, `readonly` and `invalid` (the button holds no data, value or validation); `loading` and `disabled` apply and are covered above.

## Accessibility

- Keyboard map: `Tab` focuses; `Enter` / `Space` activates.
- ARIA: `<button>` role by default; renders `<a>` when `href` is set with `aria-disabled` / `aria-busy` mirroring `disabled` / `loading`. An inert link (disabled or loading) drops its `href` and takes `role="link"` and `tabindex="-1"`, so a middle click, the context menu or a drag never follow it. With `disabledReason` on a disabled link it takes `tabindex="0"` instead, so the keyboard reaches the reason.
- Pause, Stop, Hide (WCAG 2.2.2): the glow turns once and stops by itself after 4.2 seconds, resting on the static glow; `motion-reduce:animate-none` keeps it still from the start.
- Extension points: the root carries `data-slot="highlight-button"` and the `data-testid` fallback `highlight-button` (the consumer's `data-testid` wins); the hit-area span carries `data-slot="touch-target"`. Consumer attributes and `class` land on the root (`class` is not merged with tailwind-merge). The typed surface is the exported `HighlightButtonProps`, `HighlightButtonSize` and `HighlightButtonTarget`.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): stays a native button.

## Right-to-left

- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.

## Responsive

- The control never wraps or truncates its label: it grows with it (`whitespace-nowrap`, no maximum width), so a label wider than its container overflows the container, at 320 px and at 200 % zoom alike. Keep the label to a few words; a long one is the page's to shorten. Drawn heights are 28 / 32 / 40 px. The glow is clipped by an inner layer, not the root, so the `[data-slot=touch-target]` span can extend the hit area to 44 px on a coarse pointer.
- Consumer attributes (`id`, `aria-*`, `name`, `form`, `class`) land on the anchor or button (`v-bind="$attrs"`); the class is not merged with tailwind-merge, which keeps the entry near the Button budget.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

The one AI entry point of a screen, such as Ask Azion: `size="large"` with a leading icon. Use at most one per view; every other action is a `Button`.

File: `examples/highlight-button/default.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (28px) for a dense header, `medium` (32px) beside medium fields, `large` (40px, the default) for a headline action.

File: `examples/highlight-button/sizes.vue`

### States

#### Loading

Use while the AI flow starts. Loading adopts the disabled visual treatment for clarity: the gradient is replaced by disabled tokens, a spinner replaces the icon, and activation is blocked while the async action runs.

File: `examples/highlight-button/loading.vue`

#### Disabled

The AI flow is unavailable: the gradient is replaced by disabled tokens. When the person can fix the cause, give the reason with `disabled-reason` instead.

File: `examples/highlight-button/disabled.vue`

#### Disabled reason

`disabled-reason` says why the action is unavailable: the button stays focusable, and the reason is also shown beside it so keyboard and touch users can read it.

File: `examples/highlight-button/disabled-reason.vue`

### Icons

#### Icon

Pick the glyph that names the flow: the `icon` prop (an Azion icon class) pairs with `label`. `label` is required; for an icon-only control use `IconButton`.

File: `examples/highlight-button/icon.vue`
