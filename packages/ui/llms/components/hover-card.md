---
title: "Hover Card"
description: "Rich preview that appears beside a link or name when the pointer rests on it or keyboard focus reaches it, and goes away when both leave."
import: "@aziontech/ui/hover-card"
structure: composition
stability: ga
url: https://design.azion.run/components/hover-card
md_url: https://design.azion.run/components/hover-card.md
json_url: https://design.azion.run/components/hover-card.json
---

# Hover Card

> Rich preview that appears beside a link or name when the pointer rests on it or keyboard focus reaches it, and goes away when both leave. The root `HoverCard` owns the open state, the open and close delays and positioning; `HoverCard.Trigger` wraps the element being previewed; `HoverCard.Content` is the floating card.

- Import (dot notation): `import HoverCard from '@aziontech/ui/hover-card'`
- Root only (tree-shakeable): `import HoverCardRoot from '@aziontech/ui/hover-card-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [hover-card.json](hover-card.json)

It sits between `Tooltip` (one line of plain text) and `Popover` (opened by a click, holds interactive content): the card shows a few lines of supplementary context, such as a person, a resource or a commit, without asking for a click. **Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## Usage

```vue
<script setup>
  import HoverCard from '@aziontech/ui/hover-card'
  import Avatar from '@aziontech/ui/avatar'
</script>

<template>
  <HoverCard>
    <HoverCard.Trigger>
      <a href="https://example.com/people/jane-doe">Jane Doe</a>
    </HoverCard.Trigger>
    <HoverCard.Content>
      <Avatar label="Jane Doe" />
      <p class="text-body-sm">Owner of production · joined March 2024</p>
    </HoverCard.Content>
  </HoverCard>
</template>
```

Tree-shaking alternative: the same sub-components as standalone imports:

```vue
<script setup>
  import HoverCard from '@aziontech/ui/hover-card-root'
  import HoverCardTrigger from '@aziontech/ui/hover-card-trigger'
  import HoverCardContent from '@aziontech/ui/hover-card-content'
</script>
```

## When to use

- Use HoverCard for a read-only rich preview (a definition, a user card, a link preview) shown on hover or focus; interactive content is a Popover and a one-line hint is a Tooltip.
- Previewing what a link points to before following it: a user handle in an audit log, a resource name in a table, a commit hash.
- Showing a summary (status, owner, last update) that the destination page also shows.

## When not to use

- A one-line label or hint for an icon: use `tooltip`.
- Content the user must act on (buttons, forms) or must be able to reach by touch: use `popover`.
- The only place a piece of information appears. Hover and focus are not available everywhere; the card must repeat what the destination already shows.

## Do

- Wrap a link or a button: the trigger must be focusable on its own so keyboard users get the card too.
- Keep the card to a heading line, two or three facts and at most one secondary link; it is a preview, not a page.
- Keep the default delays (500 ms to open, 300 ms to close) so the card does not flash while the pointer crosses a list; shorten `openDelay` only for a single, deliberate target.
- The pointer can move from the trigger onto the card without closing it, so a link inside the card is reachable; `Esc` closes it.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `placement` is now `side`; values: `left` → `start`, `right` → `end`; a combined value splits into props (`top-start` → `side="top"` `align="start"`).
- `offset` is now `sideOffset`.

## Related

- [tooltip](tooltip.md): plain-text hint, same hover-and-focus model, no rich content.
- [popover](popover.md): click-opened panel with focus management for interactive content; same positioning.
- [avatar](avatar.md), `tag`: typical content of a card.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | ``HoverCardSide \| 'auto'` (`'top' \| 'bottom' \| 'start' \| 'end'`)` | `'bottom'` | Side of the trigger the card opens on, flipped when it does not fit, and `'start'` or `'end'` fall back below, then above, when neither horizontal side fits; `'auto'` tries below, above, end and start in that order and takes the first that fits. |
| `align` | ``HoverCardAlign` (`'start' \| 'center' \| 'end'`)` | `'center'` | Alignment along the trigger edge. |
| `sideOffset` | `number` | `8` | Pixel gap between the trigger and the card. |
| `openDelay` | `number` | `500` | Milliseconds the pointer or focus must stay on the trigger before the card opens. |
| `closeDelay` | `number` | `300` | Milliseconds after the pointer or focus leaves the trigger and the card before the card closes. |
| `disabled` | `boolean` | `false` | Never opens the card. |
| `defaultOpen` | `boolean` | `false` | Initial open state while `v-model:open` is unbound. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Place one `<HoverCard.Trigger>` and one `<HoverCard.Content>`. |

The root `HoverCard` renders an `inline-flex` box aligned to the middle of the line, so it is exactly as tall as its trigger: in a centred row (a header, a toolbar) the trigger lines up with its neighbours, with no baseline gap below it. When the trigger holds an `inline` `Link`, the root is a plain inline box on the text baseline instead, so the link stays in its sentence.

The compound `./hover-card` also exports `useHoverCardContext` and the `HoverCardContext` type, so an app can write its own context-aware part; the composable throws outside `<HoverCard>`.

### HoverCard.Trigger

Import: `import HoverCardTrigger from '@aziontech/ui/hover-card-trigger'`

wraps the previewed element in an `inline-flex` span (a plain inline span, with the root, when it holds an `inline` `Link`, so the link stays in the line and wraps with the sentence around it) that carries `data-testid` (`hover-card-trigger`) and `data-state`, and is the positioning anchor. It has no role and no tab stop of its own. It schedules the open on `pointerenter` (mouse and pen only; a touch tap follows the link) and on keyboard `focusin` (the same rule as `Tooltip`: focus that does not match `:focus-visible`, a pointer press on the trigger, or focus a popup hands back to a control that opens a popup does not open the card), and the close on `pointerleave` and `focusout` (unless focus moves into the card). While the card is open and holds a focusable element, `Tab` on the trigger moves focus to the first one instead of leaving. While the card is open, the first focusable element in the slot gets `aria-describedby` pointing at the card, so screen readers read the card text after the link's name.
- Props: _none_.
- Events: _none_.
- Slots: `default` with scope `{ isOpen: boolean }`, the previewed element.

### HoverCard.Content

Import: `import HoverCardContent from '@aziontech/ui/hover-card-content'`

the floating card. Teleported to `body`, rendered only while open, positioned by the root, `data-testid` `hover-card-content`, `data-state`, `data-side`, `data-align`. Entering it with the pointer cancels a pending close and leaving it schedules one, so the pointer can travel from the trigger to the card; focus entering it does the same and focus leaving it to anything but the trigger schedules the close. `Tab` past its last focusable element moves to the element after the trigger in the page, `Shift+Tab` from its first returns to the trigger. It has no role: it is description text for the trigger, not a dialog, and takes focus only when it holds a link or another focusable element.
- Props: _none_.
- Events: _none_.
- Slots: `default`: the card content.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`. While unbound the card is uncontrolled and starts at `defaultOpen`. |

