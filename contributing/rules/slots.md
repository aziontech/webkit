---
paths:
  - 'packages/ui/src/components/**/*.vue'
---

# Rule: slots — typed `defineSlots`, kebab names, fallback inside the slot

Slots are the **anatomy** surface of a component (where the consumer puts content), the counterpart to props (data + scalar config). This rule fixes how slots are _declared and typed_; **which** parts of a component are slots vs. sub-components vs. props is decided by [`compound-api.md`](./compound-api.md).

## The rule

> Slots are declared with **`defineSlots<{ ... }>()`**, typed. Named slots are **kebab-case**. A **scoped slot** declares its payload type. Fallback content lives **inside** the `<slot>` in the template, never as a prop that substitutes for a slot.

```vue
<script setup lang="ts">
  defineSlots<{
    /** Default content. */
    default(): unknown
    /** Rendered per row; receives the row record. */
    row(props: { item: TableRow; index: number }): unknown
    /** Leading adornment. */
    leading(): unknown
  }>()
</script>

<template>
  <div>
    <span><slot name="leading" /></span>
    <slot name="row" :item="row" :index="i">
      <!-- fallback: shown when the consumer passes no row slot -->
      {{ row.label }}
    </slot>
  </div>
</template>
```

- **`defineSlots` is typed**, so the consumer's editor knows a slot exists and what a scoped slot yields. An untyped slot is invisible to tooling and to the spec check.
- **Named slots are kebab-case** (`leading`, `header-actions`), matching how the consumer writes `<template #header-actions>`.
- **Scoped-slot payload is an object** with named keys (`{ item, index }`), never positional. It follows the same "smallest thing that identifies the subject" logic as [`event-payloads.md`](./event-payloads.md).
- **Fallback content goes inside the `<slot>`**. Do not add a `label`/`text` prop _as a substitute_ for a default slot; the slot with fallback content covers both cases. (A prop whose only role is slot-fallback display text uses `label`, see [`prop-vocabulary.md`](./prop-vocabulary.md), but the slot is still the primary path.)
- **Only slots the spec lists.** No extra slots (see [`no-invention.md`](./no-invention.md)); the count is top-level `defineSlots` entries (scoped-slot props do not count as slots).

## Never walk the slot

A component never inspects its slot's vnodes to learn about its children (their labels, props, types or count) and never reads its own vnode to learn which listeners are bound. Take the list as an `options` / `items` data prop, let parts register through the shared `useItemRegistry`, or declare a prop. Only the shared modules touch vnodes: `src/composables/`, `src/utils/` (the emptiness check `hasRenderedContent`) and the overlay trigger host (`CODE_QUALITY.md` 3.6).

## Keep a frequently changing style out of a render that holds a slot

A style that changes on every hover, scroll or drag (a width, a transform, a scroll position, a
highlight's offset) is written outside the render of a component whose template holds a `<slot>`:
set a CSS variable or the style on the element from a `watchEffect` or a listener, through a
template ref. Bound in the template (`:style="highlightStyle"`), each change re-renders the
component, runs its slot again and re-renders every child the slot holds. `NavigationMenu.List`
bound its sliding highlight that way, and hovering one of 200 links re-rendered 601 components;
writing the style from a `watchEffect` brought it to 0 (decision F12-PF-1,
[`render-patterns-f12.md`](../../packages/ui/docs/reviews/render-patterns-f12.md)).

## Hard prohibitions

- Do not leave slots undeclared or untyped: use `defineSlots<{…}>()`.
- Do not name a slot in camelCase (`headerActions`): kebab (`header-actions`).
- Do not pass scoped-slot payload positionally: use a named-key object.
- Do not add a prop to stand in for a slot's content (config-array / text-prop anti-pattern; see [`compound-api.md`](./compound-api.md)).
- Do not add a slot the spec's Slots table does not list.
- Do not bind a style that changes on every hover, scroll or drag (a width, a transform, a scroll position) in the template of a component that renders a slot; write it on the element outside the render (a CSS variable or a style set through a template ref).
- Do not forward a slot behind `v-if="$slots.x"` on a component rendered in a list or recursively: the conditional slot makes every row's slots dynamic, so every row re-renders on any parent update. Pass the slot always, and tell the child with a boolean prop (or render through a functional outlet) when it must know the slot is there.

## Enforcement

- **`check-slot-reading.mjs`** (`check:slot-reading`, the `slot-reading` gate and a `toolkit` CI step) fails a new component file that imports `isVNode`, `Fragment`, `Comment`, `Text` or `cloneVNode`, uses a slot walker, or reads `vnode.props`, outside the shared modules. Today's findings are in `scripts/code-quality-baseline.json`, which only shrinks.

- **[`validate-spec-compliance.mjs`](../hooks/validate-spec-compliance.mjs)** counts top-level `defineSlots` entries and blocks slots not in the spec's Slots table (scoped-slot props are correctly skipped).
- The component-scaffolder emits `defineSlots` from the spec's Slots table with the declared scoped payloads.
- **`azion-ui/require-stable-slot-forwarding`** (ESLint, `error` in `recommended`, `strict` and `performance`, and in the repo's own lint over every `.vue`) blocks a slot template forwarded behind a check on the slots (`v-if="$slots.x"`) on a component rendered in a `v-for` or recursively, when that check is the only thing that makes the child's slots dynamic.
- **A frequently changing style outside the render** is held in review (the `ui-craft` review and the required approval): no static check can tell how often a bound style changes. The `renderUpdates` scenarios in [`perf-budgets.json`](../../packages/ui/perf-budgets.json), run by [`render-updates.test.ts`](../../packages/ui/src/test/render-updates.test.ts), count the components one hover, select or open state re-renders in every list, recursive and chart component the review measured, so a regression there fails the browser suite.

## Why this rule exists

Slots were the one part of the component surface with no typing discipline: several components rendered `<slot />` with no `defineSlots`, so the consumer's editor and the spec check were both blind to them, and scoped slots passed payloads positionally that the consumer had to reverse-engineer. Typing every slot (and putting fallback where it belongs, inside the slot) makes the anatomy legible to tooling the same way props already are.
