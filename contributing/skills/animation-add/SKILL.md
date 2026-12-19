---
name: animation-add
description: Scaffold a new Azion UI animation into the animation catalog (theme primitives/animations/animate.js + keyframes.js) + record the Theme gap. Used when a component needs an animation the catalog lacks, instead of a component-local @keyframes or an off-catalog animate-[…].
scope: ui
enforced_by: [styling, no-invention, accessibility]
---

# Skill: animation-add

Part of [Build a component or a block](../../docs/BUILD_GUIDE.md), step 5 (build): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

The animation catalog is the **single source of truth**. A component may only use an
`animate-*` utility that exists in it. When one is missing, add it here. Never inline a
`@keyframes` in a `.vue`, never use `animate-[…]`, never hardcode `duration-[…]` /
`cubic-bezier(…)`. (`validate-tokens` blocks all of those; `validate-spec-compliance`
blocks an `animate-*` not in the catalog.)

## First: is this a catalog animation at all?

A keyframe is a **fixed** journey: it knows both ends before it runs. Three common needs are not
that, and adding a keyframe for them produces an animation that is wrong on every instance but the
one it was authored against. Do not add a catalog entry for these; use the recipe instead
(`transition-*` + `duration-*` / `ease-*` tokens, no new `animate-*`, no `@keyframes`):

| Need                                                                                                                     | Why it cannot be a keyframe                                                               | Recipe                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A box that resizes because its content changed (form step swap, panel level change, disclosure between two real heights) | Both heights are runtime facts; `auto` is not interpolable and must be the resting value  | Measure → mutate → measure while still `auto` → pin the old value → **two** `requestAnimationFrame`s → set the new one → release to `auto` on `transitionend` **and** a fallback timer. `lib/animate-height.js` in the sample app is the working form. |
| A value that grows into place inside an element that keeps its size otherwise (a chip gaining its filter value)          | The target width is the content's, unknown at author time                                 | Single-column grid, `transition-all` from `grid-cols-[0fr]` to `grid-cols-[1fr]`; keep the clip bare and put padding on the row inside it                                                                                          |
| A composition assembling on first paint, its parts staggered from opposite edges                                         | Per-instance offsets, direction, and a lead/follow delay — a keyframe would fix all three | `translate`/`opacity` on `data-[entered]:` variants, timing inline from the `duration` / `curve` tokens, flipped after two `requestAnimationFrame`s. `lib/auth-entrance.js` in the sample app is the working form.                                     |

No catalogued animation changes a size. A disclosure is `Accordion`, or the first recipe above.

The third row is about a composition whose parts each need their **own** offset and direction, not
about arrivals in general. A shell's two arrivals ARE fixed journeys and ARE catalogued:
`animate-page-enter` (a page arriving on a route change) and `animate-content-enter` (content
settling inside a page already on screen). Reach for those before writing anything; and never run
both on one element, or on an element whose page is still arriving (see their `useWhen`).

Two failure modes to check for before blaming the catalog, because both compile, lint, type-check
and animate **nothing**:

- **A hand-written `transition-[transform]` beside a `translate-x-*` or `scale-*`.** Tailwind v4
  compiles those to the standalone `translate` / `scale` properties, which the list never names.
  Use the named utilities (`transition-transform`, or `transition` when it also fades, a
  `<TransitionGroup>` `move-class` included); `arbitrary-transition` blocks any `transition-[…]`.
- **A single `requestAnimationFrame` before flipping to the end state.** It can land in the frame
  the browser is already painting, so the start state is never committed and the move snaps.

The consumer-facing form of all of this (including the full glitch catalog) is the shipped
`azion-ui-motion-polish` skill. Keep the two in step: a recipe added here is added there.

## Inputs

- `<name>`: kebab-case animation name (e.g. `slide-left`). Utility: `.animate-<name>`.
  Keyframe identifier: camelCase of `<name>` (`slide-left` → `slideLeft`).
- `[component]` (optional): the component that needs it (to record the Theme gap in its spec).

## Steps

### 1. Add the utility + keyframes to `packages/theme/src/tokens/primitives/animations/`

