---
paths:
  - 'packages/ui/src/components/**/*.vue'
  - 'packages/ui/blocks/**/*.vue'
  - 'packages/ui/examples/**/*.vue'
  - 'apps/docs/src/**/*.vue'
  - 'apps/demos/src/**/*.vue'
  - 'packages/theme/src/**'
  - 'packages/ui/src/eslint-plugin/lib/token-checks.js'
---

# Rule: styling utilities — classes that compile and still do nothing

Part of [`styling.md`](./styling.md), which holds the class pattern and every hard prohibition in one
line. This rule covers the utilities that pass the type check and the lint and then fail on screen:
transitions, container queries, flex basis, `:has()`, sibling variants, mirrored icons and truncated
code. Read it before you animate a part, query a container, mirror an icon or cut a text short.

## Transitions: the named utilities, never a property list

A transition names its properties with one of Tailwind's named utilities, never with an arbitrary list (`transition-[…]`, decision F16-6). Pick the narrowest one that covers every property the element animates:

| Utility | Properties it transitions (Tailwind 4.3) | Use it for |
| --- | --- | --- |
| `transition-transform` | `transform`, `translate`, `scale`, `rotate` | a chevron that turns, a panel that slides, a mark that scales |
| `transition-opacity` | `opacity` | a fade |
| `transition-colors` | the colours (`color`, `background-color`, `border-color`, `outline-color`, `fill`, `stroke`, the gradient stops) | a hover or state colour |
| `transition-shadow` | `box-shadow` | a lifting card |
| `transition` | all of the above plus `filter`, `backdrop-filter` | an element that moves and fades, a `<TransitionGroup>` `move-class` |
| `transition-all` | every property | a box that only changes its size: a `0fr` → `1fr` grid track, a measured height, a `stroke-dashoffset` |

The real trap is the hand-written list. Tailwind v4 does **not** compile the transform utilities to the `transform` property: `translate-x-*` / `translate-y-*` compile to the standalone **`translate`** property, `scale-*` to **`scale`** and `rotate-*` to **`rotate`**:

```css
/* what Tailwind v4 actually emits */
.translate-x-\[12\%\] {
  --tw-translate-x: 12%;
  translate: var(--tw-translate-x) var(--tw-translate-y);
}
.scale-90 {
  --tw-scale-x: 90%;
  --tw-scale-y: 90%;
  scale: var(--tw-scale-x) var(--tw-scale-y);
}
```

So a list that names only `transform` never animates them. It fails **silently** in the worst way: the class compiles, `vue-tsc` and ESLint pass, the utility is emitted, the element ends up in the right place, and no motion is ever interpolated. The named utilities do not have this gap: `transition-transform` and `transition` already list `translate`, `scale` and `rotate`.

```html
<!-- ❌ a hand-written list: compiles, lints, animates NOTHING -->
<div class="translate-x-[12%] transition-[transform,opacity] duration-moderate-01"></div>

<!-- ✅ the named utility covers every property the element sets -->
<div class="translate-x-[12%] transition duration-moderate-01"></div>
<i class="az az-chevron-right transition-transform duration-fast-02 data-[state=open]:rotate-90"></i>
```

**`transition` and `transition-transform` also ease an inline `translate` or `transform`.** An element a script moves with an inline `translate` (a dragged diagram node, a sliding highlight that should jump) takes `transition-colors` or `transition-opacity` instead, or the move lags behind the pointer; the `FlowDiagram` card takes `transition-colors` for that reason.

**A `<TransitionGroup>` that moves takes `transition`.** Its _move_ animation sets an inline `transform` of its own, while the enter and leave classes use `translate` and `scale`; `transition` covers both, and the opacity of a group that also fades.

Two related traps in the same family, both silent:

- **An inline `style="transition: …"` beats every class.** A component that sets one (e.g. for its own dismiss animation) discards any `transition-*` a consumer puts on that same element. Do not set `transition` inline on a component root; express it as a utility so the consumer can override it.
- **Re-inserting a node discards its pending transition.** Reordering a keyed list moves the DOM node, which cancels any transition that was about to start on it or inside it. A list whose items animate their own size or content cannot also reorder on the same interaction; pick one. (Measured: 8 interpolated frames when the item keeps its position, 0 when it moves.)

**Verify motion by measuring, not by looking.** Sample the animated property across `requestAnimationFrame` and assert there are interpolated frames between the start and end values; a snap and a 150ms ease are indistinguishable by eye in review.

The guardrail token-checks (`typography-raw-length`, `leading-raw`, `tracking-raw`, `font-family-raw`, `animate-arbitrary`, `motion-hardcoded`) match **both** spellings and `arbitrary-transition` blocks every `transition-[…]`, so accepting the IntelliSense suggestion cannot walk a raw value through the typography / motion / animation gates.

