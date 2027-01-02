# Page entrances and transitions

Part of [azion-ui-motion-polish](../SKILL.md), which holds the rules every motion follows (utilities, timing
tokens, properties, reduced motion).

| The moment | Section |
| --- | --- |
| A route change, or content that settles inside a page on screen | The two arrivals the theme ships |
| Content that animates while its page still slides in | A page arrives once |
| A shell of your own that swaps routes or steps | Route and step transitions |
| The first paint of a composed screen (a form beside an illustration) | The first paint of a composed screen |

## The two arrivals the theme ships: do not hand-roll them

`@aziontech/theme` carries both entrances an app shell needs, as ordinary utilities. Use them; a
per-app copy is a copy that drifts, and the reasoning below is already baked into these.

| Utility | What it is for | Where it goes |
| --- | --- | --- |
| `animate-page-enter` | A page arriving on a route change. Travels in from the LEFT — navigation lives on that edge, so a page arriving from it reads as coming FROM the row that was clicked; a plain fade has no origin and a right-side arrival reads as going back. | The **content zone only**, keyed on the route path. Never the shell. |
| `animate-content-enter` | Content settling inside a page that is already on screen — a load resolving, a list swapping, a step changing. Rises a hair rather than travelling: the page is in place and only its contents changed. | The block that changed. |

`ConsoleLayout` already carries `animate-page-enter` on its `<main>`; write it yourself only on the
content zone of a shell you own (the focused creation shell):

```vue creation-shell.vue
<!-- the content zone of a shell you own -->
<div :key="route.path" class="animate-page-enter motion-reduce:animate-none overflow-auto">
  <slot />
</div>

<!-- two columns assembling in reading order: lead, then follow one fast-01 behind -->
<aside class="animate-content-enter motion-reduce:animate-none">…</aside>
<section
  class="animate-content-enter motion-reduce:animate-none [--content-enter-delay:var(--transition-duration-fast-01)]"
>…</section>
```

- **`--content-enter-delay`** is the stagger knob (default `0s`). One `fast-01` between lead and
  follow: simultaneous arrival reads as a swap, the offset reads as choreography.
- **`--page-enter-distance`** is the travel (default: one `--layout-boundary-inline`). Retune it per
  shell, not per page.
- **Neither fills forwards, on purpose.** A filled entrance leaves a `translate` on the element,
  which makes it a containing block for any `position: fixed` descendant, and the page-enter box is
  usually the scroll container, so its sticky children would start measuring against it.
- **`motion-reduce:animate-none` on both**, always.

## A page arrives once

The route transition **is** the page's entrance. Anything inside that page which also animates **on
mount** runs concurrently with it, and because both usually take their timing from the same tokens,
they run in lockstep, which does not read as two animations. It reads as one element travelling on a
diagonal.

The signature, sampled across `requestAnimationFrame` on a real navigation:

```
  8ms   block: opacity 0.10, rising 7.2px      page: opacity 0.10, sliding -21.5px
 91ms   block: opacity 0.63, rising 2.96px     page: opacity 0.63, sliding -8.88px
```

**Identical opacities frame for frame is the tell**: one entrance, played twice, on two axes. Fix it
so the page lands first (`opacity 1`, `translate none`) and only then does anything inside it move.

A content-settle entrance is earned only when the content changes inside a page that is **already
standing**. Three shapes this goes wrong in:

| Shape | What you see | Fix |
| --- | --- | --- |
| A settle class on a block that _is_ the page | The diagonal above | Drop it. The route transition carries the arrival; animate only on a swap, or after a load resolves |
| Two variants of one screen, each rendering its own shell | Chrome blinks and the page re-slides on a switch that navigated nowhere | Hoist the shell to the parent that swaps them, so only the content zone changes |
| A screen whose content is genuinely read on arrival | Content pops in when the read lands | A wire for the read, then the settle after it — two beats, never overlapping |

- **A wire is per shape, not per route.** If one URL resolves to two different layouts, each needs a
  wire of **its own** shape. A wire that resolves into a different layout is the jump it exists to
  prevent. Verify by measuring the block's top and height in the wire and after it settles: a couple
  of px is a settle, tens of px is a jump.
