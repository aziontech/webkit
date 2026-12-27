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

# Rule: styling — classes on the root, never as JS presets

Styles live on the **template root element's `class` attribute**, not in JavaScript variables, not in `<style>` blocks, not in component-local CSS files. Variants are driven by `data-*` attributes on the same root, consumed by Tailwind's `data-[attr=value]:` variants.

## The rule

> **Do not create CSS class presets** (`variantClasses` / `sizeClasses` / `sharedClasses` objects in the script). **Do not create classes inside the component** (no `<style>` block, no local CSS, no custom utility). Everything goes inline on the root's `class`, using `data-*` to switch variants.

## What this means in practice

### ❌ Forbidden — JS class presets

```vue
<!-- DO NOT DO THIS -->
<script setup lang="ts">
  const sharedClasses = ['flex', 'items-center', 'transition-colors' /* ... */]
  const variantClasses: Record<Kind, string> = {
    primary: 'bg-(--primary) text-(--primary-foreground)',
    secondary: 'bg-(--secondary) text-(--secondary-foreground)',
    outlined: 'border border-(--border-default)',
    text: 'bg-transparent'
  }
  const sizeClasses: Record<Size, string> = {
    small: 'h-(--height-control-sm) px-(--spacing-xs) text-button-md',
    medium: 'h-(--height-control-md) px-(--spacing-sm) text-button-md',
    large: 'h-(--height-control-lg) px-(--spacing-md) text-button-lg'
  }
  const rootClasses = computed(() => [
    sharedClasses,
    variantClasses[props.variant],
    sizeClasses[props.size],
    attrs.class
  ])
</script>

<template>
  <button :class="rootClasses" />
</template>
```

### ❌ Forbidden — CSS declared inside the component

```vue
<style scoped>
  .button {
    /* never */
  }
  .button--primary {
    /* never */
  }
</style>
```

```ts
// Also forbidden — no inline CSS-in-JS, no styled() helpers, no css\`\` tagged templates.
```

### ✅ Correct — utilities inline on the root, variants via `data-*`

```vue
<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  defineOptions({ name: 'Button', inheritAttrs: false })

  type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
  type ButtonSize = 'small' | 'medium' | 'large'

  interface Props {
    /** Visual variant. */
    variant?: ButtonVariant
    /** Size token. */
    size?: ButtonSize
    /** Disables interaction. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'primary',
    size: 'large',
    disabled: false
  })

  const attrs = useAttrs()
  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'button'
  })
</script>

<template>
  <button
    v-bind="$attrs"
    :data-testid="testId"
    :data-variant="variant"
    :data-size="size"
    :data-disabled="disabled || null"
    :disabled="disabled"
    class="
      relative inline-flex items-center justify-center whitespace-nowrap
      transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none
      rounded-(--shape-button)
      focus-ring-offset

      data-[variant=primary]:bg-(--primary) data-[variant=primary]:text-(--primary-foreground)
      data-[variant=secondary]:bg-(--secondary) data-[variant=secondary]:text-(--secondary-foreground)
      data-[variant=outline]:border data-[variant=outline]:border-(--border-default) data-[variant=outline]:bg-transparent
      data-[variant=text]:bg-transparent

      data-[size=small]:h-(--height-control-sm) data-[size=small]:px-(--spacing-xs) data-[size=small]:text-button-md
      data-[size=medium]:h-(--height-control-md) data-[size=medium]:px-(--spacing-sm) data-[size=medium]:text-button-md
      data-[size=large]:h-(--height-control-lg) data-[size=large]:px-(--spacing-md) data-[size=large]:text-button-lg

      data-[disabled]:bg-(--bg-disabled) data-[disabled]:text-(--text-disabled) data-[disabled]:cursor-not-allowed
    "
  >
    <slot />
  </button>
</template>
```

Key choices:

- **One `class` attribute on the root.** All utilities live there.
- **`data-*` attributes mirror props**: `data-variant`, `data-size`, `data-disabled`, `data-state`, `data-orientation`.
- **Tailwind variants do the switching.** `data-[variant=primary]:bg-(--primary)` is one utility, not a JS branch.
- **`v-bind="$attrs"`** flows consumer-passed `class` (and other attrs) onto the root; Vue merges class strings automatically. No `cn()` needed for the basic case.
- **No `computed` returning class arrays.** Computed values are reserved for derived state (e.g. `isAnchor`, `testId`), not for styles.

### When consumer classes must take precedence

Some components let the consumer override internal token choices (e.g. `<Card class="bg-(--bg-canvas)" />`). Tailwind class merging via `cn` solves this:

```vue
<script setup lang="ts">
  import { cn } from '@aziontech/ui/utils/cn'
  const attrs = useAttrs()
</script>

<template>
  <div
    :data-testid="testId"
    :class="cn('rounded-(--shape-card) bg-(--bg-surface) p-(--spacing-md)', attrs.class as string)"
  />
</template>
```

`cn` (clsx + tailwind-merge) is the **only** acceptable helper for class composition. Even then, the string passed to `cn` is a flat literal, not a JS variable holding a class preset.

### Sub-components (Composition Pattern)

The same rule applies to each sub-component. Each renders its own root with its own inline `class`. No shared `*Classes` import between siblings.

## Token values: the canonical `prop-(--token)` syntax

A design-token value on a utility is written with Tailwind v4's **paren shorthand**: `bg-(--primary)`, not `bg-[var(--primary)]`. This is the **single canonical form** (ENG-47001, decision A): it is what upstream v4 canonicalizes to, so Tailwind IntelliSense no longer flags every styled line with `suggestCanonicalClasses`, and it is what every rule, spec, example, component-scaffolder output and consumer skill or rule (`skills/`, `rules/`) now teaches. The two spellings compile to byte-identical CSS; we standardize on one so the codebase reads one way.

```html
<!-- ✅ canonical — paren shorthand -->
<div
  class="bg-(--bg-surface) text-(--text-default) rounded-(--shape-card) border-(--border-default)"
>
  <!-- ❌ legacy bracket form — do not author -->
  <div class="bg-[var(--bg-surface)] text-[var(--text-default)] rounded-[var(--shape-card)]"></div>
</div>
```

Three shapes:

| Concern               | Canonical             | Notes                                                                                                                                            |
| --------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Whole-value var**   | `prop-(--token)`      | `bg-(--primary)`, `max-w-(--container-2xl)`, `focus-visible:ring-offset-(--bg-canvas)`. Variants compose (`data-[disabled]:bg-(--bg-disabled)`). |
| **Typed value**       | `prop-(type:--token)` | `text-(length:--text-body-md)`, `border-(color:--border-default)`, `font-(family-name:--font-sans)`.                                             |
| **Numeric arbitrary** | `z-1`                 | The bare-number utility, not `z-[1]`.                                                                                                            |

**Two cases stay bracketed, because the paren form emits _no CSS_ for them, silently:**