### A malformed shorthand is dead, and looks alive

The shorthand has no tolerance: the parens hold **exactly** `--token` or `type:--token`, nothing else. Get it slightly wrong and the style never reaches the element, while the class keeps reading as correct, in a 1000-character root `class` string, forever.

| Written | What actually happens |
| --- | --- |
| `bg-(--bg-surface )` | The space **terminates the candidate**. Tailwind sees the unterminated `bg-(--bg-surface` and emits **nothing**. |
| `bg-( --bg-surface)` | Same — whitespace anywhere inside the parens. |
| `min-h-[--(size-4)]` | Bracket/paren inverted. This one _does_ emit a rule — `min-height: --(size-4)`, an invalid value the **browser discards at parse time**. |

Both shipped: chip's `filled` variant was fully transparent in both themes from the day it shipped (the first form), and `popover-header`'s min-height was inert from the v4 sweep until 2026-08-12 (the third). Neither is a lint, type, or build error on its own, and **a visual baseline generated from the broken render encodes the bug as correct**, so nothing downstream fails either.

Two consequences worth internalizing:

- **A dead class is invisible to the unit suite.** Vitest browser mode runs without Tailwind, so a computed-style assertion returns the same value whether the class works or does not exist (see [`testing.md`](./testing.md) § "What a real browser does NOT give this suite"). Verify a fill by sampling the rendered pixel, or probe the class through the v4 compile API, not through `getComputedStyle` in a test.
- **When a style "does nothing", suspect the class before the cascade.** Probe it (`compile(...).build(['the-class'])`) with a deliberately bogus class in the list as a control; if the bogus one also "emits", the probe is measuring nothing.

The **`dead-token-shorthand`** token-check blocks both spellings at write time and in the CI ratchet. It scans raw file text, so a comment that _quotes_ a malformed class trips it too; describe such a class in prose instead of spelling it out.

## A container query never matches its own container

`@container/name` makes an element a query container; `@xl/name:` asks about the nearest ancestor container called `name`. The element that declares the container is not its own ancestor, so a variant on it never matches, and it fails silently: the base value applies at every width.

```html
<!-- ❌ the variable is 9rem at every width -->
<div class="@container/trace [--trace-name:9rem] @xl/trace:[--trace-name:13rem]"></div>

<!-- ✅ the container on the parent, the query on the children that use it -->
<div class="@container/trace">
  <div class="[--trace-name:9rem] @xl/trace:[--trace-name:13rem]"></div>
</div>
```

Shipped in `Trace` (its name column stayed at 9rem in every panel) until 2026-11-13. The **`container-query-on-container`** token check blocks it at write time and in the CI ratchet.

## The scrolling body of an anchored panel is `flex-auto`, never `flex-1`

`flex-1` gives the body a basis of `0%`. In a panel placed by CSS anchor positioning (every menu, picker and popover on `useAnchoredPopover`), Safari on iPhone and iPad resolves that `0%` against a height it already treats as set, so the body collapses to nothing: the panel opens with its padding and no items. Chromium, Firefox and Playwright's WebKit all draw it right, so only a real device or its simulator shows the defect.

```html
<!-- ❌ no items on an iPhone -->
<div class="flex min-h-0 flex-1 flex-col overflow-y-auto">…</div>

<!-- ✅ the content sets the height, and the panel's max-height still makes it scroll -->
<div class="flex min-h-0 flex-auto flex-col overflow-y-auto">…</div>
```

Shipped in `DropdownMenu`, its submenus and `DateRangePicker` until 2026-12-21. [`anchored-panel-body.test.mjs`](../../packages/ui/test/standards/anchored-panel-body.test.mjs) (the toolkit tests) fails the pattern in the components that open an anchored panel, and the device suite ([`devices.mjs`](../../apps/visual/scripts/devices.mjs)) opens the panels of every page on the iPhone, iPad and Android and fails one whose content has no height.

## Never read `:has()` from a frame that wraps rows

A `group-has-[…]/<frame>:` variant asks Chromium to re-check the `:has()` whenever anything inside the frame changes. On a frame that wraps a list or a table, every row a virtualizer mounts triggers that check, and a `:has()` in an ancestor position invalidates the whole frame subtree, so every visible cell restyles on every scroll frame.

```html
<!-- ❌ every mounted row restyles the whole table -->
<span class="hidden group-data-[overflow-end]/scroll:block group-has-[[data-frozen=end]]/scroll:invisible"></span>

<!-- ✅ the cue sits below the frozen cells (z-10), which paint over it -->
<span class="z-5 hidden group-data-[overflow-end]/scroll:block"></span>
```

