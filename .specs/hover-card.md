---
name: hover-card
category: overlay
structure: composition
status: implemented
spec_version: 9
template: 2
checksum: c2797df7dc767035b2e9e8619d9e0b9bd40202cc5f057f9adeb43aff2978077e
created: 2026-11-14
last_updated: 2026-12-22
---

# HoverCard — Component Spec

## Purpose

Rich preview that appears beside a link or name when the pointer rests on it or keyboard focus reaches it, and goes away when both leave. The root `HoverCard` owns the open state, the open and close delays and positioning; `HoverCard.Trigger` wraps the element being previewed; `HoverCard.Content` is the floating card. It sits between `Tooltip` (one line of plain text) and `Popover` (opened by a click, holds interactive content): the card shows a few lines of supplementary context, such as a person, a resource or a commit, without asking for a click.

**Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## When to use

- Use HoverCard for a read-only rich preview (a definition, a user card, a link preview) shown on hover or focus; interactive content is a Popover and a one-line hint is a Tooltip.
- Previewing what a link points to before following it: a user handle in an audit log, a resource name in a table, a commit hash.
- Showing a summary (status, owner, last update) that the destination page also shows.

## When NOT to use

- A one-line label or hint for an icon: use `tooltip`.
- Content the user must act on (buttons, forms) or must be able to reach by touch: use `popover`.
- The only place a piece of information appears. Hover and focus are not available everywhere; the card must repeat what the destination already shows.

## Related

- `tooltip`: plain-text hint, same hover-and-focus model, no rich content.
- `popover`: click-opened panel with focus management for interactive content; same positioning.
- `avatar`, `tag`: typical content of a card.

## Best practices

- Wrap a link or a button: the trigger must be focusable on its own so keyboard users get the card too.
- Keep the card to a heading line, two or three facts and at most one secondary link; it is a preview, not a page.
- Keep the default delays (500 ms to open, 300 ms to close) so the card does not flash while the pointer crosses a list; shorten `openDelay` only for a single, deliberate target.
- The pointer can move from the trigger onto the card without closing it, so a link inside the card is reachable; `Esc` closes it.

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

## Sub-components

The root `HoverCard` renders an `inline-flex` box aligned to the middle of the line, so it is exactly as tall as its trigger: in a centred row (a header, a toolbar) the trigger lines up with its neighbours, with no baseline gap below it. When the trigger holds an `inline` `Link`, the root is a plain inline box on the text baseline instead, so the link stays in its sentence.

- `hover-card-trigger/hover-card-trigger.vue`: wraps the previewed element in an `inline-flex` span (a plain inline span, with the root, when it holds an `inline` `Link`, so the link stays in the line and wraps with the sentence around it) that carries `data-testid` (`hover-card-trigger`) and `data-state`, and is the positioning anchor. It has no role and no tab stop of its own. It schedules the open on `pointerenter` (mouse and pen only; a touch tap follows the link) and on keyboard `focusin` (the same rule as `Tooltip`: focus that does not match `:focus-visible`, a pointer press on the trigger, or focus a popup hands back to a control that opens a popup does not open the card), and the close on `pointerleave` and `focusout` (unless focus moves into the card). While the card is open and holds a focusable element, `Tab` on the trigger moves focus to the first one instead of leaving. While the card is open, the first focusable element in the slot gets `aria-describedby` pointing at the card, so screen readers read the card text after the link's name.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default` with scope `{ isOpen: boolean }`, the previewed element.
- `hover-card-content/hover-card-content.vue`: the floating card. Teleported to `body`, rendered only while open, positioned by the root, `data-testid` `hover-card-content`, `data-state`, `data-side`, `data-align`. Entering it with the pointer cancels a pending close and leaving it schedules one, so the pointer can travel from the trigger to the card; focus entering it does the same and focus leaving it to anything but the trigger schedules the close. `Tab` past its last focusable element moves to the element after the trigger in the page, `Shift+Tab` from its first returns to the trigger. It has no role: it is description text for the trigger, not a dialog, and takes focus only when it holds a link or another focusable element.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: the card content.

The compound `./hover-card` also exports `useHoverCardContext` and the `HoverCardContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part; the composable throws outside `<HoverCard>`.

## Props

| Prop          | Type                                                                | Default    | Required | JSDoc                                                                                                                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------- | ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `side`        | `HoverCardSide \| 'auto'` (`'top' \| 'bottom' \| 'start' \| 'end'`) | `'bottom'` | false    | Side of the trigger the card opens on, flipped when it does not fit, and `'start'` or `'end'` fall back below, then above, when neither horizontal side fits; `'auto'` tries below, above, end and start in that order and takes the first that fits. |
| `align`       | `HoverCardAlign` (`'start' \| 'center' \| 'end'`)                   | `'center'` | false    | Alignment along the trigger edge.                                                                                                                                                                                                                     |
| `sideOffset`  | `number`                                                            | `8`        | false    | Pixel gap between the trigger and the card.                                                                                                                                                                                                           |
| `openDelay`   | `number`                                                            | `500`      | false    | Milliseconds the pointer or focus must stay on the trigger before the card opens.                                                                                                                                                                     |
| `closeDelay`  | `number`                                                            | `300`      | false    | Milliseconds after the pointer or focus leaves the trigger and the card before the card closes.                                                                                                                                                       |
| `disabled`    | `boolean`                                                           | `false`    | false    | Never opens the card.                                                                                                                                                                                                                                 |
| `defaultOpen` | `boolean`                                                           | `false`    | false    | Initial open state while `v-model:open` is unbound.                                                                                                                                                                                                   |

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                                     |
| -------------- | --------- | ----------- | ------------- | --------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`. While unbound the card is uncontrolled and starts at `defaultOpen`. |