- **Measure, never eyeball.** A snap and a 240ms ease are indistinguishable by eye in review. Sample
  the animated property across `requestAnimationFrame` and assert there are interpolated frames
  between the two ends, and that the page's own frames are finished before the content's begin.

## Route and step transitions

```vue App.vue
<RouterView v-slot="{ Component, route }">
  <Transition
    mode="out-in"
    enter-active-class="transition-opacity duration-moderate-01 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-fast-02 ease-productive-entrance motion-reduce:transition-none"
    leave-to-class="opacity-0"
  >
    <!-- THE KEYED WRAPPER IS LOAD-BEARING: see the glitch catalog. -->
    <div :key="route.path">
      <component :is="Component" />
    </div>
  </Transition>
</RouterView>
```

- **A step swap is an order of magnitude smaller than an entrance.** Leave `fast-02`, enter
  `moderate-01`: the old card is gone before the new one commits, which is what makes a step change
  read as a step change rather than as a change of screen.
- **`out-in` between siblings of different heights**, so the two never fight for the same column.
  But **never `out-in` inside a box that is resizing**: the field area collapses to nothing in
  between and the box dips on the way. There, cross-fade with the leaving block taken out of flow
  (`leave-active-class="absolute inset-x-0 top-0"`) so the incoming one owns the layout immediately
  and the box has a single height to travel to.
- **Every routed step needs exactly one root element.** A fragment root cannot be animated.
- **Match the skeleton to what replaces it.** A Skeleton in the exact geometry of its target button
  makes the swap a pure cross-fade with no height to travel, so nothing jumps under the cursor.

## The first paint of a composed screen

A screen that is a composition (a form beside an illustration, a card beside a panel) assembles
from its parts instead of fading in as one flat block: each part travels in from **its own outer
edge**, one leading and the other a beat behind.

```js onboarding-page.vue
const ENTER = `${duration['slow-01']} ${curve['expressive-entrance']}`
const leadStyle = { transition: `opacity ${ENTER}, translate ${ENTER}, transform ${ENTER}` }
const followStyle = { ...leadStyle, transitionDelay: duration['fast-01'] }

// TWO frames, not one. A single requestAnimationFrame can land in the frame the
// browser is already painting, so the from-state is never committed, there is no
// change left to interpolate, and the move snaps.
const entered = ref(false)
onMounted(() => {
  requestAnimationFrame(() => requestAnimationFrame(() => (entered.value = true)))
})
```

```vue onboarding-page.vue
<div
  :data-entered="entered || null"
  :style="leadStyle"
  class="-translate-x-6 opacity-0 data-[entered]:translate-x-0 data-[entered]:opacity-100 motion-reduce:translate-x-0 motion-reduce:opacity-100 motion-reduce:transition-none"
>
```

- **`slow-01` + `expressive-entrance`, not the interaction budget.** A card- or console-sized object
  crossing real distance reads as confident at 400ms and as a twitch at 150. The ≤150ms rule governs
  _feedback_; this is a scene arriving. Keep it to first paint, never replay it on a step change.
- **Stagger, don't synchronise.** One `fast-01` between lead and follow. Simultaneous arrival reads
  as a slide transition; the offset reads as choreography.
- **Timing rides `style`, states ride `data-*`.** Tailwind cannot emit a per-state duration/easing
  from theme tokens, so the two `transition` declarations are inline (read from `duration` / `curve`,
  still never a literal) while the offsets and opacities stay in `data-[entered]:` classes.
- **Scale the offset to the element's relationship with the page edge.** A panel that _is_ the right
  edge travels a short step (a longer one opens a visible strip of bare canvas beside it on the way
  in); an element that runs off-page can travel further.
- **Direction carries meaning.** If two screens sit in a flow, enter each from the side it occupies
  in that flow, so moving between them reads as a direction rather than as two unrelated page loads.
- **Reduced motion kills it whole**: `transition: 'none'` in the style _and_ the
  `motion-reduce:translate-x-0 motion-reduce:opacity-100` landing classes, so the from-state is
  never what the user is left looking at.
- **The entrance belongs to the LAYOUT, not the screen.** If three steps share a shell, put the
  shell (and the entrance) on the parent route so it mounts once: the chrome holds still and only
  the card swaps. Give each step its own copy and every step change replays the 400ms slide, so the
  user reads three page loads where they only changed step.