Shipped in the table scroll cue until 2026-11-20 (the 10k-row virtual DataTable went from 228 ms to 3,580 ms of style recalc on a phone). Get the same result from the stacking order, or measure the state in script and set a `data-*` attribute on the frame. The **`has-on-scroll-frame`** token check blocks a `:has()` variant read from the `scroll` group at write time and in the CI ratchet, and the styled suite `table-scroll-performance.test.ts` fails when scrolling the virtual DataTable restyles the whole table.

## Never give a sibling variant a universal subject

`[&+*]:` and `[&~*]:` compile to a rule whose subject is `*` after a sibling combinator (`.x + *`). The theme scans every component, so that rule sits in every app's stylesheet, and Chromium checks every element inserted anywhere on the page against it.

```html
<!-- ❌ the heading pulls up whatever follows it -->
<h3 class="mt-(--spacing-xs) [&+*]:-mt-(--spacing-xs)"></h3>

<!-- ✅ the heading moves its own edge -->
<h3 class="mt-(--spacing-xs) not-last:-mb-(--spacing-xs)"></h3>
```

Shipped in `StreamingResponse` until 2026-11-24 (the virtual DataTable's scroll style recalc rose from 0.06 to 0.41 of its budget). Put the spacing on the element itself with `not-last:` / `not-first:`, use a not-first-child child variant (`[&>*:not(:first-child)]:`), or name the sibling (`[&+p]:`). The **`universal-sibling-selector`** token check blocks it at write time and in the CI ratchet, over components, blocks, examples and the docs and demos apps. One such rule anywhere in a stylesheet is enough: a test fixture string that reached the styled suites' stylesheet made each scroll frame of the virtual DataTable restyle three quarters of the table (audit 6, A6-269).

## A directional icon already mirrors — never rotate it under `rtl`

`@aziontech/ui/styles` mirrors every directional glyph (`az-arrow-right`, `az-chevron-left`, `ai-caret-*`, `az-log-in`, `az-reply`, …: the `DIRECTIONAL_ICONS` set in `src/utils/directional-icons.ts`) under `dir="rtl"` with `scale: -1 1`. Adding `rtl:rotate-180` (or `rtl:-rotate-180`) on the same glyph composes a rotation with that scale, which flips it vertically instead of horizontally: the arrow points the wrong way, and nothing errors.

```html
<!-- ❌ mirrored twice — points the wrong way in rtl -->
<i class="az az-arrow-right rtl:rotate-180"></i>

<!-- ✅ the stylesheet already mirrors it -->
<i class="az az-arrow-right"></i>
```

`rtl:-scale-x-100` is harmless (it sets the same scale), and a non-directional glyph (`az-chevron-down`) may rotate freely. Shipped in `apps/docs` until 2026-11-17. The **`rtl-double-flip`** token check blocks it at write time and in the CI ratchet, over components and also `apps/docs/src`, `apps/demos/src`, `packages/ui/blocks` and `packages/ui/examples` (one of the two token checks that run outside components).

## A truncating code value keeps its descenders

The code label roles (`text-label-code-sm`, `-md`, `-lg`) have line-height 1, so their line box is exactly the font size. `truncate` and `line-clamp-*` clip at that box, and the clip cuts the descenders off a single line: `g`, `p`, `y` and the underscore lose their tails. A code value that truncates uses the code body role, which has a real line height.

```html
<!-- ❌ the clip cuts the descenders -->
<span class="min-w-0 truncate text-label-code-sm">request_query</span>

<!-- ✅ the line box holds the whole glyph -->
<span class="min-w-0 truncate text-body-code-sm">request_query</span>
```

Shipped in the events explorer, query editor and CodeBlock tables until 2026-12-11 (A8-V-blocks-7-1). The **`truncate-tight-code`** token check blocks it at write time and in the CI ratchet, over components, blocks, examples and the docs and demos apps.

## Enforcement

Each token check below runs on the shared token-checks engine, in the write-time hook
(`validate-tokens.mjs`) and in the `check-authoring` CI ratchet, and is pinned both ways in
[`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
A check marked **wide** runs over components, blocks, examples and the docs and demos apps; the others
run over components.

- **`container-query-on-container`** blocks a class string that declares `@container/<name>` and also uses an `@…/<name>:` variant.
- **`has-on-scroll-frame`** blocks a `group-has-[…]/scroll:` or `peer-has-…/scroll:` variant. The styled suite [`table-scroll-performance.test.ts`](../../packages/ui/src/test/table-scroll-performance.test.ts) holds the virtual DataTable's scroll style recalc to a machine-independent ratio (`perf-budgets.json#styleRecalc`).
- **`nth-child-of-selector`** blocks an `:nth-child(… of S)` or `:nth-last-child(… of S)` variant: each row a virtual table mounts would restyle all its siblings. Use `:last-child` / `:first-child`, move the odd row out of the list, or mark it with a data attribute.
- **`universal-sibling-selector`** (wide) blocks an arbitrary variant whose subject is `*` after `+` or `~` (`[&+*]:`, `[&~*]:`, `[&>*+*]:`).
- **`rtl-double-flip`** (same engine, write-time hook and CI ratchet; marked `wide`, so `tokenChecksFor` also runs it over blocks and examples, and `repoTokenChecksFor` in `contributing/hooks/lib/token-checks.mjs` adds `apps/docs/src` and `apps/demos/src`, since the package itself never names `apps/`) blocks a class string that holds a directional `az-*` glyph together with `rtl:rotate-180` / `rtl:-rotate-180` under any variant chain; pinned both ways, and against `DIRECTIONAL_ICONS`, in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`truncate-tight-code`** (wide) blocks a class string that holds `truncate`, `line-clamp-*` or `text-ellipsis` together with a `text-label-code-*` role.
- **`color-logo-interpolated`** (wide) blocks a colour logo class built at runtime (`` `az-color az-${name}` ``, `'az-color az-' + name`): the stylesheet compiles only the colour logos whose whole class appears in scanned source, so a built class paints nothing. A logo that only arrives in data (page JSON, an API) is listed with `@source inline("az-react")` in the app's `azion-ui.css` (`rules/azion-ui-performance.md`).
- **`long-form-focus-ring`** (wide) blocks a hand-written focus ring (`focus-visible:ring-2`, `focus-visible:ring-(--ring-color)`, under any variant prefix): a control draws the theme utility `focus-ring`, `focus-ring-offset` or `focus-ring-inset`, which also turns the browser outline off, so it shows one indicator. A deliberate 1px ring (`focus-visible:ring-1`, the table viewport and the tree cell) is a different indicator and stays silent.
- **`arbitrary-transition`** (wide) blocks every `transition-[…]` property list, under any variant: a named utility covers every set a component animates, and a hand-written list is how `transition-[transform]` beside a `translate-x-*` shipped animating nothing. It replaces the narrower `layout-property-transition`.
- **`dead-token-shorthand`** (same shared token-checks engine, so write-time hook **and** the `check-authoring` CI ratchet) blocks a malformed shorthand: whitespace inside the parens, or the inverted `[--(token)]`. It is the only gate that sees this class of defect: the utility never exists, so nothing else in the pipeline has anything to complain about, and the unit suite runs unstyled. Pinned both directions (fires / stays silent on ordinary subtraction and on a nested `var()` fallback) in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **Logical side, logical shift**: [`logical-transform.test.mjs`](../../packages/ui/test/standards/logical-transform.test.mjs) (the toolkit tests) reads every class expression in components, blocks, examples and the docs and demos apps (adjacent `'…' + '…'` literals joined into one) and fails one that places an element on a logical side (`start-*`, `end-*`) and shifts it with a non-zero `translate-x-*` with no `rtl:` / `ltr:` counterpart (the element moves to the other edge in right-to-left and the shift does not follow), and any `origin-*-left` / `origin-*-right` with no `rtl:` / `ltr:` counterpart (a scaled frame grows from the wrong corner; a part inside a `dir="ltr"` subtree writes `ltr:origin-top-left`). Pinned both ways in the same file.
- **A value keeps its own reading order**: [`value-isolation.test.mjs`](../../packages/ui/test/standards/value-isolation.test.mjs) (the toolkit tests) fails a value set in `tabular-nums` in components, blocks, examples and the docs app that no `<bdi>` or `dir` isolates: in right-to-left, "50–70%" otherwise shows as "70%–50" and "110 GB" as "GB 110" (decision A10-BDI-1). Wrap the number, its sign and its unit together, inside the element that aligns them. Pinned both ways in the same file; the `unisolated-value` rule of the audit probe finds the same defect on the rendered pages.
- **An empty field follows the page direction**: [`field-direction.test.mjs`](../../packages/ui/test/standards/field-direction.test.mjs) (the toolkit tests) fails a static `dir="auto"` on an `input` or `textarea` in components, blocks, examples and the docs and demos apps: an empty field resolves `auto` to left-to-right, so its placeholder sits on the physical left in right-to-left. Bind it to the value (`:dir="model ? 'auto' : undefined"`). Pinned both ways in the same file.
- **Directional glyph coverage**: [`directional-icon-coverage.test.mjs`](../../packages/ui/test/standards/directional-icon-coverage.test.mjs) (the toolkit tests) fails when a glyph in the icon font whose name points sideways (`-left`, `-right`, `forward`, `send`, `reply`, `undo`, `log-in`, `log-out`…) is neither in `DIRECTIONAL_ICONS` (and so mirrored by the stylesheet) nor in its `KEPT` list with a reason, and when a listed glyph has no SVG or is missing from the stylesheet rule; `token-checks.test.mjs` keeps `rtl-double-flip`'s match equal to the list.
