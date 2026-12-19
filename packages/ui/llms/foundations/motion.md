# Motion

> The catalogued animate-* utilities, their timing, when to use each, and reduced motion.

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
mark and a strip with a pause control may loop.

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

## Animation utilities

| Class | Value | Use when |
| --- | --- | --- |
| `animate-autoplay-progress` | `autoplayProgress 2100ms linear forwards` | The hairline that fills while a rotating band (QuoteTabs, MediaTabs, ArticleHighlightSection) waits to advance. Set animation-duration ON THE ELEMENT to the rotation interval, key the element on the slide so it restarts, pause it with animation-play-state while the rotation holds, and anchor its transform origin at the inline start. |
| `animate-blink` | `blink 1s step-end infinite` | The caret while text is being typed or streamed (StreamingResponse); it stops when the typing does. A typing loop that never ends needs a visible pause control. A caret that is only decoration is blink-settle. |
| `animate-blink-settle` | `blink 1s step-end 4` | Four caret blinks, then a solid caret (4s): a decorative cursor that stops by itself within 5 seconds (WCAG 2.2.2), as in Eyebrow and HeroTitle. Not while text is really being typed (blink). |
| `animate-brand-marquee` | `brandMarquee 59s linear infinite` | Owned by the Marquee component: a strip of logos or photos looping forever, which is allowed only because Marquee pauses on hover and focus-within and shows a pause button. Render <Marquee />, never the class by hand. |
| `animate-content-enter` | `contentEnter 240ms cubic-bezier(0.39, 0.57, 0.56, 1) var(--content-enter-delay, 0s) backwards` | Content settling INSIDE a page that is already on screen: loading resolving to content, a wire resolving to a result, a tab or step switching, a filtered list swapping, a row being added. Never on first paint: wrap the swap in a Transition WITHOUT appear (mode="out-in", enter-active-class="animate-content-enter motion-reduce:animate-none"), so only later swaps move. Also the scroll-into-view entrance of a marketing scene. Stagger a follower with --content-enter-delay. |
| `animate-content-enter-from-end` | `contentEnterFromEnd 240ms cubic-bezier(0.39, 0.57, 0.56, 1) backwards` | Content of a later tab or step sliding in from the end edge while the tab bar stays still: the tab panel of Tabs, the content under PageTabs, the next Wizard step. Pick the side with useEnterFrom (@aziontech/ui/use-enter-from) and set it as data-enter-from on the entering element; flips with the reading direction. Never on first paint (a Transition without appear). |
| `animate-content-enter-from-start` | `contentEnterFromStart 240ms cubic-bezier(0.39, 0.57, 0.56, 1) backwards` | The mirror of content-enter-from-end: content of an earlier tab or step sliding in from the start edge. |
| `animate-content-exit` | `contentExit 240ms cubic-bezier(0.55, 0.09, 0.68, 0.53) forwards` | The exit of content-enter, on the same element (leave-active-class): the content sinks back the same distance and fades out over the same duration, so a row or block removed from a page already on screen leaves the way it came. Not for a backdrop or banner (fade-out) or an anchored popup (popup-scale-out). |
| `animate-fade-in` | `fadeIn 220ms ease-in-out` | Something appearing in place with no direction: a backdrop, an in-page Alert or banner, a disclosure body opening, a skeleton swapping to its content in place, an overlay that covers the page. Not for an anchored popup (popup-scale-in), a side panel (slide-in-*) or content settling into a page (content-enter). |
| `animate-fade-out` | `fadeOut 220ms ease-in-out` | The exit of fade-in: a backdrop, banner or overlay leaving in place. Use it as the leave-active-class of the same Transition. |
| `animate-flow-dash` | `flowDash 700ms linear infinite` | Dashes flowing along an SVG connector that shows a LIVE status (a clone or deploy in progress, with an aria-live label); it stops when the status ends. Set a stroke-dasharray whose cycle divides 24 (e.g. 4 4) so the loop is seamless. A decorative connector is flow-dash-settle. |
| `animate-flow-dash-settle` | `flowDash 700ms linear 6` | Marching dashes along a decorative SVG connector, six cycles then still (4.2s, WCAG 2.2.2), as in FlowDiagram and the highlighted path of Diagram; same stroke-dasharray contract as flow-dash. |
| `animate-page-enter` | `pageEnter 240ms cubic-bezier(0.39, 0.57, 0.56, 1)` | A page arriving on a route change, on the CONTENT ZONE only, never the shell: ConsoleLayout and the docs shell already do it, so a block rendered inside them adds nothing. A full page without a shell (create, onboarding, sign-in, error pages) puts it on its <main>, keyed on the route path. Never on a tab panel. Nothing inside the page may animate on mount at the same time: the two run in lockstep and read as one element travelling on a diagonal. |
| `animate-ping-settle` | `ping 1s cubic-bezier(0, 0, 0.2, 1) 3` | Three attention rings radiating from a small element, then still (3s): draws the eye once without looping (WCAG 2.2.2), as in the TutorialPanel hotspot. Remount the element to replay it. Not for a status that lasts (status-pulse). |
| `animate-popup-scale-in` | `popupScaleIn 150ms cubic-bezier(0.39, 0.57, 0.56, 1)` | An anchored overlay or a modal panel opening: Dropdown, Popover, Tooltip, HoverCard, Select, Combobox, DatePicker, a slash-command menu, the Dialog panel. Set --popup-origin to the side of the trigger (center for a dialog). Not for content in the page flow such as an Alert (fade-in). |
| `animate-popup-scale-out` | `popupScaleOut 110ms cubic-bezier(0.55, 0.09, 0.68, 0.53)` | The exit of popup-scale-in, on the same element (leave-active-class). |
| `animate-progress-indeterminate` | `progressIndeterminate 2100ms cubic-bezier(0.39, 0.57, 0.56, 1) infinite` | Owned by the Progress component (<Progress indeterminate />): the primary sweep of a linear bar whose end is unknown. Never by hand. |
| `animate-progress-indeterminate-short` | `progressIndeterminateShort 2100ms cubic-bezier(0.17, 0.84, 0.44, 1) 1100ms infinite` | Owned by the Progress component: the secondary short sweep that follows progress-indeterminate. Never by hand. |
| `animate-ring-pulse` | `ringPulse 2400ms cubic-bezier(0.4, 0, 0.2, 1) infinite` | A soft ring breathing out from the mark of the item the reader is on, one slow pulse every 2.4s for as long as it stays active, in --primary at low alpha: the active dot of Stepper (owner decision CR-NAV-6). Needs a round element that does not clip its own shadow. Not for a status that lasts (status-pulse) or a ring radiating outward (ping-settle). |
| `animate-shimmer` | `shimmer 1.6s linear infinite` | Owned by the Skeleton component: render <Skeleton />, never the class by hand. For the placeholder of content that is still loading. A few components also sweep it over their own text while work runs: the Reasoning label while the model thinks, the ResponseLoading text, and the running step of AgentActivity (its title) and LogViewer.Steps (its description). Nowhere else. |
| `animate-slide-in-end` | `slideInEnd 400ms cubic-bezier(0.17, 0.84, 0.44, 1)` | A panel entering from the end edge: the Drawer (settings, details, create forms), a detail panel. Flips with the reading direction. |
| `animate-slide-in-start` | `slideInStart 400ms cubic-bezier(0.17, 0.84, 0.44, 1)` | A panel entering from the start edge: a sidebar or navigation drawer, a start-anchored Drawer, a collapsible side list. Flips with the reading direction. Wrap the v-if in a Transition with enter-active-class. Not for a bottom sheet on a phone (that slides up, which the catalog does not cover). |
| `animate-slide-out-end` | `slideOutEnd 240ms cubic-bezier(0.95, 0.05, 0.8, 0.04)` | The exit of slide-in-end (leave-active-class). |
| `animate-slide-out-start` | `slideOutStart 240ms cubic-bezier(0.95, 0.05, 0.8, 0.04)` | The exit of slide-in-start (leave-active-class). |
| `animate-spin` | `spin 1s linear infinite` | Owned by the Spinner component: render <Spinner /> (or the loading prop of Button, IconButton and StatusIndicator), never the class on an icon. For a wait whose length is unknown. Not for a live status (status-pulse) or decoration (spin-settle). |
| `animate-spin-settle` | `spin 4200ms cubic-bezier(0.4, 0, 0.2, 1)` | One eased revolution, then still (4.2s): a decorative rotating glow that stops by itself within 5 seconds (WCAG 2.2.2), as in HighlightButton and CopyPromptButton. Ends on its start frame. Not for loading (Spinner). |
| `animate-status-pulse` | `pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite` | A small status mark that pulses for as long as the status lasts: a live dot, a streaming sparkle, the dots of a reply on its way (StatusIndicator with live, ResponseLoading, TableLiveButton, ArtifactCanvas). The motion is the signal, so it stops when the status ends. Not for a loading placeholder (Skeleton), a wait (Spinner) or decoration (ping-settle). |
| `animate-texture-wave-a` | `textureWaveA 4800ms cubic-bezier(0.39, 0.57, 0.56, 1) forwards` | Owned by the Texture component: one of the two crossing bands of a pixelate texture, drifting and easing to a stop (4.8s, WCAG 2.2.2). Set --texture-wave-shift on the element to one period of its banding measured along X, and overhang the element by that much on the side it travels toward, or the field uncovers. |
| `animate-texture-wave-b` | `textureWaveB 4800ms cubic-bezier(0.39, 0.57, 0.56, 1) forwards` | Owned by the Texture component: the counter-drifting band of that pair (same --texture-wave-shift contract, opposite direction). |

