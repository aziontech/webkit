# Size transitions: a box that changes height or width

Part of [azion-ui-motion-polish](../SKILL.md), which holds the rules every motion follows (utilities, timing
tokens, properties, reduced motion). These are the only two
layout properties a motion may change.

A box whose content changes (a form that swaps steps, a chip that gains a value, a panel that
drills into a sub-level) **snaps** to its new size. That snap is the glitch: it reads as one
element being replaced by a different one rather than as the same element answering. Neither case
has a catalogued `animate-*` (a keyframe cannot know the two heights), so both are transitions,
and both are allowed only in the exact shapes below.

## Height — the box follows its content

CSS cannot interpolate to or from `height: auto`, and `auto` is what the box must be at rest: a
height pinned in JS stops responding to a resize, a late-loading font, or a validation line
appearing. So height is measured and pinned **only for the length of the move**, then released.

Two ways to drive it. Use the **observer** when the content resizes continuously (a field appears,
a Skeleton swaps for a button):

```js auth-card.vue
// The measured element is INSIDE the one being sized and never gets a height of
// its own — otherwise the wrapper animating to it feeds straight back into the read.
const cardContent = ref(null)
const cardHeight = ref(0)
let observer = null

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    cardHeight.value = Math.round(entry.contentRect.height)
  })
  observer.observe(cardContent.value)
})
onBeforeUnmount(() => observer?.disconnect())
```

```vue auth-card.vue
<!-- Padding lives OUTSIDE the sized box: the read is content-box, so padding on the
     animated element is counted out of the height it travels to and clips by 2× the step. -->
<div class="p-(--spacing-lg)">
  <div
    :style="cardHeight ? { height: `${cardHeight}px` } : undefined"
    :data-resizing="resizing || null"
    class="transition-all duration-moderate-02 ease-productive-entrance data-[resizing]:overflow-hidden motion-reduce:transition-none"
  >
    <div ref="cardContent"><!-- never sized --></div>
  </div>
</div>
```

Use the **measure-mutate-measure** form when the change is discrete (a wizard step, a panel level):

```js create-wizard.vue
const from = node.offsetHeight // still auto — this is what the user is looking at
mutate()
await nextTick()
const to = node.offsetHeight // new content, STILL auto, not yet painted
if (to === from) return // nothing to animate; height stays auto

height.value = `${from}px` // pin the old value…
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    height.value = `${to}px` // …let it paint, then travel: px → px interpolates
  })
)
// release to '' (auto) on transitionend, plus a timeout fallback so an interrupted
// move can never leave the height pinned
```

Order is load-bearing. The obvious shortcut (pin the old height first, _then_ read
`scrollHeight`) silently breaks every **shrink**: with a height pinned, `scrollHeight` returns
the greater of content and box, so a step that got shorter reports the old height and never moves.
Measure while still `auto` and growing and shrinking behave the same.

- **`overflow-hidden` only while moving** (`data-[resizing]:overflow-hidden`). Permanently on, it
  shaves the focus ring (`ring-2` + `ring-offset-2` = 4px) off any control flush with the content
  edge. Permanently off, an out-of-flow leaving block hangs below the box as it shrinks.
- **Always release on `transitionend` AND a fallback timer** (longest duration + a frame or two).
  An interrupted or unmounted move never fires `transitionend`, and a box stuck at a pinned height
  is worse than one that snapped.
- **Re-entrancy:** land the run in flight before measuring again, or `from` is a value the previous
  transition is still easing through.

## Width — grow a value into a `0fr → 1fr` grid track

A grid track cannot be transitioned from `auto`, but it **can** from `0fr` to `1fr`. That is the
whole recipe: put the appearing content in a single-column grid, animate the track, and let the
element's own `auto` width follow.

```vue filter-chip.vue
<span
  class="grid grid-cols-[0fr] transition-all duration-moderate-01 ease-productive-entrance data-[shown]:grid-cols-[1fr] motion-reduce:transition-none"
  :data-shown="applied || null"
>
  <!-- The clip is BARE. Padding on it survives the collapse (it is not content, so
       `min-width: 0` cannot shrink it) and leaves dead space in the empty state —
       so the gap and padding live on the row INSIDE, which is clipped with the text. -->
  <span class="min-w-0 overflow-hidden">
    <span class="flex min-w-0 items-center gap-(--spacing-2xs) whitespace-nowrap ps-(--spacing-2xs)">…</span>
  </span>
</span>
```

It only reads as growth if the element **keeps its DOM position**. A list that reorders when the
value is applied re-inserts the node, which discards the pending transition; see
[The glitch catalog](glitch-catalog.md).