## Events

_No events of its own: `update:open` comes from `v-model:open` (see v-model above)._

## Slots

| Slot      | Scope | Notes                                                          |
| --------- | ----- | -------------------------------------------------------------- |
| `default` | —     | Place one `<HoverCard.Trigger>` and one `<HoverCard.Content>`. |

## States

- `data-state` (root, trigger, content): `open` | `closed`.
- `data-disabled` on the root mirrors `disabled`; the card never opens.
- `data-side` / `data-align` on the content mirror the resolved side and alignment after flipping.
- `loading`, `empty`, `error`, `readonly`, `invalid`: not states of this component; a preview that loads data shows a `Skeleton` inside `HoverCard.Content`, owned by the consumer.

## Motion & Animations

| Trigger    | Animation / Transition                                  | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                |
| ---------- | ------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------- |
| card open  | `animate-popup-scale-in` (origin from `--popup-origin`) | semantic (`moderate-01` · `productive-entrance`)       | `motion-reduce:animate-none` (instant) |
| card close | `animate-popup-scale-out`                               | semantic (`fast-02` · `productive-exit`)               | `motion-reduce:animate-none` (instant) |

## Tokens

| Region       | Token (TOKENS.md)                         |
| ------------ | ----------------------------------------- |
| card surface | `var(--bg-surface-raised)`                |
| card border  | `var(--border-default)`                   |
| card shape   | `var(--shape-control)`                    |
| card shadow  | `var(--shadow-sm)`                        |
| card padding | `var(--spacing-md)`                       |
| card gap     | `var(--spacing-sm)`                       |
| card width   | `--container-3xs` to `--container-xs`     |
| card text    | `.text-body-sm` + `text-(--text-default)` |
| popup origin | `var(--popup-origin)`                     |

## Theme gaps

_none_: the card uses the same surface tokens as `popover`.

## Accessibility (WCAG 2.1 AA)

- Content on hover or focus (WCAG 1.4.13): dismissible (`Esc` closes it without moving focus from the trigger, and returns focus to the trigger from inside the card), hoverable (the pointer can move onto the card; `closeDelay` and the card's own pointer handlers keep it open), persistent (it stays until pointer and focus leave or `Esc`: the pointer leaving does not close it while keyboard focus is on the trigger or in the card, and focus leaving does not close it while the pointer rests on either). Tests: `hover-card.test.ts` › stays open.
- Keyboard map: `Tab` onto the trigger's link opens the card after `openDelay`; while it is open, `Tab` moves into the card when the card holds a link (or any focusable element), walks its links, and the `Tab` after the last one continues to the element after the trigger; `Shift+Tab` from the first returns to the trigger. A card with nothing focusable is skipped and `Tab` away closes it after `closeDelay`. `Esc` closes it; from inside the card focus returns to the trigger. The card joins the shared overlay layer stack as a transient layer, so inside a `Dialog` or `Popover` the first `Esc` closes only the card. Tests: `hover-card.test.ts` › keyboard.
- ARIA: while open, the trigger's focusable element carries `aria-describedby` pointing at the card; the card has no role and no `aria-modal`. The trigger wrapper adds no role or tab stop.
- Visible focus: the focus ring belongs to the consumer's link or button.
- The root wrapper carries `data-slot="hover-card"`.
- Contrast ≥4.5:1 for card text on `--bg-surface-raised`.
- `motion-reduce:animate-none` on `animate-popup-scale-*`.
- Teleported card: binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`).
- WAI-ARIA patterns: `hover-card` (content on hover or focus, WCAG 1.4.13). Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

No built-in strings: the card shows only consumer content.

- Formatting: none (dates or counts inside the card are formatted by the consumer with `Intl`).

## Right-to-left

- Layout: logical utilities only; the card binds `dir` from `ConfigProvider`.
- Icons: none.
- Keyboard: no arrow keys.
- User data: consumer content; wrap names and domains in `<bdi>` inside the card.
- Placement: `side="start"` / `"end"` and `align="start"` / `"end"` follow the text direction, as in `Popover`: under `rtl`, `start` is the right side and the right edge.

## Responsive

- Container queries: none; the card is between `--container-3xs` and `--container-xs` wide.
- Narrow (≤ 640 px or a narrow container): the placement flips to the side with room and shifts the card inside the viewport; a long card scrolls inside a height cap.
- Touch: hover is not available on touch, so a tap follows the trigger's link and the card does not open; the destination page carries the same information (see When NOT to use). Keyboard focus opens the card.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: `./hover-card-root`, `./hover-card-trigger` and `./hover-card-content` have entries in `.size-limit.json`; `./hover-card` carries all three.
- Runtime budget: a closed card renders nothing but the trigger wrapper, so a table with a card per row adds one span and listeners per row; 1,000 triggers mount in a single frame budget.
- Heavy parts: none.

## Examples

- Default: a user link in a sentence; the card shows an avatar, name, role and a fact. Opens on hover or focus.
- ResourcePreview: a card on a resource name, opened by the reader's hover or focus, showing status, region and last deploy. Required because table rows are the main use. A floating card never starts open on page load.
- Disabled: the same link with `disabled`; no card.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