## Duration and easing tokens

| Group | Count | Tokens |
| --- | --- | --- |
| transition | 8 | `--transition-duration-fast-01` · `--transition-duration-fast-02` · `--transition-duration-moderate-01` · `--transition-duration-moderate-02` · `--transition-duration-slow-01` · `--transition-duration-slow-02` · `--transition-duration-slow-03` · `--transition-duration-slow-04` |
| ease | 7 | `--ease-expressive-entrance` · `--ease-expressive-exit` · `--ease-in` · `--ease-in-out` · `--ease-out` · `--ease-productive-entrance` · `--ease-productive-exit` |
| animate | 29 | `--animate-autoplay-progress` · `--animate-blink` · `--animate-blink-settle` · `--animate-brand-marquee` · `--animate-content-enter` · `--animate-content-enter-from-end` · `--animate-content-enter-from-start` · `--animate-content-exit` · `--animate-fade-in` · `--animate-fade-out` · `--animate-flow-dash` · `--animate-flow-dash-settle` · `--animate-page-enter` · `--animate-ping-settle` · `--animate-popup-scale-in` · `--animate-popup-scale-out` · `--animate-progress-indeterminate` · `--animate-progress-indeterminate-short` · `--animate-ring-pulse` · `--animate-shimmer` · `--animate-slide-in-end` · `--animate-slide-in-start` · `--animate-slide-out-end` · `--animate-slide-out-start` · `--animate-spin` · `--animate-spin-settle` · `--animate-status-pulse` · `--animate-texture-wave-a` · `--animate-texture-wave-b` |
