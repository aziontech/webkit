# Rule: motion uses theme animation tokens only — never hardcoded timing or a lib

Animation in UI built on `@aziontech/ui` is constrained to the design system's motion
vocabulary: the `animate-*` utilities and the `duration-*` / `ease-*` / `curve` tokens from
`@aziontech/theme`. Motion confirms an action or guides attention (it never decorates) and it
always has a reduced-motion escape. This is the invariant behind the `/azion-ui-motion-polish` skill
(which is the how-to); this rule is the constraint.

## Do

- Animate with the catalogued `animate-*` utilities (`animate-fade-in`, `animate-content-enter`,
  `animate-popup-scale-in/out`, …): discover the catalog via the Azion UI MCP or
  `node_modules/@aziontech/theme`. For `animate-popup-scale-*`, set `--popup-origin` per instance.
- Take timing only from tokens: `duration-fast-01/02`, `duration-moderate-01/02`,
  `duration-slow-01/02`; curves `ease-productive-entrance/exit`, `ease-expressive-entrance/exit`.
- Animate **only compositor props**: `transform` and `opacity`. Interaction feedback is ≤ `duration-moderate-01`
  (150ms): `ease-out` on entrance, `ease-in` on exit.
- Pair **every** motion-bearing class with a `motion-reduce:*` escape on the same class string:
  `motion-reduce:transition-none` / `motion-reduce:transform-none` / `motion-reduce:animate-none`.
- For `data-state="open|closed"` overlay motion, read `duration` + `curve` from the tokens and emit
  the inline `transition` per phase; keep transform/opacity in classes, only timing inline.

## Don't

- A hardcoded duration (`duration-[180ms]`, `transition: opacity 200ms`) or an inline
  `ease-[cubic-bezier(...)]`: the values live in the theme tokens.
- Animating layout props (`width`, `height`, `top`, `left`, `margin`, `padding`): they thrash
  layout.
- A component-local `@keyframes`, or any external animation library (`gsap`, `framer-motion`,
  `motion`, `@vueuse/motion`, `@formkit/auto-animate`, lottie, popmotion). Use the utilities above +
  Vue `<Transition>` / `<TransitionGroup>`.
- A motion class with no `motion-reduce:*` fallback.
- An arbitrary transition list (`transition-[…]`). Use the named utility that covers every
  property the element animates: `transition-transform` (it covers `translate`, `scale` and
  `rotate`, which Tailwind v4 compiles to standalone properties), `transition-opacity`,
  `transition-colors`, `transition-shadow`, `transition` when it moves and fades, and
  `transition-all` only on a box that changes its size (a `0fr` → `1fr` grid track, a measured
  height).
- A "Show more" text link, or a fade without the fold, for content folded inside a card, a row or
  a form: use the inline disclosure below.

## Which one to use

Pick by what is happening on screen. Where a component owns the motion, render the component,
never the class.

