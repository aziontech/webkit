---
name: azion-ui-motion-polish
description: Make motion smooth using only @aziontech/theme animate tokens — animate-* utilities, duration-*/ease-*/curve tokens, compositor-props-only, ≤150ms interaction feedback, and a mandatory motion-reduce escape on every motion class. No external animation library, no inline cubic-bezier, no hardcoded ms.
status: active
last_updated: 2026-12-27
scope: general
enforced_by: [azion-ui-motion, azion-ui-accessibility, ui-verify]
---

# Skill: azion-ui-motion-polish

## Purpose

Apply motion that feels native to the design system: token-driven, fast, accessible, and limited to
properties the compositor can animate cheaply. Motion should confirm an action or guide attention:
never decorate.

## How to use

- `/azion-ui-motion-polish`
  Apply the motion constraints below to any animated UI in this conversation.
- `/azion-ui-motion-polish <file>`
  Review the file's animations and output, per violation:
  - the exact line / snippet (quoted),
  - why it's wrong (1 short sentence),
  - the token-based fix.

## How to find the tokens

Never guess a duration, curve, or utility name. Resolve them the same way every time:

- Ask the **Azion UI MCP**: it lists the `animate-*` utilities and the `duration-*` / `ease-*` / `curve`
  tokens that ship in `@aziontech/theme`.
- If a utility or token name is not one the MCP lists, it does not exist: do not invent a
  `duration-[…]` or an inline `cubic-bezier`.

## When to invoke

- After structure (`azion-ui-ux-heuristics`) and baseline (`azion-ui-quick-cleanup`) are sound.
- Adding entrances/exits, hover/active feedback, or overlay open/close motion.
- The user asks to "make it smooth", "add a transition", "animate this".

## Read next

This page holds the rules every motion follows. Read the reference of the task before you write it:

| The task | Read |
| --- | --- |
| Fold content inside a card, a row, a message or a form | [Inline disclosure](references/inline-disclosure.md) |
| Animate a box that changes its height or width | [Size transitions](references/size-transitions.md) |
| Animate a page, a screen or a step as it arrives: first paint, a route change, a load that lands | [Page entrances and transitions](references/page-entrances.md) |
| Find out why a motion snaps, clips, plays twice or does nothing | [The glitch catalog](references/glitch-catalog.md) |

## Constraints

### Use only the catalogued utilities

The `animate-*` utilities from the animation token catalog (listed by the Azion UI MCP); they ship with
`motion-safe` / `motion-reduce` variants:

| Utility | Behavior |
| --- | --- |
| `animate-fade-in` / `animate-fade-out` | opacity in / out |
| `animate-popup-scale-in` / `animate-popup-scale-out` | scale + fade for popovers/menus |
| `animate-slide-in-start` / `animate-slide-out-start` | start-anchored panel enter/leave (sidebar, nav drawer) |
| `animate-slide-in-end` / `animate-slide-out-end` | end-anchored panel enter/leave (settings/detail drawer) |
| `animate-blink` | caret/blink |
| `animate-blink-settle` / `animate-ping-settle` / `animate-spin-settle` / `animate-flow-dash-settle` | a decorative blink, ring, pulse, turn or dash that runs a few times and stops within 5 seconds |

Decorative motion that starts by itself must stop by itself within 5 seconds (WCAG 2.2.2), so a
decorative loop uses a `*-settle` utility; the infinite ones are for loading and live status only.

For `animate-popup-scale-in/out`, set `--popup-origin` per instance to match the trigger anchor.

### The panel recipe (sidebar / drawer / any v-if region)

A conditionally rendered region never animates by itself: wrap the `v-if` in a Vue `Transition`
and hand the phases to the catalogued pair:

```vue app-layout.vue
<Transition
  enter-active-class="animate-slide-in-start motion-reduce:animate-none"
  leave-active-class="animate-slide-out-start motion-reduce:animate-none"
>
  <aside v-if="sidebarOpen">...</aside>
</Transition>
```

Same shape with `animate-fade-in/out` for in-place content and backdrops. A page section's vertical
disclosure is the `Accordion` component; content folded inside a card, a row or a form is the inline
disclosure ([its recipe](references/inline-disclosure.md)).

### Regions that fold, resize or arrive

One line each; the recipe and the reasons are in the reference.

- **Folded content** opens with one chevron disclosure everywhere, whose panel grows from a `0fr` grid
  track; never a "Show more" text link ([Inline disclosure](references/inline-disclosure.md)).
- **A box whose content changes size** uses one of the two size recipes, in the exact shape given: height
  measured while `auto` and released on `transitionend` and a fallback timer, or a value that grows a
  `0fr → 1fr` track ([Size transitions](references/size-transitions.md)).
- **The theme ships both arrivals**: `animate-page-enter` for a page on a route change, on the content
  zone only (`ConsoleLayout` already carries it), and `animate-content-enter` for content that changes
  inside a page already on screen. Never write your own copy.
- **A page arrives once.** Nothing inside it animates on mount while the route transition runs, and a
  first-paint entrance belongs to the shared layout, never to each step
  ([Page entrances and transitions](references/page-entrances.md)).
- **Measure motion, never judge it by eye**: sample the animated property across
  `requestAnimationFrame` and confirm there are interpolated frames between the two ends.

### Timing only from tokens

- **Durations**: `duration-fast-01` (70ms), `duration-fast-02` (110ms), `duration-moderate-01`
  (150ms), `duration-moderate-02` (240ms), `duration-slow-01` (400ms), `duration-slow-02` (700ms).
