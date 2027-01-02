# The glitch catalog: motion that fails silently

Part of [azion-ui-motion-polish](../SKILL.md), which holds the rules every motion follows (utilities, timing
tokens, properties, reduced motion). The recipes the fixes name are in
[Size transitions](size-transitions.md) and [Page entrances and transitions](page-entrances.md).

Every entry here compiles, lints, and passes type-check. They fail **silently**, and that is what makes
them expensive. When motion "doesn't work" and nothing is red, start here.

| Symptom | Cause | Fix |
| --- | --- | --- |
| Element lands in the right place, no motion at all | A hand-written `transition-[transform]` beside `translate-x-*` / `scale-*`: v4 compiles those to `translate` / `scale` | `transition-transform` (it covers `transform`, `translate`, `scale` and `rotate`), or `transition` with opacity |
| Entrance snaps to its final state | A single `requestAnimationFrame` — the from-state was never painted | Two nested `requestAnimationFrame`s |
| Routed step is blank when navigated to, correct on reload | `<component :is>` as the direct child of `<Transition mode="out-in">` — the leave completes and the entering branch is dropped | Wrap it in a stable keyed **element**; keying the component does nothing |
| `<Transition>` around a component does nothing | The component's root is a fragment | Give it one root element |
| Growing animates, shrinking snaps | Height pinned _before_ `scrollHeight` was read | Measure both heights while still `auto` |
| Box stays stuck at a pinned height | `transitionend` never arrived (interrupted, unmounted) | Release on a timeout fallback too |
| Height transition jitters / never settles | `ResizeObserver` is watching the element being sized | Observe an inner element that is never given a height |
| Box dips mid-swap | `out-in` inside a height-animated container | Cross-fade with the leaving block `absolute` |
| Focus ring is clipped on flush-edge controls | Permanent `overflow-hidden` on the animated box | Clip only while moving, via `data-[resizing]:` |
| Consumer's `transition-*` class is ignored | An inline `style="transition: …"` on the same element beats every class | Express it as a utility, or accept the component owns that transition |
| Enter-from opacity has no effect | A base `opacity-*` on the same element is emitted after `opacity-0` | Recede with token colours (border/fill), and leave `opacity` to the transition |
| Reordering a list kills the item's own animation | Re-inserting a node discards any transition pending on it or inside it | A list either reorders or its items animate in place — not both on one interaction |
| A badge/dot is cut off, or the control jumps when it appears | The host clips to its own shape (`overflow-hidden`), and an in-flow marker widens the box | Overlay it on a `relative` wrapper _outside_ the control, `pointer-events-none` |
| Content rises while the page is still sliding in | A mount-time entrance inside a page whose route transition is already running — same tokens, so they lockstep into one diagonal move | Let the route transition own the arrival; animate content only on a swap or after a load |
| Chrome blinks and the page re-slides, but nothing navigated | Two variants of one screen each render their own shell, so swapping variants unmounts the sidebar/header and replays the route transition | Hoist the shell to the parent that swaps the variants |
| Element fades out but never leaves | A DS component's own remove animation completed and _then_ emitted — correct for a thing going away, wrong for a thing that stays | Own the control locally when the element must survive |