| What is happening                                                                   | Use                                                                                                                                | Owned by                                                                           |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| A wait of unknown length                                                            | `Spinner`, or the `loading` prop of Button, IconButton, StatusIndicator                                                            | Spinner (`animate-spin`)                                                           |
| Content still loading                                                               | `Skeleton`                                                                                                                         | Skeleton, Reasoning, ResponseLoading, AgentActivity, LogViewer (`animate-shimmer`) |
| A bar whose end is unknown                                                          | `Progress` with `indeterminate`                                                                                                    | Progress                                                                           |
| A status that lasts: live, streaming, listening, a reply on its way                 | `StatusIndicator` with `live`, or `animate-status-pulse` on the small mark                                                         | StatusIndicator, ResponseLoading, TableLiveButton, ArtifactCanvas                  |
| Text being typed or streamed                                                        | `animate-blink` on the caret                                                                                                       | StreamingResponse                                                                  |
| A route change                                                                      | `animate-page-enter` on the page's `<main>`                                                                                        | ConsoleLayout and the docs shell already do it                                     |
| Content settling in a page already on screen (loading done, step switch, row added) | `animate-content-enter` / `animate-content-exit`, through a Transition without `appear`                                            | —                                                                                  |
| A tab switch                                                                        | `animate-content-enter-from-end` / `-from-start` by the tab order (`useEnterFrom`), `animate-content-enter` when there is no order | Tabs (`Tabs.Content`)                                                              |
| A backdrop, banner, in-page Alert or disclosure body appearing in place             | `animate-fade-in` / `animate-fade-out`                                                                                             | —                                                                                  |
| An anchored popup or a dialog panel                                                 | `animate-popup-scale-in` / `-out` with `--popup-origin`                                                                            | Popover, Tooltip, DropdownMenu, Select, Combobox, DatePicker, Dialog               |
| A side panel                                                                        | `animate-slide-in-end` / `-out-end` (or `-start`)                                                                                  | Drawer                                                                             |
| A rotating band waiting to advance                                                  | `animate-autoplay-progress`                                                                                                        | QuoteTabs, MediaTabs, ArticleHighlightSection                                      |
| A logo or photo strip                                                               | `Marquee`                                                                                                                          | Marquee (`animate-brand-marquee`)                                                  |
| Decoration: a glow, a caret, a pulse, attention rings, a connector                  | the `-settle` variant (`spin-settle`, `blink-settle`, `ping-settle`, `flow-dash-settle`)                                           | HighlightButton, Eyebrow, TutorialPanel, FlowDiagram                               |
| A connector that shows a live status                                                | `animate-flow-dash`                                                                                                                | —                                                                                  |
| A texture                                                                           | `Texture`                                                                                                                          | Texture (`animate-texture-wave-a/b`)                                               |

Decoration always stops by itself within 5 seconds (WCAG 2.2.2). Only a live status, a loading
mark and a strip with a pause control may loop. The one decorative glow that keeps turning is
`CopyPromptButton`'s (`animate-spin-slow`, owner decision); never use that utility anywhere else.

## The panel recipe (sidebar / drawer / any v-if region)

A conditionally rendered region never animates by itself: wrap the `v-if` in a Vue `Transition`
and hand the enter/leave phases to the catalogued utilities. Every entrance has its exit. For
lateral panels the pair is `animate-slide-in-start` / `animate-slide-out-start` (end-anchored
drawers use the `-end` pair; both flip in right-to-left pages):

```vue app-layout.vue
<Transition
  enter-active-class="animate-slide-in-start motion-reduce:animate-none"
  leave-active-class="animate-slide-out-start motion-reduce:animate-none"
>
  <aside v-if="sidebarOpen">...</aside>
</Transition>
```

Content or backdrops appearing in place use `animate-fade-in` / `animate-fade-out` in the same
shape; a vertical disclosure is the `Accordion` component.

## The inline disclosure (show more, show less)

Content folded inside a card, a message, a row or a form opens one way everywhere: the
`Reasoning`, `Sources`, `Trace`, `SubagentCard`, `PromptQueue`, `ToolCall`, `ToolApproval`,
`Field.Group` and `SchemaForm` sections fold. The trigger is a 16px `az az-chevron-right` beside the
label, turning 90° open (`data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90` with
`transition-transform`), and the whole row is the button, with `aria-expanded` and `aria-controls`.
The panel is a one-column grid whose row grows from `grid-rows-[0fr]` to `grid-rows-[1fr]`
(`transition-all`) while its child fades in (`*:transition-opacity`), `duration-fast-02`,
`ease-productive-entrance` in and `-exit` out, `motion-reduce:transition-none` on both; the child is
`min-h-0 overflow-hidden` with no padding. The full recipe is the `/azion-ui-motion-polish` skill.
A list that pages in more rows keeps `Load more`, a page section uses `Accordion`.

## The swap recipe (loading done, tab or step switch)