## States

- `data-state` (root, trigger, content): `open` | `closed`.
- `data-disabled` on the root mirrors `disabled`; the card never opens.
- `data-side` / `data-align` on the content mirror the resolved side and alignment after flipping.
- `loading`, `empty`, `error`, `readonly`, `invalid`: not states of this component; a preview that loads data shows a `Skeleton` inside `HoverCard.Content`, owned by the consumer.

## Accessibility

- Content on hover or focus (WCAG 1.4.13): dismissible (`Esc` closes it without moving focus from the trigger, and returns focus to the trigger from inside the card), hoverable (the pointer can move onto the card; `closeDelay` and the card's own pointer handlers keep it open), persistent (it stays until pointer and focus leave or `Esc`: the pointer leaving does not close it while keyboard focus is on the trigger or in the card, and focus leaving does not close it while the pointer rests on either).
- Keyboard map: `Tab` onto the trigger's link opens the card after `openDelay`; while it is open, `Tab` moves into the card when the card holds a link (or any focusable element), walks its links, and the `Tab` after the last one continues to the element after the trigger; `Shift+Tab` from the first returns to the trigger. A card with nothing focusable is skipped and `Tab` away closes it after `closeDelay`. `Esc` closes it; from inside the card focus returns to the trigger. The card joins the shared overlay layer stack as a transient layer, so inside a `Dialog` or `Popover` the first `Esc` closes only the card.
- ARIA: while open, the trigger's focusable element carries `aria-describedby` pointing at the card; the card has no role and no `aria-modal`. The trigger wrapper adds no role or tab stop.
- Visible focus: the focus ring belongs to the consumer's link or button.
- The root wrapper carries `data-slot="hover-card"`.
- Teleported card: binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`).
- WAI-ARIA patterns: `hover-card` (content on hover or focus, WCAG 1.4.13). Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: none.
- User data: consumer content; wrap names and domains in `<bdi>` inside the card.
- Placement: `side="start"` / `"end"` and `align="start"` / `"end"` follow the text direction, as in `Popover`: under `rtl`, `start` is the right side and the right edge.

## Responsive

- Container queries: none; the card is between `--container-3xs` and `--container-xs` wide.
- Narrow (≤ 640 px or a narrow container): the placement flips to the side with room and shifts the card inside the viewport; a long card scrolls inside a height cap.
- Touch: hover is not available on touch, so a tap follows the trigger's link and the card does not open; the destination page carries the same information (see When NOT to use). Keyboard focus opens the card.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to preview who or what a link points at without leaving the page, here a user link inside a sentence. Rest the pointer on it or tab to it: after `openDelay` (500 ms) the card shows who the person is; it stays while the pointer moves onto it and closes after `closeDelay` (300 ms) or on `Esc`.

File: `examples/hover-card/default.vue`

### States

#### Disabled

Use `disabled` when the card must not open: the link stays, and the card never opens.

File: `examples/hover-card/disabled.vue`

### Compositions

#### Resource preview

Use it on a resource name in a table, the main use: rest the pointer on the name or tab to it, and the card shows status, region, last deploy and domain, the same facts the resource page shows.

File: `examples/hover-card/resource-preview.vue`
