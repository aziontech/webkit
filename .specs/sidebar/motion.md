# Sidebar: motion and the rail gesture

Part of [`.specs/sidebar.md`](../sidebar.md), in its Motion & Animations section. The checksum there covers this file.

Collapsing and expanding is **CSS-only, driven by a state the component sets**, not by
JavaScript computing an inline `transition` string. The panel carries `data-state="open|closed"`
from `collapsed` (it follows the model during a drag too, unlike the root's committed
`data-state`); the panel's own `data-[state=closed]:` variants and the root's
`has-[>div[data-state=closed]]:` variants carry the width/translate/opacity targets and the
leave-phase easing. The root's variant is **scoped to its own panel by structure** (`> div`), so a
`data-state` inside a slot (an open accordion, a closed menu) never collapses the rail. The
attribute is in the server-rendered HTML, so the first paint lands in the right state before Vue
has hydrated, and the motion plays whenever the state changes. The only place that
computes a transition in JS is the collapsed-rail preview sliver
below, because its width comes from a pointer/focus gesture on a _sibling_ element, not from that
boolean, and CSS has no way to react to a sibling's hover state without an intrusive DOM
restructuring this component does not take on.

| Trigger | Animation / Transition | Mechanism | Reduced-motion fallback |
| --- | --- | --- | --- |
| rail expands | `width` and `min-width` take the sized values in one step (the page reflows once), then the panel slides in: `translate` -100% → 0, `opacity` → 1 | root `has-[>div[data-state=closed]]:` off; panel base classes `duration-moderate-02` · `ease-expressive-entrance` | `motion-reduce:transition-none motion-reduce:translate-none` |
| rail collapses | the panel slides out inside the held width (`translate` 0 → -100%, `opacity` → floor), then `width` and `min-width` drop to 0 in one step (the page reflows once) | `useSidebarLeave` sets `data-leaving` on the root for the slide (until the panel's `translate` ends, 400 ms at most); `not-data-[leaving]:has-[>div[data-state=closed]]:` holds the zero width back; panel `ease-productive-exit` (same duration) | no hold: the width drops at once |
| state restored at mount (a host seeding its persisted `open` / `width` in its own `onMounted`) | none — the restored rail lands in place | `not-data-[settled]:transition-none` on the root **and the panel**: `data-settled` is set two frames after mount, so the first frame paints the restored state with motion off and the second gives every later change a rendered style to tween from | — |
| drag in flight | none — width tracks the pointer frame for frame; the panel's `translate` + `opacity` track the **pull progress** (`next / min`), so the pull is legible below the minimum where the rail itself can no longer narrow | `data-resizing` forces `transition-none` on the root **and the panel**; the panel's `translate`/`opacity` come from an inline style for the length of the drag | — |
| icon rail collapses (`collapsible="icon"`) | the full layout fades out (`opacity` 1 → 0) while the column narrows (`grid-template-columns` sized → rail), then the rail layout takes over and fades in (`animate-fade-in`) | root `grid` with `transition-all` · `duration-moderate-02` · `ease-productive-exit`; `useSidebarRailMotion` sets `data-collapsing` until the root's own `transitionend` (or the duration plus 48 ms), then `data-rail` and `data-entering` | `motion-reduce:transition-none motion-reduce:animate-none`: the rail lands at once |
| icon rail expands | the rail layout leaves at once, the column widens (`grid-template-columns` rail → sized) and the full layout fades in (`animate-fade-in`); a click on the resize handle expands without the fade | `data-rail` cleared with the model; root `ease-productive-entrance`; `data-entering` on the panel for the duration | `motion-reduce:transition-none motion-reduce:animate-none` |
| icon rail dragged open from the handle | none — the column tracks the pointer between the rail width and the minimum, and the full layout's `opacity` tracks how far it has been pulled; release below the minimum settles back to the rail | inline `grid-template-columns` and `opacity` with `transition: none` for the length of the drag (a press that moves under 3px is a click, not a drag) | — |
| column collapses (`collapsible="column"`) | the content fades out (`opacity` 1 → 0) while the column narrows (`grid-template-columns` sized → 0); the trailing border drops once it has closed | the icon rail's track and classes with a zero target; `data-collapsing` until the root's own `transitionend` (or the duration plus 48 ms), then `data-[state=closed]:not-data-[collapsing]:border-e-0` | `motion-reduce:transition-none`: the column closes at once |
| column expands | the column widens (`grid-template-columns` 0 → sized) and the content fades in (`animate-fade-in`) | root `ease-productive-entrance`; `data-entering` on the panel for the duration | `motion-reduce:transition-none motion-reduce:animate-none` |
| column dragged below the minimum, or pulled out from the collapsed edge | none — the column tracks the pointer between zero and the minimum, the panel holds the minimum width, and its `opacity` tracks how far the column is open; the same values on both sides of the collapse threshold | inline `grid-template-columns`, panel `width` and `opacity` with `transition: none` for the length of the drag | — |
| column released below the minimum | the column finishes to zero (past the threshold) or springs back to the minimum (before it), from where the pull left it | the inline values are cleared on release, so the root's and the panel's own transitions take over | `motion-reduce:transition-none` |
| collapsed edge affordance appears / leaves | `animate-fade-in` / `animate-fade-out` | Vue `<Transition>` | `motion-reduce:animate-none` |
| collapsed rail previews / retracts | `width` 0 ↔ `--size-10` (the panel does not move — the sliver is surface only) | JS-computed inline `transition` (`duration['moderate-02']` · `curve['expressive-entrance']`) while entering; the sliver snaps back the instant the inline style is cleared on leave | `prefers-reduced-motion` short-circuit while entering |
| preview zone widens to the sliver | `width` `--size-6` ↔ `--size-10`, snapped (the zone is an invisible hit area, so no layout property animates) | pure CSS `hover:` / `focus-within:` on the zone itself — no JS, no transition | — |
| expand affordance rides the sliver in | `translate` `calc(-1 * --size-10)` ↔ 0, `opacity` 0 ↔ 1 | pure CSS `group-hover:` / `group-focus-within:` — no JS | `motion-reduce:transition-none motion-reduce:translate-none` |
| rail trailing-edge line on hover / focus / drag / preview | `transition-opacity` | Tailwind default (see note) | `motion-reduce:transition-none` |

An off-canvas rail's own `width` and `min-width` never transition: an animated width
lays the page out again on every frame. The width takes its target in one step, timed so the page
column reflows once: at the start of an expand, and at the end of a collapse, after the panel has
slid out inside the held width. On release after a drag the panel's `translate` and `opacity`
finish from wherever the pull left them, and the rail takes its final width at once.

Icon mode (`collapsible="icon"`) is the exception: its column is a one-track `grid` whose `grid-template-columns` transitions between the
sized width and the rail width, so the page beside it follows the column instead of jumping
200px while the navigation is still on screen. The panel never reflows during it: it keeps the
sized width until the column has finished narrowing, fades out as the column closes over it, and
only then switches to the rail layout, which fades in. An expand runs the other way: the rail
layout leaves at once and the full layout fades in while the column opens.

Column mode (`collapsible="column"`) reuses that track with a collapsed width of zero and
no rail layout. Its drag differs from the off-canvas one on purpose: the panel is not carried by
the closing edge (`translate`), it stays anchored to the bar beside it and the edge closes over it,
the same picture as the collapse it previews. The model flips at the threshold while the pointer is
down, like every mode, but nothing visual depends on that flip, so the gesture has no step.

The root carries both `min-w-(--sidebar-min-width)` (the clamp a server-rendered rail lands in
before any JS runs) and `not-data-[leaving]:has-[>div[data-state=closed]]:min-w-0`, so the floor
flips between 0 and the min token with the width, in the same step.

**The gesture has three phases: resize, fade, remove.** Between `min-width` and `max-width` the
rail resizes and nothing fades. Once the pull reaches the **minimum** and the user persists, the
content begins to **fade** while the rail keeps following the pointer. Past the collapse threshold,
release **removes** it; release before the threshold springs the rail back to the minimum at full
opacity.

**A drag tracks the pointer past the minimum width.** `min-width` is a resting constraint, not a
gesture one: `data-[resizing]:min-w-0` releases it while a pointer is down, so the rail's edge
follows the pointer for the whole gesture. Pinning it instead stops the rail under the pointer for
the last `COLLAPSE_SNAP` px and then jumps the whole snap distance in one frame the instant
`collapsed` flips: measured 256 → 196, in a gesture that is otherwise 4px per frame.

**Above the minimum the panel is the rail, at the rail's width.** Below it the panel holds the
minimum and is carried by the closing edge: it does not reflow further, because the minimum is the
width the rail's labels were fitted to and narrowing past it truncates them (measured: `SQL
Database` ellipsizes at 225px). It keeps `min-width` and takes an inline `translate` of
`railWidth - minWidth`, holding its trailing edge flush with the rail's (measured gap: 0px at every
sample). Leaving it at `translate: 0` pins the content in place while the rail's edge sweeps across
it: the reading that the content sits on a layer _beneath_ the rail rather than being carried by
it. Sliding it by pull progress while the rail stands still is the same failure, louder.

**`inert` commits on release, not mid-gesture.** `collapsed` flips while the pointer
is still down, so the collapsed _semantics_ are gated on `!resizing`: a rail that is visible and
tracking the pointer is never removed from the accessibility tree.

An inline value that overrides one of these classes must be written as **`translate`**, never
`transform`: the resting values come from `translate-x-0` / `data-[state=closed]:-translate-x-full`,
which in Tailwind v4 compile to the standalone `translate` property. `transform` is a _different_
property, so an inline `transform` does not override the class: the two compose. Writing the same
property the class writes is what makes the inline value win.

The collapse takes `ease-productive-exit`, not `ease-expressive-exit`. `expressive-exit` is
`cubic-bezier(0.95, 0.05, 0.8, 0.04)`: near-flat for most of its run and near-vertical at the end.
That reads as intent on an opacity, but on a layout width it holds the rail still and then snaps it
shut. The exit curve for the rail's own box is the productive one.

The panel holds the rail's width (`calc(var(--sidebar-width) - 1px)`) so it slides out whole
instead of reflowing. `--sidebar-width` is the rail's **border** box; the 1px is the root's own
`border-r`, so the panel fills exactly the box it sits in. At the full width it ran under the
hairline, and every row and the scrollbar moved 1px right the moment the width was set: after a
server-rendered first paint, where the width is not yet set and the panel fills the box on its own.

### Progressive enhancement — what still needs JavaScript, and what does not

| Interaction | Works before hydration? | Why |
| --- | --- | --- |
| Initial paint — correct width/collapsed state, no flash | Yes | The panel's `data-state` and the width/min/max custom properties are all in the server-rendered HTML; the CSS reacts with no script running |
| Collapse / expand _motion_ once triggered | Yes, as CSS | The animation itself (`has-[>div[data-state=closed]]:` width/translate/opacity, the enter/exit curve) is CSS, not a JS-computed `transition` string — it plays correctly whenever the panel's `data-state` changes |
| Collapsing / expanding _before hydration_ | No | The visible trigger is the `IconButton`'s `@click`, which needs Vue's event binding; nothing else toggles the rail. Only the motion mechanism is CSS-only, not yet the trigger |
| Trailing-edge accent line, hover/focus states already visible on the page | Yes | Plain `:hover`/`:focus-visible` on elements Vue did not need to attach — real from first paint |
| Collapsed-rail hover/focus preview sliver | No | The zone that is hovered and the rail whose width grows are siblings (the rail must stay a sibling of the affordance — see "The collapsed rail previews itself" — so CSS has no cross-sibling hook without restructuring the DOM) |
| Drag-to-resize | Baseline only | `resizable` adds native CSS `resize: horizontal` on the root as a zero-JS fallback (works pre-hydration, respects the same `min-width`/`max-width`); once mounted (`data-hydrated`) it is switched off (`resize-none`) in favor of the custom `role="separator"` handle, which alone provides the accessible name, `aria-valuenow`, keyboard nudge, snap-to-collapse, and a consistent cross-browser affordance the native resize grip cannot |
| Keyboard nudge, snap-to-collapse | No | Inherently require reading pointer/key input; no CSS equivalent |

The native `resize` grip renders at the box's corner and is not stylable consistently across
browsers (Chromium exposes `::-webkit-resizer`; Firefox does not): it is a functional, not visual,
fallback for the brief pre-hydration window, not a replacement for the handle's design.