Content that replaces other content inside a page animates only when it swaps, never on first
paint: on first paint the page's own `page-enter` is running, and the two together read as one
element travelling on a diagonal. A Transition without `appear` does exactly that:

```vue
<Transition
  mode="out-in"
  enter-active-class="animate-content-enter motion-reduce:animate-none"
>
  <Skeleton v-if="loading" />
  <ServiceList v-else :items="items" />
</Transition>
```

Key the content on the step (`:key="step"`) for a step switch.

A tab switch slides sideways by the tab order: a later tab enters from the end, an earlier one from
the start, mirrored in right-to-left pages. `Tabs.Content` already does it. Content a page swaps
itself (a tab that is a route, a `?tab=` body) reads the edge from `useEnterFrom` and sets it on the
entering element, which picks its own utility:

<!-- snippet: partial -->

```vue
<script setup lang="ts">
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  const { enterFrom } = useEnterFrom(['overview', 'versions', 'settings'], tab)
</script>

<template>
  <Transition
    mode="out-in"
    enter-active-class="
      data-[enter-from=end]:animate-content-enter-from-end
      data-[enter-from=start]:animate-content-enter-from-start
      not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
    "
  >
    <div :key="tab" :data-enter-from="enterFrom ?? undefined">…</div>
  </Transition>
</template>
```

Set the attribute on the entering element itself, never on a wrapper: a page that nests tabs in
tabs would match both. A marketing scene
that plays when it scrolls into view uses the same utility behind a data attribute
(`data-entered:animate-content-enter`).

## When no utility fits

These keep a token-timed `transition-*` (`duration-*` and `ease-*` tokens, a `motion-reduce:`
escape): a bottom sheet on a phone (it slides up, which the catalog does not cover), toasts
restacking, a menu re-positioning between items, a chevron rotating, a save bar rising, a
colour or background change on hover. They take a named transition utility
(`transition-transform`, `transition-opacity`, `transition-colors`, `transition`, or
`transition-all` for a size), never a `transition-[…]` list. Ask the Azion UI MCP (`list_tokens` with category
`animations`) for every utility, its timing, when to use it and which components use it.

## Enforcement

- The mandatory `motion-reduce:*` escape overlaps the shipped `azion-ui-accessibility` rule (motion is
  an a11y concern) and is verified at runtime by the `azion-ui-verifier` agent (it exercises
  `prefers-reduced-motion`).
- The no-external-lib constraint holds because the forbidden packages are never installed: an import
  fails the build.
- The token discipline (no hardcoded ms / inline `cubic-bezier` / layout-prop animation) is the
  `/azion-ui-motion-polish` review pass; where a stylelint rule can catch a raw `cubic-bezier(` or a
  bare `transition: all`, wire it as the mechanical floor. Suggestion is not the ceiling: what a lint
  can block, block.

- What CI checks on the library itself: `no-hardcoded-motion` in `lint:quality` (numeric
  `duration-150`, arbitrary timing, unknown `animate-*` names, a missing `motion-reduce:`);
  `no-unowned-element` (an owned animation such as `animate-spin` or `animate-shimmer` used outside
  its component); `test/standards/motion-usage.test.mjs` (every name is catalogued and used, every
  entrance has its exit, a loop is only used by a live or pausable part, `page-enter` only on a
  `<main>`, `content-enter` never on first paint, a tab switch in a block, an example or an app
  slides by the tab order); the theme's `motion-catalog.test.mjs` (every
  animation runs a keyframe that moves, nothing animates to `auto` or a layout property); and the
  docs smoke test, which plays every sample on the Motion page and fails one that does not move.

### Known `no-hardcoded-motion` gaps (review still owns these)

The lint is a heuristic over class and style strings; one shape is known to slip past it and
stay a review concern:

- **The `motion-reduce:` pairing check reads only the static `class` attribute**: when the escape
  lives in a coexisting bound `:class` fragment, the static-side motion class is flagged even
  though the element is correctly paired.