- **Curves**: `ease-productive-entrance` / `ease-productive-exit` (UI chrome),
  `ease-expressive-entrance` / `ease-expressive-exit` (prominent surfaces), and the generic
  `ease-in` / `ease-out` / `ease-in-out`.
- **NEVER** a hardcoded `duration-[180ms]` / `transition: opacity 200ms`, and **NEVER** an inline
  `ease-[cubic-bezier(...)]`: use the `duration-*` / `ease-*` tokens (the Azion UI MCP lists them; they
  ship in `@aziontech/theme`).

### Property discipline

- **MUST** animate compositor props only: `transform` and `opacity`.
- **NEVER** animate layout props (`width`, `height`, `top`, `left`, `margin`, `padding`): they
  thrash layout. Two exceptions, and only two: the recipes in
  [Size transitions](references/size-transitions.md) (a box that follows its
  own content's height, a value that grows into a `0fr → 1fr` grid track). Anything else that
  wants to resize is a `transform` in disguise: find it.
- **Use the named transition utilities, never an arbitrary property list.** No `transition-[…]`:
  Tailwind v4 already names every set a component needs. `transition-transform` covers
  `transform`, `translate`, `scale` and `rotate` (v4 compiles `translate-x-*` to the standalone
  `translate` property and `scale-*` to `scale`, and this utility names them all), so a chevron
  turns and a panel slides with it. `transition` adds `opacity` and the colours to that set, for an
  element that moves and fades, a `<TransitionGroup>` `move-class` included. `transition-opacity`
  and `transition-colors` stay as they are. A box that only changes its size (a `0fr → 1fr` grid
  track, a measured height) takes `transition-all`: nothing else on it changes, so nothing else
  animates. Both `transition` and `transition-transform` also ease an inline `translate` or
  `transform`, so an element a script drags takes `transition-colors` or `transition-opacity`.
  A hand-written list is how `transition-[transform]` beside a `translate-x-*` shipped
  animating nothing; the library's `arbitrary-transition` check blocks the list form.
- **SHOULD** avoid animating paint props (`background`, `color`) except small, local UI (a single
  icon, a chip). For hover/active surface fills use the `::before`/`::after` ghost-layer pattern from
  the Interactive states catalog (listed by the Azion UI MCP): fade `opacity` on the pseudo-layer, not
  `background` on the root.

### Feel

- **Interaction feedback ≤ `duration-moderate-01` (150ms)**: use `fast-01`/`fast-02` for hover/active.
- **`ease-out` (decelerate) on entrance, `ease-in` (accelerate) on exit**, or the productive/
  expressive entrance/exit pair.
- **NEVER** introduce a custom easing curve unless explicitly requested.

### `data-state` / open-close motion

For overlays with `data-state="open|closed"` (or Vue `<Transition>`), read the `duration` + `curve`
tokens and emit an inline `transition` per phase; keep transform/opacity in classes, only timing goes
inline; defer unmount until the longest close duration elapses.

### Accessibility & performance (mandatory)

- **MUST** pair every motion-bearing class with a `motion-reduce:*` escape on the same class string:
  `motion-reduce:transition-none`, `motion-reduce:transform-none`, `motion-reduce:animate-none`. This
  is the consumer-facing rule: no motion class ships without its reduced-motion escape.
- **MUST** `aria-hidden="true"` on decorative spinning/looping elements; pause loops off-screen;
  nothing looping > 5s without being pausable.
- **NEVER** animate large `blur()` / `backdrop-filter` surfaces; **NEVER** `will-change` outside an
  active animation; **SHOULD** avoid animating full-screen surfaces or large images.

### Forbidden

- **NEVER** a component-local `@keyframes`, inline `cubic-bezier`, or hardcoded ms literal.
- **NEVER** an external animation library: use the animate tokens + Vue `<Transition>` /
  `<TransitionGroup>`.

## Review output

For `/azion-ui-motion-polish <file>`, list violations. Each:

```
✗ <file>:<line>  transition: all 0.3s cubic-bezier(0.2,0,0,1)
  why: hardcoded duration + inline curve + animates `all` (layout props); no reduced-motion escape.
  fix: transition-transform duration-moderate-01 ease-productive-entrance motion-reduce:transition-none
```

End with: `motion clean` or `N violations`.

## References

- Motion catalog (listed by the Azion UI MCP): Animations, Motion primitives, Interactive states,
  Reduced motion.

## How to check it works

- Only `animate-*` utilities and `duration-*` / `ease-*` / `curve` tokens are used.
- Only `transform` / `opacity` animate, plus the two sanctioned size recipes, each in
  the exact shape of its reference.
- No `transition-[…]`: `transition-transform`, `transition`, `transition-opacity`,
  `transition-colors`, or `transition-all` on a box that only changes its size.
- Interaction feedback ≤ 150ms; entrance `ease-out`, exit `ease-in`. A first-paint entrance is
  exempt (`slow-01` + expressive) and runs once, on mount only.
- Any animated height releases back to `auto`: on `transitionend` **and** a fallback timer,
  and clips only while it moves.
- Motion was **measured, not eyeballed**: sample the animated property across
  `requestAnimationFrame` and confirm interpolated frames between start and end. A snap and a
  150ms ease are indistinguishable by eye, and every entry in the glitch catalog looks fine in
  a screenshot.
- Every motion class has a `motion-reduce:*` escape; decorative loops are `aria-hidden` and pause off-screen.
- No `@keyframes`, inline `cubic-bezier`, hardcoded ms, or external animation lib.