The theme is CSS-first (Tailwind v4); the old `semantic/animations.js` file and the v3 plugin are gone.
An animation is now **two edits in two files**, both under
`packages/theme/src/tokens/primitives/animations/`, compiled into `dist/globals.css`
by `pnpm --filter @aziontech/theme build:tokens`:

In the `animate` map of **`animate.js`** (emitted as `@theme { --animate-<name>: … }`, which
is what makes `animate-<name>` a real utility), add:

```js
'<name>': `<keyframeName> ${duration['<step>']} ${curve['<curve>']}`,
```

- `<duration>` and `<easing>` MUST come from the timing tokens, not raw literals. Use a
  value from `primitives/animations/animate.js` (`duration`: fast-01 70ms, fast-02 110ms,
  moderate-01 150ms, moderate-02 240ms, slow-01 400ms, slow-02 700ms, slow-03 1100ms,
  slow-04 2100ms; `curve`: productive-entrance/-exit, expressive-entrance/-exit) or a
  generic `ease` from `primitives/animations/ease.js`. Mirror how the existing entries
  (`.animate-popup-scale-in`, etc.) reference the same timings.

In the `keyframes` map of **`keyframes.js`** (emitted as real `@keyframes` blocks; Tailwind v4
registers the utility but does **not** generate these), add the matching block. Values are plain
CSS declaration STRINGS, not the camelCase object form the old v3 plugin took:

```js
<keyframeName>: {
  '0%': 'opacity: 0; translate: 0 var(--spacing-xs)',
  '100%': 'opacity: 1; translate: 0 0'
},
```

Keep both in sync (the utility's shorthand references `<keyframeName>`), and add a one-line
`useWhen` entry beside the `animate` map: the catalog carries it to the MCP, so it is what steers
AI-written consumer code toward the right utility.

Two more knobs the maps already use, when the journey is fixed but its size or timing is not:

- **A per-instance value** rides a `var()` with a token default inside the keyframe
  (`calc(var(--page-enter-distance, var(--layout-boundary-inline)) * -1)`), so the utility works
  unconfigured and a shell can retune it in one place.
- **A stagger** rides a `var()` delay in the shorthand
  (`… var(--content-enter-delay, 0s) backwards`). `backwards` is load-bearing: without it a delayed
  follower paints its landed state, then jumps back to the start when the delay expires.

**Fill is a decision, not a default.** `forwards` leaves the end state on the element, including a
`translate`, which makes that element a containing block for any `position: fixed` descendant. An
entrance whose box is a scroll container (the route transition) must NOT fill forwards.

### 2. Record the Theme gap (when a component is given)

Add a row to the component's `## Theme gaps` table in `.specs/<component>.md`:

```
| <name> animation | added to primitives/animations/animate.js + keyframes.js | done (this change) |
```

### 3. Regenerate the catalog

Build the theme first (`pnpm --filter @aziontech/theme build:tokens`): the catalog reads the
token source, but nothing renders until `dist/globals.css` carries the utility and its
`@keyframes`. Then run `pnpm --filter @aziontech/ui build:catalog` (or
`node packages/ui/scripts/build-catalog.mjs`).
Confirm `<name>` now appears in `catalog.json → tokens.animations`. This is what makes
`validate-spec-compliance` accept `animate-<name>` in the component.

### 4. Remind about reduced motion

In the component, the motion-bearing class must pair with `motion-reduce:*` on the same
class string (e.g. `animate-<name> motion-reduce:animate-none`), and the spec's
`## Motion & Animations` table must list `animate-<name>` + its reduced-motion fallback.

### 5. Verify by measuring

Sample the animated property across `requestAnimationFrame` and assert there are interpolated frames
between the start and end values. A snap and a 150ms ease are indistinguishable by eye, and every
silent failure above renders a correct final state, so a screenshot proves nothing.

## Do not

- Do **not** add a keyframe for a journey whose endpoints are only known at runtime (see
  **First: is this a catalog animation at all?**).
- Do **not** add a component-local `@keyframes` or `animate-[…]` / hardcoded timing.
- Do **not** edit `contributing/docs/TOKENS.md` (human mirror; updated separately).
- Do **not** invent a timing outside the `duration` / `curve` / `ease` token sets.