- **Custom-property declarations**: `[--table-row-bg:var(--bg-surface)]`, `data-[state=selected]:[--table-row-bg:var(--bg-selected)]`. There is no paren shorthand for _declaring_ a custom property; `(--x:--y)` compiles to nothing.
- **Expression values**: anything whose arbitrary value is more than a lone `var(--x)`, such as `w-[calc(var(--a)*2)]`, gradients (`bg-[linear-gradient(...var(--x)...)]`), box-shadows, and a **var with a fallback** (`bg-[var(--x,var(--y))]`, `text-[length:var(--w,1px)]`). These must remain in brackets; converting them drops the style with **no build or lint error**.

## Transitions: the named utilities, never a property list

A transition names its properties with one of Tailwind's named utilities, never with an arbitrary list (`transition-[…]`, decision F16-6). Pick the narrowest one that covers every property the element animates:

| Utility                | Properties it transitions (Tailwind 4.3)                                                                         | Use it for                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `transition-transform` | `transform`, `translate`, `scale`, `rotate`                                                                      | a chevron that turns, a panel that slides, a mark that scales                                          |
| `transition-opacity`   | `opacity`                                                                                                        | a fade                                                                                                 |
| `transition-colors`    | the colours (`color`, `background-color`, `border-color`, `outline-color`, `fill`, `stroke`, the gradient stops) | a hover or state colour                                                                                |
| `transition-shadow`    | `box-shadow`                                                                                                     | a lifting card                                                                                         |
| `transition`           | all of the above plus `filter`, `backdrop-filter`                                                                | an element that moves and fades, a `<TransitionGroup>` `move-class`                                    |
| `transition-all`       | every property                                                                                                   | a box that only changes its size: a `0fr` → `1fr` grid track, a measured height, a `stroke-dashoffset` |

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

| Written              | What actually happens                                                                                                                    |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `bg-(--bg-surface )` | The space **terminates the candidate**. Tailwind sees the unterminated `bg-(--bg-surface` and emits **nothing**.                         |
| `bg-( --bg-surface)` | Same — whitespace anywhere inside the parens.                                                                                            |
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

## One orange: the logo orange

Content uses one orange, the logo orange `#F3652B` (owner decisions 2026-11-18 and 2026-11-22), and it is not a text colour, except for the brand text below: as text it misses WCAG AA on light surfaces (about 3:1). It is `--primary`, in two shapes: a **fill** behind `--primary-foreground` text (the button, `Tag variant="primary"`), or a **mark** beside text in `--text-default`: a bar, an underline, a glyph or a glow fading to transparent (never a mark before an `Eyebrow`, EB-1). A mark is decoration, so it carries no contrast requirement; the text beside it does, and passes. The exception is brand text, set in `--primary` with no mark (owner decision EB-2, 2026-12-10): the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes and a hovered linked `FeatureItem`; the Eyebrow's `//` prefix stays `--text-default`, and no other text takes the orange.

```html
<!-- ❌ the orange as text: 3:1 on white, and a second orange -->
<span class="text-(--text-brand)">Jane Doe</span>
<span class="text-(--color-orange-300)">Compute</span>

<!-- ✅ a mark beside default text, or a fill behind its foreground -->
<span class="border-s-2 border-(--primary) ps-(--spacing-xs) text-(--text-default)">Jane Doe</span>
<span class="rounded-(--shape-control) bg-(--primary) px-(--spacing-xs) text-(--primary-foreground)">Build and run</span>
```

`--text-primary` and `--text-brand` were removed in 6.0 (`azion-ui migrate` rewrites `--text-primary` to `--text-default`). The other steps of the orange scale stay inside the theme, where the chart and severity scales use them as data colours. The brand text above is the one contrast exception for brand colour, in light, listed part by part in `packages/ui/src/test/a11y-accepted.json`. The **`off-brand-orange`** token check blocks `--text-primary`, `--text-brand` and any orange step but `500` at write time and in the CI ratchet, over components, examples, blocks and the docs and demos apps.

## Never double a line

Adjacent bordered surfaces share **exactly one hairline**. The outer frame belongs to the container; the parts inside it draw only the internal dividers between themselves. Two borders never sit flush side by side or 1px apart: no 2px seam where two parts meet, no frame drawn again just inside its container's frame.

```html
<!-- ❌ the header's bottom rule and the grid's own top rule stack into a 2px seam,
        and the grid's side rules sit inside the column's -->
<div class="border-x">
  <header class="border-b">…</header>
  <div class="border">…</div>
</div>

<!-- ✅ the column draws the sides, the header the seam, the grid only its inner dividers -->
<div class="border-x">
  <header class="border-b">…</header>
  <div class="grid gap-px bg-(--border-default)">…</div>
</div>
```

How the library keeps it, so a page composed from it inherits the single line:

- **The container owns the outer edge.** `Container` draws the column's sides, `ModuleHeader` the header's bottom rule; an unpadded `Module` body marks itself `data-frame-edges`, and a `RegistrationFrame` placed directly in it (and the `DocCardGroup` built on one) drops its top and side rules and its top corner marks. `Card` frames its regions, `InputGroup` frames its controls and strips a nested `Input`'s border, the `Pagination` strip frames its current page.
- **Parts draw dividers, not frames.** A list of items rules the seams between them (`not-last:border-b`), never under the last one; a header rules its bottom only when a body follows it.
- **A frame that closes a band hands the next seam over.** A frame's bottom rule (`Spacer`, a framed grid) is the next band's top edge, so the `Module` after it passes `divided` as `false`.
- **Drop the part's own frame when it sits in one.** `CodeEditor` and `LogViewer` take `:bordered="false"` inside a pane, card or accordion that already frames them.
- **When two parts must both keep a rule, lay one exactly on the other** (`CardGrid`'s `flush`, a cell's `ring-1` painted into its frame's pixel). Coinciding on the same pixel reads as one line; touching or 1px apart reads as two.
- **A frame and its dividers share one width: 1px.** `--border-width-default` and the bare `border` utility are the same 1px (decision A9-BRD-1). The token was 0.8px until 2026-12-22, which a dense screen paints one device pixel thinner than 1px, so cards and buttons on one phone screen had two widths.

A static lint cannot see rendered borders, so this rule is gated where the CSS is real: the styled visual suite measures every page it visits and fails on a doubled line (see Enforcement).

## One border for every box

Every box on a screen draws **one border**: `--border-default`, 1px (owner decision A9-BRD-1, 2026-12-22). A button, a text field, a select, a date picker, a search trigger, a card, a table and a code block share it in both themes. `--border-input` stays as the field's name for the same colour, so an app can still retheme its fields.

```html
<!-- ❌ a card in the divider colour, a field in the mark colour: three greys on one screen -->
<div class="border border-(--border-muted)">…</div>
<label class="border border-(--border-mark)">…</label>

<!-- ✅ one border; the divider inside the box may be quieter -->
<div class="border border-(--border-default)"><header class="border-b border-(--border-muted)">…</header></div>
```

- **`--border-muted` only rules dividers** inside a box, never a frame.
- **`--border-mark` only outlines a small mark with nothing written in it**: an empty checkbox, radio or switch, where the outline is all there is to see (WCAG 1.4.11), and a diagram's lines. It is brighter in dark. A field needs no brighter outline: its text, placeholder, icon and label identify it.
- **A colour with a meaning stays**: `--border-selected`, `--danger-border`, `--border-strong` on hover.
- **A switcher in a row of buttons is ghost**: `LanguageSelect variant="ghost"` for the language, `Select variant="ghost"` for anything else.
- **An `InputGroup` frames a text field.** A group with no field (a picker, a read-only value, a copy button, a pair of icon buttons) is laid out in a plain row of outline buttons instead (`azion-ui/require-input-group-field`).

Until 2026-12-22 a field was `#535353` beside `#2B2B2B` buttons in dark, some cards were `#242424`, and frames mixed 0.8px and 1px.

## One height scale for every device

A height belongs to the **kind** of element, never to the place it sits in (owner decision A9-HGT-1, 2026-12-22). The steps live in the theme ([`height.js`](../../packages/theme/src/tokens/semantic/height.js)) and change on touch there, so no component, block or app writes a height or a `pointer-coarse:` height by hand:

| What it is                                                                        | Step                 | Mouse           | Touch                           | How to write it                                             |
| --------------------------------------------------------------------------------- | -------------------- | --------------- | ------------------------------- | ----------------------------------------------------------- |
| **Control**: button, icon button, field, select, picker, toggle group, pagination | small, medium, large | 28, 32 or 40 px | 28, 32 or 40 px, hit area 44 px | the `size` prop; `h-(--height-control-md)` in a new control |
| **Row**: menu, list, tree and navigation row, tab, accordion header               | sm, md, lg           | 24, 32 or 40 px | grows to 44 px                  | `min-h-(--height-row-md)`                                   |
| **Row with a second line of text**                                                | xl                   | always 56 px    | the same                        | `min-h-(--height-row-xl)`                                   |
| **Table row**                                                                     | compact, default     | 36 or 48 px     | 44 or 48 px                     | the `density` prop; `min-h-(--height-cell-md)`              |
| **Bar over code or a window**: tabs, file name, code toolbar                      | `bar-sm`             | 40 px high      | grows to 48 px                  | `class="bar-sm …"`                                          |
| **Bar inside a card or a panel**: toolbar, filters, results header                | `bar-md`             | always 48 px    | the same                        | `class="bar-md …"`                                          |
| **Header** of a page, card, dialog, drawer or sidebar, and a card footer          | `bar-lg`             | always 56 px    | the same                        | `class="bar-lg …"`                                          |
| **Footer** of a dialog, drawer or panel, with large buttons                       | `bar-xl`             | always 72 px    | the same                        | `class="bar-xl …"`                                          |

```html
<!-- ❌ a height by hand: 8 + 32 + 8 + the border renders 49px, and touch needs a second class -->
<div class="flex min-h-12 items-center border-b border-(--border-default) py-(--spacing-xs)">…</div>
<li class="flex h-8 items-center pointer-coarse:min-h-11">…</li>

<!-- ✅ the kind of element: 48px with its border, and the row grows to 44px on touch by itself -->
<div class="bar-md flex items-center border-b border-(--border-default)">…</div>
<li class="flex min-h-(--height-row-md) items-center">…</li>
```

- **A `bar-*` utility sets the minimum height and the block padding together**, one border included. `--bar-content` names the tallest control it holds when that is not the default (`--height-control-sm` in `bar-sm`, `-md` in `bar-md`, `-lg` in `bar-lg` and `bar-xl`). A second line of text makes the bar grow.
- **A control draws one height on every device** and answers across 44px on touch through its touch-target layer (`--height-touch`); only rows grow, because the space above and below them belongs to other rows.
- **The bordered box carries the height**, never the part inside it, or the border adds 2px (the `DateRangePicker` was 34px and the `Pagination` strip 30px that way).
- **A new kind of element gets a token first**, not a number.
- **A picture is not on the scale**: a chart, a logo, a map, a mockup drawn to scale, a calendar day.

## Two filled rows never touch

In a list of rows (a select or combobox option, a menu item, a command item, a sidebar or tree row), the hover, highlighted, active and selected fills of two neighbouring rows are separated by a **2px gap**. The row keeps its full height, so the hit area and the touch target do not shrink; only the painted fill is inset, 1px from the top and 1px from the bottom edge. This is the market pattern (Radix and shadcn menus, Linear, Vercel Geist, Raycast): each highlighted row is its own rounded surface, and a selected row next to a highlighted one reads as two surfaces, never as one merged block.

```html
<!-- ❌ the selected row and the highlighted row below it fuse into one block -->
<div role="option" class="min-h-(--height-row-md) rounded-(--shape-control) hover:bg-(--bg-hover) data-[selected]:bg-(--bg-selected)">…</div>

<!-- ✅ the fill stops 1px inside each edge; the row is still 32px tall -->
<div
  role="option"
  class="min-h-(--height-row-md) rounded-(--shape-control) border-y border-transparent bg-clip-padding forced-colors:border-y-0 hover:bg-(--bg-hover) data-[selected]:bg-(--bg-selected)"
>…</div>
```

- **The pattern is the four utilities `border-y border-transparent bg-clip-padding forced-colors:border-y-0`** on the row, next to its `rounded-*`. A fill painted on a `before:` / `after:` layer with `inset-0` is inset too, because an absolute layer fills the padding box. An inset focus ring (`ring-inset`) sits inside the same box.
- **`forced-colors:border-y-0` is required**: under Windows high contrast the system paints a transparent border as a solid line, which would rule every row. There are no fills in that mode, so the gap is not needed there.
- **A navigation or menu list uses the menu row**, the row of `SidebarMenuItem`: `min-h-(--height-row-md)` (32px, 44px on touch), the inset above, `pe-(--spacing-xs) py-(--spacing-2xs) ps-(--spacing-sm)` (`ps-(--spacing-2xs)` before a 32px icon box holding a 16px glyph), a `text-label-md` label that truncates on one line, `hover:bg-(--bg-hover)` and `bg-(--bg-selected)` on the open item, and the 2px focus ring with a 2px offset. Every row of the list has that height: a chat, a folder that expands, a New chat or New item action and a collapsible section header alike, and a group label is `min-h-8` `text-label-sm` `text-(--text-muted)`. A side panel, a history list, a file tree and a command or menu list follow it (`SidebarMenu`, `ConversationHistory`, `DropdownMenu`, `Command`, `Select`); a cut-off label shows its full text on hover only when it is cut off, never a hover title on every row. A `flex-1` row inside a column stack collapses to its text height, so a full-width row is `w-full`, not `flex-1`.
- **The list does not add a gap between rows**: the gap comes from the inset, so a list is exactly as tall as before, and a virtualized list keeps its fixed row height.
- **A panel list whose focus ring sits outside the row keeps its list gap instead.** `TransferList`, `FilterMenu` and the `DateRangePicker` presets space their rows with `gap-(--spacing-2xs)`, which already separates the fills and leaves room for the offset ring; they do not add the inset as well. A navigation list is never this exception: it uses the menu row below.
- **Rows that are not a list keep their own shape**: a calendar cell, a tab, a segmented control, a mega-menu entry and a table row follow their own components' rules.

## Never stack regions flush

Two regions of a page never sit closer than the group step, `--layout-group-gap` (`--spacing-md`, 16px). A region is a banner (`Alert`), a card, a framed table or any bordered or filled surface, and a section heading; the step between two of them is `--layout-section-gap` between the sections of a parent and `--layout-group-gap` between the parts of one section (the two steps of [`azion-ui-layout`](../../skills/azion-ui-layout/SKILL.md)), so the group step is the floor.

```html
<!-- ❌ the parent section carries no gap: the banner lands flush on the band's heading -->
<section class="layout-section-start flex flex-col">
  <Alert … />
  <div><SettingsGroup label="Defaults">…</SettingsGroup></div>
</section>

<!-- ✅ the parent section spaces every band, the banner included -->
<section class="layout-section-start flex flex-col gap-(--layout-section-gap)">…</section>
```

`SettingsGroup` spaces itself from the bands before it with its own top margin, and only from a `SettingsGroup` sibling, so a page-level banner above the first band is spaced by the parent section's `gap`, never by the band. Tighter steps are right **inside one unit**: a card's rows, a list's items, a chat message's parts, a label over its own field, a controls row inside a card, anything inside an overlay. The gate reads them as one unit and stays silent.

A static lint cannot see a rendered gap either; the styled visual suite measures it (see Enforcement).

## One start line per page

Every visible box of a page column starts on the same vertical line: the picked tab of the tab row, the cards, the framed tables, the banners, the filter bar and its buttons, and the headings between them. The line is the page inset (`layout-boundary-inline`), 16px on a phone and 24px on a desktop, and it is the same on every screen (owner rule 2026-12-25). A box that starts 2 to 15px off that line reads as a mistake, not as a level.

A box is anything drawn with a border or a fill **in any state the reader sees at rest**, so a tab row counts: its picked tab is a filled box. Only a control with no box at rest (a ghost back button, a breadcrumb, a ghost picker) may hang out by its own padding, because there the icon or the text is what sits on the line.

```html
<!-- ❌ the row is pulled out so the word lines up; the picked tab's box starts 8px before the cards -->
<div class="layout-boundary-inline"><div class="-ms-(--spacing-xs)"><Tabs.List>…</Tabs.List></div></div>

<!-- ❌ a strip that brings its own page inset, placed inside a page that already has one: 24px instead of 16 -->
<div class="layout-boundary"><PageTabs>…</PageTabs></div>

<!-- ✅ the boxes start on the page inset, and the full-width strip leaves the padded page -->
<div class="layout-boundary-inline"><Tabs.List>…</Tabs.List></div>
<div class="layout-boundary"><div class="-mx-(--layout-boundary-inline)"><PageTabs>…</PageTabs></div></div>
```

- **Every bar of one pane takes one inset.** A toolbar, its filter row and its results bar pad by the same step (`px-(--spacing-md)`), never `-xs` on one and `-sm` on the next.
- **Inside a card the card's padding is the line**, by the same rule.
- **A row of controls lines up on both axes.** Two controls side by side in a header (the pager and the close button of a drawer) take the same size and the same edge, so neither sits a few pixels lower.

## Text never sits on a line

Text keeps at least `--spacing-2xs` (4px) between its line box and any border or divider that is not the outline of its own control. A block of text inside a card, above a ruled footer or under a ruled header, pads **both** block sides; a card region pads all four with `p-(--spacing-md)`. The usual miss is a block that sets only its top padding (`pt-*`) and is followed by a part that draws a top rule: the last line of text lands on that rule.

```html
<!-- ❌ top padding only: the last line touches the footer rule -->
<Card :padded="false">
  <p class="px-(--spacing-md) pt-(--spacing-sm)">The labelled control that triggers an action.</p>
  <template #footer>…</template>
</Card>

<!-- ✅ the block pads every side it can meet a line on -->
<Card :padded="false">
  <p class="p-(--spacing-md)">The labelled control that triggers an action.</p>
  <template #footer>…</template>
</Card>
```

- **A control's own outline is exempt**: the label of a button, a tag, a chip, a field or a tab sits inside a box at most 44px tall, and its padding is the component's.
- **The step is a floor, not the target**: 4px keeps a caption off a rule; a card region still uses `--spacing-md`, a list row its row padding.

Shipped in the docs component index (the phone card's purpose text sat 1px above its footer rule) until 2026-11-26. A static lint cannot see a rendered gap; the styled visual suite measures it (see Enforcement).

## A texture is a backdrop for text only

A `Texture` (every variant, the orange `pixelate` floor above all) sits behind **text**: an eyebrow, a headline, a paragraph, the buttons of a band. Nothing that has to be read in its own lines and marks is drawn on it: a chart, a diagram, a map, a stat, and any page-JSON content scene (an accordion, a card, a code block, an embed, a key-value list, a plan feature list). The dots compete with the axis labels, the legend and the lines, and the content cannot be read (owner decision RV-T2-1, 2026-11-18).

The places it is used today are the allowed ones, and they stay as they are: behind the text of a hero, a call-to-action and a newsletter band, and under the opaque windows the bands were designed around (a console mock-up in `ConsoleShowcaseSection`, the terminal in `CliTerminalSection`, the code file in `FeatureTabsSection` and `FeatureScrollSection`, the media of `MediaSplit`), where the window's own ground hides the dots.

```html
<!-- ❌ the chart is drawn on the orange floor -->
<ConsoleShowcaseSection title="Watch every threat"><template #scene><Chart … /></template></ConsoleShowcaseSection>

<!-- ✅ the diagram layout draws its scene on the plain canvas -->
<ConsoleShowcaseSection variant="diagram" title="Watch every threat"><template #scene><Chart … /></template></ConsoleShowcaseSection>
```

How the library keeps it:

- **`ConsoleShowcaseSection variant="diagram"` paints no texture.** Its `texture` prop grounds only the `console` panel; a scene that is not a console window takes `variant="diagram"`, and keeps its bottom padding on every width.
- **A `Texture` hides itself next to content.** Every chart, `FlowDiagram`, `StatTile` and `Tracker` root carries `data-plain-ground`, and `SitePage` stamps it on every page-JSON scene that is not a backdrop scene (`ConsoleMockup`, the console scenes, the globes, `Illustration`, `Diagram`: `backdropScenes` in `src/assets/scene-registry.ts`). A `Texture` whose parent holds a `[data-plain-ground]` is `display: none`, unless that content sits inside an opaque window (`[data-opaque]`, the `window` `ConsoleMockupShell`).
- **The hero keeps its dots off its windows** (RV-H2-1). `Hero`'s backdrop runs behind the copy; when its `bottom` window holds `data-plain-ground` content the backdrop stops at that window's top edge, and when the `top` window or the `media` cell does, the band paints no backdrop. `HeroSection` (`center`) inherits it, so a topology under the headline sits on the plain canvas while the dots stay behind the copy.
- **The rule is checked where the content is placed**, so it fails at write time and in CI, not in review (see Enforcement).

## The weight comes from the typography class

Every `text-*` typography class sets its own weight: the roles are regular (400), `text-title-*` is medium (500) and `text-title-nested` is 600. A weight utility next to it (`font-medium`, `font-semibold`, `font-normal`, a `font-[600]` or `[font-weight:500]` value) overrides the role, so two labels with the same class stop matching. When the text needs another weight, it needs another class.

```html
<!-- ❌ the weight is added beside the role -->
<span class="text-label-sm font-medium text-(--text-muted)">Region</span>
<strong class="font-medium text-(--text-default)">Changed elsewhere.</strong>

<!-- ✅ the class carries the weight; emphasis in a sentence is colour -->
<span class="text-label-sm text-(--text-muted)">Region</span>
<strong class="text-title-sm">Changed elsewhere.</strong>
<strong class="[font-weight:inherit] text-(--text-default)">Cache</strong> keeps responses at the edge.
```

- **A browser bold is reset, not restyled.** A `th`, `strong` or `b` comes bold from the browser. Give it a typography class (its weight wins), or `[font-weight:inherit]` so it takes the weight of the text around it. `inherit` is the one weight value allowed.
- **A lead-in inside a sentence** (a bold name before its description) marks itself with `--text-default` against the sentence's `--text-muted`, never with weight.
- **A search match** in a list row is underlined in `--text-default`, never bolded.

## A zero length carries no unit

A zero is the one value that is identical in every unit, so the unit is pure noise, and it makes the same zero read three different ways across the codebase (`0px` here, `0rem` there, `0em` in a token). **Write `0`.**

```js
// ❌ tokens, arbitrary values, inline styles — the unit says nothing
const tracking = { normal: '0em' }
node.style.height = '0px'
class="p-[0rem] translate-y-[0px]"

// ✅
const tracking = { normal: '0' }
node.style.height = '0'
class="p-0 translate-y-0"
```

The rule covers **length** units only: `px`, `rem`, `em`, `ch`, `vw`/`vh`, `cqw`, `cm`/`in`/`pt`, and the rest of the CSS length set. Units that carry meaning (or are required) at zero are untouched: `0%`, `0s` / `0ms`, `0deg`, `0fr`.

### The one place a zero keeps a unit: math functions

Inside `calc()` / `min()` / `max()` / `clamp()` a bare `0` is a **number**, not a length, so the whole expression is invalid; CSS requires the unit there. When the unit is unavoidable it is **`rem`**, the one length unit this system scales in; never `px` / `em`.

```css
/* ✅ the unit is required here, and it is rem */
width: calc(100% - 0rem);
height: max(0rem, var(--content-height));

/* ❌ same requirement, wrong unit */
width: calc(100% - 0px);
height: max(0em, var(--content-height));

/* ✅ outside a math function the zero stays bare */
margin: 0;
padding: 0 var(--spacing-md);
```

## Hard prohibitions

- Never frame a box in anything but `--border-default` at 1px (a selected, invalid or hovered state aside): `--border-muted` is for dividers, `--border-mark` for an empty checkbox, radio or switch.
- Never write the height of a control, a row or a bar by hand (`h-8`, `min-h-12`, `pointer-coarse:min-h-11`): take the step of its kind from the height scale. Controls side by side take the same `size`.
- Never write a sibling variant with a universal subject (`[&+*]:`, `[&~*]:`); use `not-last:` / `not-first:` or name the sibling.
- Never double a line: no two visible borders flush side by side or 1px apart. The container draws the outer frame; the parts inside draw only the dividers between themselves.
- Never let the fills of two neighbouring list rows touch: inset the fill with `border-y border-transparent bg-clip-padding forced-colors:border-y-0`, keeping the row height.
- Never build a navigation or menu list row other than the menu row (32px, 44px on touch, the inset fill, no list gap), and never give some of its rows another height.
- Never stack two page regions (a banner, a card, a framed table, a section heading) closer than `--layout-group-gap`; the stack that holds them carries the gap.
- Never start a visible box 2 to 15px off the line the page content starts on: no negative start margin on a row whose picked item is drawn as a box, no second page inset inside a padded page, no second inset step in one pane.
- Never let text sit on a border or divider: outside its own control, text keeps at least `--spacing-2xs` from any line, and a block above or below a rule pads both block sides.
- Never give a sibling variant a universal subject (`[&+*]:`, `[&~*]:`, `[&>*+*]:`); use `gap-*`, `not-first:` / `not-last:`, or name the sibling.
- Never draw anything but text on a `Texture`: no chart, diagram, map or stat, and no page-JSON content scene. Use `ConsoleShowcaseSection variant="diagram"`, `texture="none"`, or a band without a texture.
- No weight utility beside a typography class (`font-medium`, `font-semibold`, `font-normal`, `font-[600]`, `[font-weight:500]`): the class owns the weight. Reset a browser bold with a typography class or `[font-weight:inherit]`.
- No zero with a length unit: `0`, never `0px` / `0rem` / `0em` (in tokens, arbitrary Tailwind values, inline `style`, or authored CSS). The single exception is inside `calc()`/`min()`/`max()`/`clamp()`, where CSS requires a unit and that unit is **`rem`**.
- No malformed token shorthand: no whitespace inside the parens (`bg-(--token )`, `bg-( --token)`) and never the inverted `[--(token)]`. The style silently never applies; blocked by `dead-token-shorthand`.
- No arbitrary transition list (`transition-[…]`): use `transition-transform`, `transition-opacity`, `transition-colors`, `transition-shadow`, `transition` or `transition-all` (see § Transitions).
- No `const sharedClasses = [...]`, `const variantClasses = {...}`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`. The whole "class map" pattern goes away.
- No `<style>` blocks (scoped or unscoped).
- No `.css` / `.scss` files inside a component directory.
- No CSS-in-JS, no `styled()`, no `css\`\`` tagged templates.
- No utility classes declared in a `tailwind.config.*` plugin specifically for one component. Component utilities live in [`@aziontech/theme`](../../packages/theme/) (`semantic/*` if reusable across components), or as inline composition on the root.
- No `:class="[a, b, c]"` arrays when a flat string + `data-*` would do.

## Vue SFC pitfall — no backticks inside `<template>` `:class`

The Vue HTML parser runs **before** JavaScript. **Do not** pass multiline template literals from the template:

```vue
<!-- ❌ Breaks Vite: vite:vue "Element is missing end tag" (often last line, high column) -->
<button
  :class="
    cn(
      `
      data-[variant=primary]:bg-(--primary)
      `,
      attrs.class
    )
  "
/>
```

**Symptoms**

| Signal                                | Meaning                                                 |
| ------------------------------------- | ------------------------------------------------------- |
| `Plugin: vite:vue`                    | SFC compile failed (not runtime)                        |
| `Element is missing end tag`          | HTML tokenizer lost sync inside a bound attribute       |
| Line = last line of file, column ≫ 80 | Error position is end-of-template, not the real mistake |

**Fix (pick one)**

1. **Plain multiline `class` on the root** (no JS quotes) + optional `:class="attrs.class"` for consumer overrides.
2. **Single-quoted `ROOT_CLASS` in `<script setup>`** + `:class="cn(ROOT_CLASS, attrs.class)"`, one flat literal string, not a `variantClasses` / `sizeClasses` map.

`pnpm lint:ui` and `vue-tsc` may still pass; only the SFC template compiler (`pnpm dev:docs`, `pnpm build:docs`) catches this.

## Vue SFC pitfall — no HTML-like tags in `<script>` comments

A tool that runs `@vitejs/plugin-vue` twice (as some consumer setups do) may call `compiler-sfc` `parse()` on **already-compiled** module code. Any substring that looks like HTML in that output breaks the parse, so the rule stays for every consumer build.

```ts
// ❌ Survives compileScript and breaks the second vite:vue pass
/** When set, renders as a link (`<a>`). */

// ✅ Plain language — no angle brackets in script comments
/** When set, renders as an anchor link. */
```

**Symptoms:** same as above (`vite:vue` / `Element is missing end tag` on the `.vue` path, often line past EOF). `compiler-sfc` `parse()` on the raw `.vue` file succeeds; `parse(compiledJs)` fails.

**Debug checklist**

| Step | Command / action                                                                                                                    |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Read the Vite terminal: `Plugin: vite:vue` + `Element is missing end tag`                                                           |
| 2    | Confirm raw SFC parses: `node -e "require('vue/compiler-sfc').parse(fs.readFileSync('…vue','utf8'),{filename:'…'})"` → `errors: []` |
| 3    | Grep script for `` `<…>` ``, `<template`, `</…>` in comments and JSDoc                                                              |
| 4    | Remove backtick multiline literals from `<template> :class="cn(\`…\`)"`(move class string to script`ROOT_CLASS`)                    |
| 5    | Restart `pnpm dev:docs` after fixing (clear stale HMR descriptor if needed)                                                         |

## When you legitimately need conditional styling

Use a `data-*` attribute + a Tailwind variant. The decision lives in HTML, not in JS:

```vue
<!-- ✅ Loading state -->
<button
  :data-loading="loading || null"
  class="data-[loading]:cursor-wait data-[loading]:opacity-80"
/>

<!-- ✅ Open/closed (overlays) -->
<div
  :data-state="open ? 'open' : 'closed'"
  class="data-[state=open]:animate-popup-scale-in data-[state=closed]:animate-popup-scale-out"
/>

<!-- ❌ Don't do this -->
<button :class="loading ? 'cursor-wait opacity-80' : ''" />
```

## Enforcement

- `component-scaffolder` (agent) refuses to emit the `variantClasses`/`sizeClasses`/`sharedClasses`/`rootClasses` pattern. The skeleton in [`contributing/skills/component-scaffold/SKILL.md`](../skills/component-scaffold/SKILL.md) uses inline classes + `data-*` variants.
- `validate-tokens.mjs` (PreToolUse hook) already blocks HEX/palette/raw typography regardless of where they appear.
- **`container-query-on-container`** (same engine, write-time hook and CI ratchet) blocks a class string that declares `@container/<name>` and also uses an `@…/<name>:` variant; pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`has-on-scroll-frame`** (same engine, write-time hook and CI ratchet) blocks a `group-has-[…]/scroll:` or `peer-has-…/scroll:` variant; pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs). The styled suite [`table-scroll-performance.test.ts`](../../packages/ui/src/test/table-scroll-performance.test.ts) holds the virtual DataTable's scroll style recalc to a machine-independent ratio (`perf-budgets.json#styleRecalc`).
- **`universal-sibling-selector`** (same engine, write-time hook and CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks an arbitrary variant whose subject is `*` after `+` or `~` (`[&+*]:`, `[&~*]:`, `[&>*+*]:`); pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`rtl-double-flip`** (same engine, write-time hook and CI ratchet; marked `wide`, so `tokenChecksFor` also runs it over blocks and examples, and `repoTokenChecksFor` in `contributing/hooks/lib/token-checks.mjs` adds `apps/docs/src` and `apps/demos/src`, since the package itself never names `apps/`) blocks a class string that holds a directional `az-*` glyph together with `rtl:rotate-180` / `rtl:-rotate-180` under any variant chain; pinned both ways, and against `DIRECTIONAL_ICONS`, in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`truncate-tight-code`** (same engine, write-time hook and CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks a class string that holds `truncate`, `line-clamp-*` or `text-ellipsis` together with a `text-label-code-*` role; pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **Logical side, logical shift**: [`logical-transform.test.mjs`](../../packages/ui/test/standards/logical-transform.test.mjs) (the toolkit tests) reads every class expression in components, blocks, examples and the docs and demos apps (adjacent `'…' + '…'` literals joined into one) and fails one that places an element on a logical side (`start-*`, `end-*`) and shifts it with a non-zero `translate-x-*` with no `rtl:` / `ltr:` counterpart (the element moves to the other edge in right-to-left and the shift does not follow), and any `origin-*-left` / `origin-*-right` with no `rtl:` / `ltr:` counterpart (a scaled frame grows from the wrong corner; a part inside a `dir="ltr"` subtree writes `ltr:origin-top-left`). Pinned both ways in the same file.
- **A value keeps its own reading order**: [`value-isolation.test.mjs`](../../packages/ui/test/standards/value-isolation.test.mjs) (the toolkit tests) fails a value set in `tabular-nums` in components, blocks, examples and the docs app that no `<bdi>` or `dir` isolates: in right-to-left, "50–70%" otherwise shows as "70%–50" and "110 GB" as "GB 110" (decision A10-BDI-1). Wrap the number, its sign and its unit together, inside the element that aligns them. Pinned both ways in the same file; the `unisolated-value` rule of the audit probe finds the same defect on the rendered pages.
- **An empty field follows the page direction**: [`field-direction.test.mjs`](../../packages/ui/test/standards/field-direction.test.mjs) (the toolkit tests) fails a static `dir="auto"` on an `input` or `textarea` in components, blocks, examples and the docs and demos apps: an empty field resolves `auto` to left-to-right, so its placeholder sits on the physical left in right-to-left. Bind it to the value (`:dir="model ? 'auto' : undefined"`). Pinned both ways in the same file.
- **Directional glyph coverage**: [`directional-icon-coverage.test.mjs`](../../packages/ui/test/standards/directional-icon-coverage.test.mjs) (the toolkit tests) fails when a glyph in the icon font whose name points sideways (`-left`, `-right`, `forward`, `send`, `reply`, `undo`, `log-in`, `log-out`…) is neither in `DIRECTIONAL_ICONS` (and so mirrored by the stylesheet) nor in its `KEPT` list with a reason, and when a listed glyph has no SVG or is missing from the stylesheet rule; `token-checks.test.mjs` keeps `rtl-double-flip`'s match equal to the list.
- **`off-brand-orange`** (same engine, write-time hook and CI ratchet; marked `wide` like `rtl-double-flip`, so it runs over components, blocks, examples, `apps/docs/src` and `apps/demos/src`) blocks `--text-primary` and every `orange` / `brand-primary` / `alpha-orange` step other than the logo step `500`, as a variable or a utility; pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`status-fill-as-text`** (same engine, write-time hook and CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks a status fill (`--danger`, `--success`, `--warning`, `--info`) used as a text or icon colour: an icon on a surface is the `-mark` token, error text `--text-danger`, text on the fill its `-foreground` (`rules/azion-ui-tokens.md`); pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`color-logo-interpolated`** (same engine, write-time hook and CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks a colour logo class built at runtime (`` `az-color az-${name}` ``, `'az-color az-' + name`): the stylesheet compiles only the colour logos whose whole class appears in scanned source, so a built class paints nothing. A logo that only arrives in data (page JSON, an API) is listed with `@source inline("az-react")` in the app's `azion-ui.css` (`rules/azion-ui-performance.md`); pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`long-form-focus-ring`** (same engine, write-time hook and CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks a hand-written focus ring (`focus-visible:ring-2`, `focus-visible:ring-(--ring-color)`, under any variant prefix): a control draws the theme utility `focus-ring`, `focus-ring-offset` or `focus-ring-inset`, which also turns the browser outline off, so it shows one indicator. A deliberate 1px ring (`focus-visible:ring-1`, the table viewport and the tree cell) is a different indicator and stays silent; pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`arbitrary-transition`** (same engine, write-time hook and CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks every `transition-[…]` property list, under any variant: a named utility covers every set a component animates, and a hand-written list is how `transition-[transform]` beside a `translate-x-*` shipped animating nothing. It replaces the narrower `layout-property-transition`; pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`dead-token-shorthand`** (same shared token-checks engine, so write-time hook **and** the `check-authoring` CI ratchet) blocks a malformed shorthand: whitespace inside the parens, or the inverted `[--(token)]`. It is the only gate that sees this class of defect: the utility never exists, so nothing else in the pipeline has anything to complain about, and the unit suite runs unstyled. Pinned both directions (fires / stays silent on ordinary subtraction and on a nested `var()` fallback) in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **`font-weight-raw`** (same engine, write-time hook and CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks a named weight utility (`font-thin` … `font-black`, under any variant), a `font-[<number>]`, `font-[weight:…]` or `font-(weight:…)` value and a `[font-weight:…]` declaration other than `inherit`; pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs).
- **Zero-unit** is gated on four surfaces, so no authoring path escapes it: the `zero-with-unit` check in the shared token-checks engine (write-time hook **and** the `check-authoring` CI ratchet, over component sources); `length-zero-no-unit` in [`.stylelintrc.json`](../../.stylelintrc.json) for authored CSS/SCSS/Vue `<style>`, set to plain `true` so the preset's `ignore: ['custom-properties']` does **not** apply, since a design system is authored almost entirely as custom properties; the same rule in the shipped [`stylelint-config.js`](../../packages/ui/src/stylelint-config.js) so consumers inherit it; and a build-time assertion in the theme's `build:tokens`, which is the only gate that sees token values (they are authored in JS and compiled, so no linter reads them). A `length-zero-no-unit` canary fixture keeps the stylelint side from being relaxed.
- **The `rem`-in-math-function carve-out** is gated by the two engines we own: the `zero-unit-in-calc` token check and the same assertion in `build:tokens`. Stylelint's `length-zero-no-unit` deliberately skips math functions (a unit is required there), so it accepts `calc(100% - 0px)`; the token check is what makes that `0rem`.
- **One page load per example and block.** On the first example of every component and the primary state of every block, the doubled-line, toolbar, texture, empty-fill, region-gap and text-on-line detectors below run from a single page load in [`apps/visual/tests/probes.spec.ts`](../../apps/visual/tests/probes.spec.ts), each in its own step, through the helpers in [`probe-checks.ts`](../../apps/visual/tests/probe-checks.ts); the spec each bullet names keeps its docs pages and fixtures.
- **Never double a line** is gated by the `visual` CI job: [`apps/visual/tests/doubled-lines.spec.ts`](../../apps/visual/tests/doubled-lines.spec.ts) runs [`findDoubledLines`](../../apps/visual/tests/doubled-lines.ts) once per page in the browser (the first example of every component, the primary state of every block, and the docs home and foundation pages, at 390 and 1280) and fails listing every pair of visible borders (non-zero width, opaque color, not inside a form control, not hidden or zero-size) that lie flush or 1px apart and overlap along at least 4px. [`apps/visual/scripts/doubled-lines.mjs`](../../apps/visual/scripts/doubled-lines.mjs) runs the same detector over every docs route, example and block state against a built docs site, for a full sweep before a PR.
- **One border for every box** is gated three ways. [`one-border.test.mjs`](../../packages/ui/test/standards/one-border.test.mjs) (the toolkit tests) and `azion-ui/consistent-box-scale` (in apps too) fail a frame in `--border-muted` and a use of `--border-mark` outside the marks, over components, blocks, examples and the docs and demos apps; the theme test `color-mode.test.mjs` holds `--border-input` equal to `--border-default` in both themes and the width at 1px. In the `visual` job, [`apps/visual/tests/row-outlines.spec.ts`](../../apps/visual/tests/row-outlines.spec.ts) runs [`findMixedRowOutlines`](../../apps/visual/tests/row-outlines.ts) over the docs home and foundation pages, and [`probes.spec.ts`](../../apps/visual/tests/probes.spec.ts) over the first example of every component and the primary state of every block, at 390 and 1280: it gives each border token its own sentinel colour (`--border-input` shares the one of `--border-default`) and fails on two enabled outlined controls side by side (centres within 2px, at most 24px apart, no control between) in different ones. It skips an empty mark, a picked control and anything in a listbox, menu, dialog or popover. [`row-outlines-detector.spec.ts`](../../apps/visual/tests/row-outlines-detector.spec.ts) pins the detector both ways, and [`apps/visual/scripts/row-outlines.mjs`](../../apps/visual/scripts/row-outlines.mjs) sweeps every docs route, example and block state.
- **One height scale** is gated twice. `azion-ui/consistent-box-scale` ([`consistent-box-scale.js`](../../packages/ui/src/eslint-plugin/rules/consistent-box-scale.js)), an error in the consumer presets and in `lint:quality` over components, blocks and examples, fails a hand-written height on a control, a row or a bar and a box framed in a second border colour; the pictures drawn to scale are listed in `eslint.quality.config.js`. In the `visual` job, [`box-heights.ts`](../../apps/visual/tests/box-heights.ts) runs from `probes.spec.ts` on the first example of every component and the primary state of every block, at 390 and 1280, and fails a framed control or a ruled bar whose rendered height, border included, is off the scale; [`box-heights-detector.spec.ts`](../../apps/visual/tests/box-heights-detector.spec.ts) pins it both ways, and [`apps/visual/scripts/box-heights.mjs`](../../apps/visual/scripts/box-heights.mjs) sweeps every example and block state on a phone and a desktop.
- **One height per toolbar row** is gated by the same `visual` job: [`apps/visual/tests/toolbar-heights.spec.ts`](../../apps/visual/tests/toolbar-heights.spec.ts) runs [`findMixedToolbarHeights`](../../apps/visual/tests/toolbar-heights.ts) over the same pages at the same widths. In every toolbar it takes each visible control's outermost painted box (a border or a fill, the control or one of its two nearest wrappers; checkboxes, radios, switches and sliders skipped) and fails on two of them in the same row (centres within 2px) whose heights differ by more than half a pixel. [`apps/visual/scripts/toolbar-heights.mjs`](../../apps/visual/scripts/toolbar-heights.mjs) sweeps every docs route, example and block state.
- **Two filled rows never touch** is gated by the styled suite [`list-row-gap.test.ts`](../../packages/ui/src/test/list-row-gap.test.ts): it opens Select, MultiSelect, Combobox, DropdownMenu and ConversationHistory, puts a selected row next to a highlighted one, and measures a visible gap of at least 2px between the two fills, with the row height unchanged (ConversationHistory's chat and folder rows measured at exactly 32px).
- **Never stack regions flush** is gated by the same `visual` job: [`apps/visual/tests/region-gaps.spec.ts`](../../apps/visual/tests/region-gaps.spec.ts) runs [`findTightRegions`](../../apps/visual/tests/region-gaps.ts) over the same pages at the same widths. For every vertical stack (a block flow, a column flex or a grid) that is not inside a unit (a bordered or filled surface, a fixed or sticky layer, an `article`, a list item, a log or a dialog), it takes each pair of consecutive visible children and fails when the first ends on a surface (bordered on four sides or filled with a radius, at least 120 × 32px, not a control or a field wrapper) and the second starts on a surface or a heading, closer than the resolved `--layout-group-gap`. A heading is measured from its content box, so a heading's own top padding counts as space; two surfaces of the same kind (a list of like cards) are a list, not two regions. [`apps/visual/scripts/region-gaps.mjs`](../../apps/visual/scripts/region-gaps.mjs) sweeps every docs route, example and block state.
- **One start line per page** is gated by the same `visual` job: [`findStrayEdges`](../../apps/visual/tests/left-edges.ts) takes, in each `main` and dialog, the start edge of every outermost painted box and every heading, and fails a box that starts 2 to 15px off an edge more of them share, in both reading directions. It runs at 390 and 1280 on the first example of every component and the primary state of every block ([`probes.spec.ts`](../../apps/visual/tests/probes.spec.ts)) and on every page of the demos ([`dead-clicks.spec.ts`](../../apps/visual/tests/dead-clicks.spec.ts)); [`left-edges-detector.spec.ts`](../../apps/visual/tests/left-edges-detector.spec.ts) pins it both ways, and [`apps/visual/scripts/left-edges.mjs`](../../apps/visual/scripts/left-edges.mjs) sweeps every docs route, demo page, example and block state. A box centred in its row, a floating layer and a drawing are skipped.
- **Text never sits on a line** is gated by the same `visual` job: [`apps/visual/tests/text-on-line.spec.ts`](../../apps/visual/tests/text-on-line.spec.ts) runs [`findTextOnLines`](../../apps/visual/tests/text-on-line.ts) over the docs home, the component and block indexes and the foundation pages, the first example of every component and the primary state of every block, at 390 and 1280. It takes every visible top or bottom border and separator, and every line box of visible text outside code samples, drawings and `LogViewer` output (dense by design: its lines keep 2px from its frame), and fails when a line box lies closer than the resolved `--spacing-2xs` to a line it overlaps along at least 8px. A line drawn by the text's own control or by a box at most 44px tall around the text is skipped, and so are a box that sits beside the text, the frame of the scroll area the text scrolls in, and a line on another fixed, sticky or absolute layer. [`apps/visual/scripts/text-on-line.mjs`](../../apps/visual/scripts/text-on-line.mjs) sweeps every docs route, example and block state.
- **A texture is a backdrop for text only** is gated three ways. At write time and in CI, the `texture-backdrop` engine ([`texture-backdrop.js`](../../packages/ui/src/eslint-plugin/lib/texture-backdrop.js), run by [`validate-authoring.mjs`](../hooks/validate-authoring.mjs) and the [`check-authoring.mjs`](../../packages/ui/scripts/check-authoring.mjs) ratchet over components, blocks and examples) blocks a chart, diagram, map or stat placed next to a `Texture` or in the slot of a section that paints one (`ConsoleShowcaseSection` outside `diagram`, `MediaSplitSection`, `MediaSplit`, `MediaTabs`, `Backdrop`, the copy column or `background` slot of a `Hero` with a `texture`, the `bottom` window of a `Hero` with a `floorTexture`; the hero's `top`, `bottom` and `media` windows pass because `Hero` keeps its backdrop off them), and page JSON that puts any scene but a backdrop scene on a textured `console-showcase-section` or `media-split-section`; pinned both ways in [`texture-backdrop.test.mjs`](../../packages/ui/test/eslint-plugin/texture-backdrop.test.mjs). In the component, the styled suite [`texture-backdrop.test.ts`](../../packages/ui/src/test/texture-backdrop.test.ts) proves `Texture` drops itself beside marked content and the Page JSON examples paint no texture under their scene. In the `visual` job, [`texture-backdrop.spec.ts`](../../apps/visual/tests/texture-backdrop.spec.ts) runs [`findGraphicsOnTexture`](../../apps/visual/tests/texture-backdrop.ts) on every example that composes a band or a texture and every block's primary state, at 390 and 1280, and fails when a painted texture lies under a `[data-plain-ground]` box; [`apps/visual/scripts/texture-backdrop.mjs`](../../apps/visual/scripts/texture-backdrop.mjs) sweeps every example and block state.
- A future PostToolUse hook may grep `.vue` files for `const \w+Classes\s*=\s*[\{[]` and emit `BLOCKED: forbidden class preset`; until then, `echo-reporter` flags the pattern.
- **The data-attribute approach is the canonical pattern for new components** ([`BUILD_GUIDE.md`](../docs/BUILD_GUIDE.md), step 5).

## Why this rule exists

The old `variantClasses` Record pattern looks clean but rots over time:

- Every new variant adds a JS branch AND a Tailwind class: duplicated edits.
- Tailwind's `data-[attr=value]` variant compiles to the same CSS but reads in one place.
- Designers can scan a `.vue` and see all states without crossing the script/template boundary.
- Code Connect can map Figma variants to `data-*` attributes more naturally than to JS dictionaries.
- Removes the need for `computed` arrays whose only purpose is class composition.

Legacy components (in `contributing/hooks/lib/legacy-components.json`) still use the old pattern; that's fine, they're whitelisted. **Every new component starts with the new pattern.**
