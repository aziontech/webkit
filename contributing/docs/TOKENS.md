# Design guidelines for `@aziontech/ui`

How to style components under `packages/ui/src/components/` using tokens from `@aziontech/theme`. The theme compiles tokens into CSS custom properties and utility classes; components consume those outputs; they do not redefine typography or raw visual values.

## Prerequisites

- Import the theme stylesheet in the app (the docs site and the demos already do: `apps/docs/src/main.ts`, `apps/demos/src/main.ts`).
- Rebuild theme tokens when `typography.js` or other token sources change: `pnpm` from the repo root, following `packages/theme` docs.

---

## Stack baseline

### Tailwind v4 (CSS-first)

`@aziontech/ui` targets **Tailwind v4 only**. `packages/theme/scripts/build-tokens.mjs` emits a single output (`packages/theme/dist/globals.{css,scss}`) and consumers import it directly:

```css
@import '@aziontech/theme/globals.css';
```

That file already contains `@import "tailwindcss"` plus `@theme { --color-*, --breakpoint-*, --animate-* }`; there is **no** `tailwind-preset`, `tailwind.config.js`, or `content: []` array anywhere in the pipeline. The theme scans no component package. Utility detection for Azion UI components comes from the consumer's `src/azion-ui.sources.css` (one `@source` per Azion UI file the app imports, written by `@aziontech/ui/vite-plugin` or `npx @aziontech/ui css`), or from `@aziontech/ui/styles/all` in an app that renders every component; that is what makes arbitrary utilities like `bg-(--primary)` or `p-(--spacing-md)` compile for the components the app uses, and only those.

Integration points:

- **Vite:** register `@tailwindcss/vite` once. See [`apps/docs/vite.config.ts`](../../apps/docs/vite.config.ts).
- **`@apply` inside secondary CSS files:** requires `@reference "@aziontech/theme/globals.css";` at the top of the file (Tailwind v4 constraint). Example: [`apps/docs/src/styles/main.css`](../../apps/docs/src/styles/main.css) (`@reference "@aziontech/theme";`).
- **`!important`:** use the v4 suffix syntax (`opacity-50!`, `size-10!`). The v3 prefix (`!opacity-50`) is forbidden.

Do not add a `tailwind.config.*` file to any package under `packages/`. All theme customization lives in the token sources under `packages/theme/src/tokens/`, is compiled into `@theme { … }`, and reaches components via CSS custom properties.

---

## Typography

Use only the text styles of the theme (`packages/theme/src/tokens/semantic/typography.js`), as one class
such as `text-body-md`. A component never declares a font size, line height, letter spacing, font
family or weight of its own. Every style, the console set, the one text size per kind of element (12px
on a mouse and 16px on touch for a field) and the inline link:
[`TYPOGRAPHY.md`](./TYPOGRAPHY.md).

---

## Spacing

### Source of truth

Use **only** the spacing tokens declared in:

`packages/theme/src/tokens/semantic/spacing.js`

Each key (for example `spacing-md`) becomes a CSS variable: `--spacing-md` (mobile-first; values can change at `sm`, `xl`, etc.).

Do not use the primitive scale in `packages/theme/src/tokens/primitives/shape/spacing.js` (`--spacing-1`, `--spacing-4`, …) in `packages/ui/src/components/`.

### How to apply

Always reference the variable for **padding**, **gap**, and **margin** (including axis-specific utilities). Do not use generated `.p-spacing-*` / `.gap-spacing-*` classes in `packages/ui/src/components/`:

```html
p-(--spacing-md) px-(--spacing-sm) py-(--spacing-xs) gap-(--spacing-sm) gap-x-(--spacing-md)
m-(--spacing-lg) mt-(--spacing-xs) mb-(--spacing-md)
```

Breakpoint growth is baked into the CSS variables; you do not duplicate responsive spacing in components.

### Available spacing tokens

| Token | CSS variable | Base (`_`) | Also at breakpoints |
| --- | --- | --- | --- |
| `spacing-2xl` | `--spacing-2xl` | `2rem` | `sm`, `xl` |
| `spacing-xl` | `--spacing-xl` | `1.5rem` | `sm`, `xl` |
| `spacing-lg` | `--spacing-lg` | `1rem` | `sm` |
| `spacing-md` | `--spacing-md` | `1rem` | — |
| `spacing-sm` | `--spacing-sm` | `0.75rem` | — |
| `spacing-xs` | `--spacing-xs` | `0.5rem` | — |
| `spacing-2xs` | `--spacing-2xs` | `0.25rem` | — |

If none of these fit the design, add a new entry in `spacing.js` and rebuild the theme; do not hardcode spacing in the component.

### Do not

- Use primitive `--spacing-1` … `--spacing-96` from `spacing.js`.
- Use arbitrary pixel/rem values or Tailwind’s default scale (`p-4`, `gap-3`, `m-6`) in Azion UI components.
- Use legacy `spacing-elements-*` names; map to `spacing-*` keys from `spacing.js`.

Example from Button, horizontal padding and inner gap:

```js
'px-(--spacing-md)' // size large
'gap-(--spacing-xs)' // label + icon
```

---

## Max width

### Layout containers (page sections)

A page does **not** pick its own `max-w-*`. It carries one of the six **container types** the layout
system ships (`semantic/layouts` in `@aziontech/theme`), and the type is chosen by what the page's
_payload_ is. `.layout-column` is the default; the others are all narrower:

| Class | Type | Measure token | Today | Use for |
| --- | --- | --- | --- | --- |
| `.layout-column` | Data | `--layout-measure` | 1620px | **The standard page container** — lists, home, overviews, detail dashboards |
| `.layout-column-focused` | Focused | `--layout-measure-focused` | 1024px | Home, single-task multi-column pages |
| `.layout-column-form` | Form | `--layout-measure-form` | 1024px | Settings, in-page edit forms |
| `.layout-form-create` | Create | `--layout-measure-form-create` | 1192px | Dedicated create pages (also retunes `--layout-measure-control`) |
| `.layout-column-form-single` | Create (single column) | `--layout-measure-form-single` | 644px | A single-column create form: one stack of fields, label over control (OD-1129-7) |
| `.layout-column-content` | Content | `--layout-measure-content` | 876px | Prose columns — documentation, blog (capped by line length, not by payload) |

The marketing site is measured by two more tokens. `--layout-measure-site` (1388px) is the page's frame (the hero, every
section, the docs home and the footer share it, which is the only reason the border-x running down
the page is continuous), and `--layout-measure-site-header` (1620px) is the top bar's own column,
one rung wider, since a bar's payload is chrome held apart at the two ends of the window rather than
content read across it. `AppHeader variant="site"` is the one consumer of the header token. The page
frame has its own column class, `.layout-column-site`, whose `min()` cap hands off from the measure to
a window-less-boundary inset below it, so the frame stays inset on a phone, where a bare
`max-w-(--layout-measure-site)` would land its rules on the window edges.

Full-bleed is the **absence** of all six, never a `w-full`. The unit that picks a class is the **band**,
not the file: a tab showing a table is measured as data even when the tab beside it is a form. Within one
band the class is the same everywhere it must align (the scrolling body _and_ its sticky action bar), or
the footer's buttons drift right of the form they submit.

**The boundary is not part of the measure.** `.layout-boundary` (all three insets) and
`.layout-boundary-inline` (the sides only, for a sticky bar) widen the cap by exactly the inset when they
sit on the same block, so a padded page and a self-padded page resolve to the same content column.

Rhythm is two steps and no more: `--layout-section-gap` between the sections of a parent,
`--layout-group-gap` between the parts inside one section. `.layout-section-start` /
`.layout-group-start` are the margin form, for a band whose parent cannot carry a `gap`.

Every layout token is a `var()` reference to `--spacing-*` / `--container-*`, never a literal length,
which is what lets the layout scale inherit the spacing scale's breakpoints instead of restating them.
Full catalog: **Foundations > Layout and devices** on the docs site.

### Fixed content widths

Use **primitive container** sizes for cards, modals, columns, etc.:

```html
max-w-(--container-md) max-w-(--container-5xl)
```

Defined in `packages/theme/src/tokens/primitives/shape/container.js` (`3xs` … `7xl`). Always reference via `var(--container-*)`, not raw `px`/`rem`.

---

## Shapes (border radius)

> Radii, border weights, and border colors combine into one visual language: bordered containers
> and hairline rules. How to compose them (and the six roles a rule plays) is catalogued in
> [`CONTAINERS.md`](./CONTAINERS.md).

Use **semantic shape** tokens only:

```html
rounded-(--shape-button)
<!-- buttons -->
rounded-(--shape-control)
<!-- inputs, chips, small surfaces -->
rounded-(--shape-card)
<!-- cards -->
rounded-(--shape-cell)
<!-- tiny grid cells (contribution-graph squares), 2px -->
rounded-(--shape-flat)
<!-- no radius -->
```

Source: `packages/theme/src/tokens/primitives/shape/shape.js`.

`--shape-cell` (2px) exists because `--shape-control` (6px) turns a cell of about 11px into a circle; use it only for marks that small, laid out in a grid.

When a pseudo-element mirrors the parent radius, use `rounded-[inherit]` on the child (see Button `before:rounded-[inherit]`).

Do not use `rounded-md`, `rounded-lg`, or numeric radius in Azion UI components.

The width (1px) of every border and divider is `--border-width-default` (`border-(length:--border-width-default)`), from the same `shape.js`; a spec's Tokens table names it for an outer border or a divider.

---

## Shadows (elevation)

Use **primitive shadow** variables from `packages/theme/src/tokens/primitives/effects/shadow.js`. They compile to `--shadow-*` on `:root` via `scripts/lib/primitives.mjs`. Dark mode redefines every step (`shadowDark` in the same file, emitted with the dark theme): a black shadow on a near-black canvas is invisible, so the dark steps are deeper (60–80 % black) and `--shadow-sm` and up add a 1 px white hairline at 6 % that traces the raised edge. Read the shadow through the variable (`shadow-(--shadow-md)`), never through Tailwind's `shadow-md`, which bakes in the light value.

### Pattern

```html
shadow-(--shadow-sm) shadow-(--shadow-md) shadow-(--shadow-lg)
```

Apply on the element that should cast elevation (panel shell, floating surface, popover). Pair with semantic surface tokens (`bg-(--bg-surface)`, borders); shadows do not replace surface color.

### Scale

| Token | Typical use in Azion UI |
| --- | --- |
| `--shadow-2xs` | Hairline lift (rare; prefer border tokens when unsure) |
| `--shadow-xs` | Subtle chips, compact controls |
| `--shadow-sm` | Cards and inline surfaces at rest |
| `--shadow-md` | **Panels, dialogs, drawers** (overlay shells) |
| `--shadow-lg` | Prominent floating UI, emphasized modals |
| `--shadow-xl` | High emphasis overlays (use sparingly) |
| `--shadow-2xl` | Maximum elevation (marketing hero cards, not forms) |

Reference: `packages/ui/src/components/overlay/panel/panel.vue` (`shadow-(--shadow-md)`).

### Related effect primitives

`drop-shadow.js` and `inset-shadow.js` emit `--drop-shadow-*` and `--inset-shadow-*`. Use those only when the design calls for filter-based or inset depth; default elevation for Azion UI components is `--shadow-*` from `shadow.js`.

### Do not

- Use legacy theme vars such as `--card-shadow` in `packages/ui/src/components/`: they are legacy SCSS aliases, not the primitive scale.
- Hardcode `box-shadow` values or Tailwind default shadows (`shadow-md`, `shadow-lg` without `var(--shadow-*)`).
- Use `rgb(...)` / `rgba(...)` / hex in component class strings for elevation.

---

## Colors

Use **theme semantic** CSS variables so light/dark and brand stay consistent.

### Pattern

```html
bg-(--primary) text-(--primary-foreground) border-(--border-default) bg-(--bg-surface)
text-(--text-default) text-(--text-muted) ring-(--ring-color)
```

### Common semantic groups

Every fill colour pairs with a `-foreground` text colour of the same role (`--primary` / `--primary-foreground`). The one exception is the inverted surface: `--bg-contrast` takes `--text-contrast`.

| Role | Examples |
| --- | --- |
| Brand actions | `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground` |
| Accent | `--accent`, `--accent-foreground` — the blue for a live state or a connection, never an action: `Switch` on, `Slider` fill, `Tag variant="accent"`, resize handles, a dragged `Table` row, `FlowDiagram` edges and ports. There is no accent `Button`. `--accent-mask` and `--accent-selected` are defined but unused. Blue 600 with white text in light, blue 200 with black text in dark, so the Tag label and the marks pass APCA on both grounds. |
| Brand marks | `--brand-blue`, `--brand-blue-foreground` — the azion.com blue (`#0072F5`), the same in both themes, for brand marks only: the `Eyebrow` cursor. The `Eyebrow` label uses the logo orange, `--primary`, as text. |
| Surfaces | `--bg-canvas`, `--bg-surface`, `--bg-surface-raised`, `--bg-surface-overlay`, `--bg-hover`, `--bg-active`, `--bg-selected`, `--bg-disabled`, `--bg-mask` |
| Placeholders | `--bg-placeholder`, `--bg-placeholder-highlight` (see § Loading placeholders) |
| Text | `--text-default`, `--text-muted`, `--text-disabled`, `--text-danger` (error text on the page: the `FieldError` message; red.600 in light, red.200 in dark, 4.5:1 and APCA Lc 60 on every surface; never `--danger-foreground`, which is text on the `--danger` fill). The logo orange is never a text colour: brand text is `--text-default` with a `--primary` bar, underline or fill (owner 2026-11-22). `--text-primary` and `--text-brand` were removed in 6.0 |
| Borders | `--border-default`, `--border-muted`, `--border-strong`, `--border-selected`, `--border-input` (the resting and disabled outline of a field: text fields, select and multi-select triggers, number, password and OTP boxes, date fields; the same colour as `--border-default` in both themes), `--border-mark` (an empty checkbox, radio or switch and the diagram lines; brighter in dark). Every box is framed in `--border-default`; `--border-muted` only rules dividers |
| Feedback | `--success`, `--success-border`, `--success-foreground`, `--warning`, `--warning-border`, `--warning-foreground`, `--danger`, `--danger-border` (solid red.400, 3:1 or more on every surface: the invalid field outline), `--danger-foreground`, `--info`, `--info-border`, `--info-foreground`; the soft tint of an `Alert` box: `--success-mask`, `--warning-mask`, `--danger-mask` (an info `Alert` is neutral); marks on the page (status dot, outcome disc): `--success-mark`, `--warning-mark`, `--danger-mark`, `--info-mark` |
| Code syntax | `--code-syntax-identifier`, `--code-syntax-line-number`, `--code-syntax-keyword`, `--code-syntax-string`, `--code-syntax-function`, `--code-syntax-type`, `--code-syntax-punctuation`, `--code-syntax-comment` |
| Heights | `--height-control-sm` / `-md` / `-lg` (28, 32, 40px), `--height-row-sm` / `-md` / `-lg` (24, 32, 40px, 44px on touch), `--height-row-xl` (56px), `--height-cell-sm` / `-md` (36px and 44px on touch, 48px), `--height-bar-sm` (40px, 48px on touch) / `-md` / `-lg` / `-xl` (48, 56, 72px), `--height-touch` (44px); the utilities `bar-sm`, `bar-md`, `bar-lg`, `bar-xl` set a bar's height and padding with its border |
| Code editor | `--code-editor-line-height` (20 px line step of code in `CodeEditor`, the same as a `CodeBlock` row; Monaco reads it when the editor is created) |
| Charts | `--chart-series-1` … `--chart-series-8` and `--chart-series-other` (categories), `--chart-sequential-1` … `--chart-sequential-7` (magnitude), `--chart-diverging-negative`, `-negative-2`, `-negative-3`, `-neutral`, `-positive-3`, `-positive-2`, `-positive` (a seven-step scale around a midpoint; three steps use the end and neutral tokens only), `--chart-status-*` (a series that means a state), and the chrome `--chart-grid`, `--chart-axis`, `--chart-label`, `--chart-crosshair`, `--chart-tooltip-*`. Rules in `rules/azion-ui-tokens.md` § "Chart palettes" |

Which token does which job, and which components use each one, is in [`rules/azion-ui-tokens.md`](../../rules/azion-ui-tokens.md) § "Which color token does which job". Update that table when a component starts or stops using a color token. A mock-up, example or proposal draws only variants the component's `variant` / `severity` union lists.

Text on `--bg-surface-overlay` is `--text-default`. In dark the overlay fill is `#4D4D4D`, and `--text-muted` (`#B2B2B2`) on it is 3.99:1, under the 4.5:1 that WCAG 1.4.3 asks for (found by the a11y harness, M2.9 WP a11y).

### Text selection

The theme's base layer paints selected text with the brand tint behind the default text (`::selection { background-color: var(--primary-mask); color: var(--text-default) }`), in light and dark, instead of the browser's blue. A component does not restyle selection; the one exception is a control that hides its own caret selection (`OtpInput`, `selection:bg-transparent`). Forced colors keep the system highlight.

### Loading placeholders

A loading placeholder (skeleton, image stand-in, lazy block) does **not** use a surface token. Surface tokens
are opaque and tuned for one background, so a placeholder built from one is only legible on the surface it was
picked against: `--bg-surface-overlay` (`#FAFAFA`) on a `--bg-surface` card (`#FFFFFF`) is a contrast ratio of
**1.02**, effectively invisible. Use the placeholder pair instead:

| Token | light | dark | Role |
| --- | --- | --- | --- |
| `--bg-placeholder` | `#00000014` (8% black) | `#FFFFFF1A` (10% white) | The fill that reserves the content's space. |
| `--bg-placeholder-highlight` | `#FFFFFF99` (60% white) | `#FFFFFF1A` (10% white) | The sweep that passes over the fill while loading. |

Both are **translucent by design**: that is what makes one value per mode correct everywhere. The fill
composites over whatever sits behind it, so the same token holds its contrast on `--bg-canvas`, `--bg-surface`,
`--bg-surface-raised` and `--bg-surface-overlay` alike (ratio `1.19`–`1.32` across all eight combinations)
instead of being tuned for a single card color.

The highlight is a white alpha in **both** modes: it _lightens_ the fill rather than replacing it. Keep the fill
as `background-color` and put the sweep in a `background-image` gradient whose other stops are `transparent`, so
the animated and static states share the same base tone:

```html
class="bg-(--bg-placeholder)
data-[animated]:motion-safe:bg-[linear-gradient(90deg,transparent_0%,transparent_35%,var(--bg-placeholder-highlight)_50%,transparent_65%,transparent_100%)]
data-[animated]:motion-safe:bg-[length:200%_100%]
data-[animated]:motion-safe:animate-shimmer motion-reduce:animate-none"
```

Reference: `skeleton.vue`. The sweep pairs with `--animate-shimmer` (see § Motion primitives) and is gated behind
`motion-safe:` with a `motion-reduce:animate-none` fallback.

### Do not

- Hardcode hex/rgb/hsl in component class strings.
- Use Tailwind palette names (`bg-gray-500`, `text-violet-600`) in `packages/ui/src/components/`.
- Use external/legacy color utilities (`text-color`, `surface-*`) in new Azion UI components; map to `var(--*)` tokens instead.
- Build a loading placeholder from an opaque surface token (`--bg-surface-overlay`, `--bg-surface-raised`): it only reads on the one surface it was picked against. Use `--bg-placeholder` / `--bg-placeholder-highlight`.

Reference: `button.vue` variants (`bg-(--secondary)`, `text-(--secondary-foreground)`, etc.).

---

## Checklist for new or updated components

1. **Typography**: pick a class from `typography.js`; no local font/line-height/letter-spacing.
2. **Spacing**: `padding` / `margin` / `gap` via `p-(--spacing-*)`, `gap-(--spacing-*)`, `m-(--spacing-*)`, etc. from `spacing.js`.
3. **Sizing**: `size-*` for equal width+height; the height of a control, a row or a bar comes from the height scale (`--height-control-*`, `--height-row-*`, `--height-cell-*`, `bar-*`; `semantic/height.js`), which changes on touch by itself, never from `h-*`.
4. **Container**: a page band carries one of the layout container classes (§ Layout containers), never its own `max-w-*`. `max-w-(--container-<size>)` (`3xs` … `7xl` from `primitives/shape/container.js`) is only for fixed content: cards, modals, columns.
5. **Radius**: `rounded-(--shape-*)`.
6. **Shadow**: `shadow-(--shadow-*)` from `primitives/effects/shadow.js` when the surface elevates.
7. **Color**: `bg-(--…)`, `text-(--…)`, `border-(--…)`.
8. **Interactive states**: `::before` / `::after` ghost layers for `--bg-hover` / `--bg-active`; the `focus-ring`, `focus-ring-offset` or `focus-ring-inset` utility (never the long form); `duration-fast-02` + `ease-productive-*` (see § Interactive states).
9. **Motion**: `duration` / `curve` from `animate.js` only; `data-state` overlays set each phase with `data-[state=closed]:` utilities (see § Motion — reference: Drawer).
10. **Examples**: add or update examples under `packages/ui/examples/<name>/` for new states and sizes.

---

## Animations

Use **only** the named utilities below; pair each one with its `motion-reduce:` escape (§ Reduced motion). The `--animate-*` presets are defined in `packages/theme/src/tokens/primitives/animations/animate.js` (each with a one-line `useWhen` note) and their `@keyframes` in the sibling `keyframes.js`; `build-tokens.mjs` emits both into `dist/globals.css`.

| Utility | Behavior | Duration · Easing |
| --- | --- | --- |
| `animate-fade-in` | opacity 0 → 1 | 220ms · `ease-in-out` |
| `animate-fade-out` | opacity 1 → 0 | 220ms · `ease-in-out` |
| `animate-content-enter` | rises `--spacing-xs` into place + fade in | `moderate-02` · `productive-entrance` |
| `animate-content-exit` | sinks `--spacing-xs` + fade out, the exit of `content-enter` | `moderate-02` · `productive-exit` |
| `animate-page-enter` | a page arriving on a route change, on the content zone only, never the shell | `moderate-02` · `productive-entrance` |
| `animate-content-enter-from-end` | content of a later tab or step sliding in from the end edge (`useEnterFrom` picks the side) | `moderate-02` · `productive-entrance` |
| `animate-content-enter-from-start` | the mirror: content of an earlier tab or step sliding in from the start edge | `moderate-02` · `productive-entrance` |
| `animate-popup-scale-in` | scale 0.9 → 1 + fade in | `moderate-01` · `productive-entrance` (origin: `var(--popup-origin, center)`) |
| `animate-popup-scale-out` | scale 1 → 0.9 + fade out | `fast-02` · `productive-exit` |
| `animate-slide-in-start` | from the start side → 0 | `slow-01` · `expressive-entrance` |
| `animate-slide-out-start` | 0 → the start side | `moderate-02` · `expressive-exit` |
| `animate-slide-in-end` | from the end side → 0 | `slow-01` · `expressive-entrance` |
| `animate-slide-out-end` | 0 → the end side | `moderate-02` · `expressive-exit` |
| `animate-shimmer` | `background-position` 200% → -200% sweep | 1.6s · `linear` infinite |
| `animate-blink` | opacity 1/0 cycle | 1s · `step-end` infinite |
| `animate-progress-indeterminate` | indeterminate bar, primary sweep | `slow-04` · `productive-entrance` infinite |
| `animate-progress-indeterminate-short` | indeterminate bar, secondary short sweep | `slow-04` · `expressive-entrance` (delay `slow-03`) infinite |
| `animate-flow-dash` | marching dashes along an SVG stroke (`stroke-dashoffset` 24 → 0) | `slow-02` · `linear` infinite |
| `animate-flow-dash-settle` | the same marching dashes, six runs, then still | `slow-02` · `linear` × 6 (4.2s) |
| `animate-spin-settle` | one eased revolution, then still | 4.2s · `ease-in-out` · once |
| `animate-spin-slow` | one turn after another, the `CopyPromptButton` glow | 8s · `linear` infinite |
| `animate-ping-settle` | three attention rings, then still | 1s · `ease-out` × 3 (3s) |
| `animate-blink-settle` | four caret blinks, then a solid caret | 1s · `step-end` × 4 (4s) |
| `animate-ring-pulse` | a faint `--primary` ring around the active marker, while it is active | 2.4s · `cubic-bezier(0.4, 0, 0.2, 1)` · infinite |
| `animate-texture-wave-a` · `animate-texture-wave-b` | the two pixelate texture bands drift apart and ease to a stop, held | 4.8s · `productive-entrance` · once, `forwards` |
| `animate-status-pulse` | opacity pulse while a status is live | 2s · infinite |
| `animate-spin` | one turn per second, the Spinner mark | 1s · `linear` infinite |
| `animate-autoplay-progress` | a hairline filling while a rotating band waits for its next item | `slow-04` · `linear` · once; the element sets its own duration |
| `animate-brand-marquee` | the moving strip of `Marquee`, never applied by hand | 59s · `linear` infinite |

**Stop within 5 seconds (WCAG 2.2.2 Pause, Stop, Hide).** Motion that starts by itself, runs beside other content and only decorates must end on its own within 5 seconds, unless the component offers a pause control. Decorative loops use a `*-settle` utility, which runs a fixed number of times and rests on a still frame. The infinite utilities (`animate-spin`, `animate-status-pulse`, `animate-blink`, `animate-flow-dash`, `animate-shimmer`) are for loading and live status only (a spinner, a skeleton, a caret while text streams, a dot that shows a live tail is running), where the motion is the signal and stops when the state does. Two owner exceptions: `animate-ring-pulse` on the active `Stepper` marker (decision F15-SP-4), which pulses for as long as the reader is on that step, and `animate-spin-slow` on the `CopyPromptButton` glow (decision CPB-3), which turns for as long as the button is shown and never under reduced motion.

`animate-shimmer` drives a gradient sweep and expects a `background-image` gradient plus `bg-[length:200%_100%]`; see § Loading placeholders for the canonical class string.

`animate-flow-dash` animates an **SVG stroke** and expects a `stroke-dasharray` whose cycle **divides 24** (`4 4` = 8, `2 4` = 6, `8 4` = 12), because 24 is the keyframe's travel: the pattern lands exactly where it started and the loop has no visible seam. A cycle that does not divide 24 (`5 5` = 10) jumps on every repeat. Like `animate-shimmer` and `animate-spin` it is `linear`: an endlessly looping animation must not accelerate, or the seam between repeats becomes visible.

### Easing primitives — `primitives/animations/ease.js`

Generic curves for simple Tailwind transitions when no productive/expressive pair is required:

| Token | Tailwind utility | Use when |
| --- | --- | --- |
| `ease.in` | `ease-in` | Accelerating out (exit) |
| `ease.out` | `ease-out` | Decelerating in (enter) |
| `ease.in-out` | `ease-in-out` | Symmetric state changes |

Productive and expressive curves live in `animate.js`; see § Motion primitives below.

### Motion primitives — `primitives/animations/animate.js`

**Source of truth** for durations and motion curves. Compiled to `--duration-*` / `--curve-*` on `:root` and to Tailwind `duration-*` / `ease-*` utilities via `build-tokens.mjs`.

**Durations**

| Token | Value | Typical use |
| --- | --- | --- |
| `fast-01` | `70ms` | Micro-feedback |
| `fast-02` | `110ms` | Hover / active ghost layers, popup close |
| `moderate-01` | `150ms` | Popup open, an inline section folding |
| `moderate-02` | `240ms` | General color/layout transitions, drawer panel close, drawer backdrop open |
| `slow-01` | `400ms` | Drawer panel open, drawer backdrop close |
| `slow-02` | `700ms` | Marching dashes along a line |
| `slow-03` | `1100ms` | Highlight fade, indeterminate offset |
| `slow-04` | `2100ms` | Indeterminate progress sweep |

**Curves**

| Token | Tailwind utility | Typical use |
| --- | --- | --- |
| `productive-entrance` | `ease-productive-entrance` | UI chrome entering (hover in, overlay open) |
| `productive-exit` | `ease-productive-exit` | UI chrome exiting (hover out, overlay close) |
| `expressive-entrance` | `ease-expressive-entrance` | Prominent surface entering (drawer panel open) |
| `expressive-exit` | `ease-expressive-exit` | Prominent surface exiting (drawer panel close) |

Named keyframe bundles in the same file (`popup-scale-in`, `popup-scale-out`, …) already pair these tokens; do not duplicate their duration/curve literals elsewhere.

### Motion — reference: Drawer

The pattern for **`data-state`** motion (open and closed). The timing is in classes: the open phase is the base, and `data-[state=closed]:` changes the duration and the curve for the exit. Never write `110ms`, `400ms` or a raw `cubic-bezier(...)` in a component.

**Reference:** `packages/ui/src/components/overlay/drawer/drawer-content.vue`

1. **Name the property**: `transition-transform` for the panel, `transition-opacity` for the backdrop, never `transition-[…]`.
2. **Set the open phase**: `duration-*` and `ease-*-entrance`.
3. **Set the close phase**: `data-[state=closed]:duration-*` and `data-[state=closed]:ease-*-exit`.
4. **Add the escape**: `motion-reduce:transition-none`.
5. **Defer the unmount**: the portal waits for the exit. Read that time from the token, never as a number: `presets/transitions.ts` exports `DRAWER_EXIT_MS` from `duration['slow-01']`, the longest exit of the drawer.

| Target | Phase | Duration | Curve |
| --- | --- | --- | --- |
| panel | open | `slow-01` | `expressive-entrance` |
| panel | close | `moderate-02` | `expressive-exit` |
| backdrop | open | `moderate-02` | `productive-entrance` |
| backdrop | close | `slow-01` | `productive-exit` |

```ts
const BACKDROP_CLASS =
  'transition-opacity duration-moderate-02 ease-productive-entrance ' +
  'data-[state=closed]:duration-slow-01 data-[state=closed]:ease-productive-exit motion-reduce:transition-none'
```

```ts
import { duration } from '@aziontech/theme/animations'

export const DRAWER_EXIT_MS = Number.parseInt(duration['slow-01'], 10)
```

**When to use which pattern**

| Situation | Approach |
| --- | --- |
| Static pseudo-states (`hover:`, `active:`, `focus-visible:`) | Tailwind: `duration-fast-02`, `ease-productive-entrance`, … |
| `data-state`, a different open and close | `data-[state=closed]:duration-*` and `data-[state=closed]:ease-*` (Drawer pattern) |
| Vue `<Transition>` | the named bundles of § Interactive states, or the `animate-*` utilities |
| A size or time only the script knows | a module that reads `duration` / `curve` from `@aziontech/theme/animations` (`sidebar-menu/presets/transitions.ts`) |
| Catalogued keyframe entrances | Named `animate-*` utilities (§ Animations table) |

### Interactive states (hover, active, focus-visible)

Use semantic surface tokens from `theme/background.js`, never swap the root `background-color` on hover/active when the base fill must stay (brand buttons, tinted surfaces).

| State | Token | How to apply |
| --- | --- | --- |
| **hover** | `--bg-hover` | `::before` ghost layer |
| **active** (rows and items) | `--bg-active` | `::after` ghost layer on rows and items (not on the Button family, see pressed below) |
| **pressed (Button family)** | `--bg-hover` | `::after` ghost layer over the hover layer, so the press reads one step darker; on `secondary`, `--secondary-foreground` at 12 % (`Button`, `IconButton`, `ButtonGroup`, `SplitButton`, `CopyPromptButton`, and `HighlightButton` over its gradient) |
| **focus-visible** | `--ring-color` | a `focus-ring` utility on the interactive root (below) |

**Ghost layers**: stack overlays with pseudo-elements so you do not add wrapper `<div>`s only for state fills. Root stays `relative`; both layers are `pointer-events-none`, `absolute`, `inset-0`, `rounded-[inherit]`, start at `opacity-0`, and fade in on state.

```html
relative before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit]
before:bg-(--bg-hover) before:opacity-0 before:content-[''] after:pointer-events-none after:absolute
after:inset-0 after:rounded-[inherit] after:bg-(--bg-active) after:opacity-0 after:content-['']
hover:before:opacity-100 active:after:opacity-100 focus-ring focus-visible:ring-offset-1
focus-visible:ring-offset-(--bg-canvas) disabled:before:hidden disabled:after:hidden
```

**Focus ring, hit area and popup utilities**: the theme ships utilities for the class lists every interactive part repeats (`packages/theme/src/tokens/semantic/interaction.js`). Each compiles to exactly the classes it stands for (`packages/theme/test/interaction-utilities.test.mjs`), so swapping one for the other changes no pixel. Write the utility, never the list.

| Utility | Stands for | Use on |
| --- | --- | --- |
| `focus-ring` | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color)` | Any focusable control; add `focus-visible:ring-offset-*` for another offset |
| `focus-ring-offset` | `focus-ring` + `focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` | A control on the canvas whose ring stands 2px clear (buttons, cards, links) |
| `focus-ring-inset` | `focus-ring` + `focus-visible:ring-inset` | Rows, cells and items inside a scroll container that would clip the ring |
| `tap-label` | an invisible `before:` layer behind the text, 24px tall, 44px on touch | The words beside a checkbox or a radio (`Field.Label`, `RadioGroup`) |
| `popup-enter` | `animate-popup-scale-in motion-reduce:animate-none` | `enter-active-class` of a popup panel's `<Transition>` |
| `popup-leave` | `animate-popup-scale-out motion-reduce:animate-none` | `leave-active-class` of a popup panel's `<Transition>` |

A ring without `focus-visible:outline-none` (the browser's own outline stays) keeps the long form until the owner decides (R4-TH-3).

Set `before:transition-opacity` / `after:transition-opacity` on the pseudo-elements (not a blanket `transition-colors` on the root).

**Timing**: `duration-fast-02` + `ease-productive-entrance` on both pseudo layers (§ Motion primitives). Same tokens as `popup-scale-out` / drawer overlay close.

```html
before:transition-opacity before:duration-fast-02 before:ease-productive-entrance
hover:before:opacity-100 after:transition-opacity after:duration-fast-02
after:ease-productive-entrance active:after:opacity-100 motion-reduce:before:transition-none
motion-reduce:after:transition-none
```

Reference: `packages/ui/src/components/action/button/button.vue`.

### Reduced motion

Mandatory on every motion-bearing surface:

```html
motion-reduce:transition-none motion-reduce:transform-none motion-reduce:animate-none
```

### Popup origin

For `animate-popup-scale-in/out`, set `--popup-origin` per instance to match the trigger anchor (defaults to `center`):

```html
<div
  class="animate-popup-scale-in"
  style="--popup-origin: top right"
/>
```

### Forbidden in animations

- Custom `@keyframes` declared inside a component `.vue`: keyframes live in `primitives/animations/keyframes.js`.
- Hardcoded durations (`duration-[180ms]`, `transition: opacity 200ms`): use the `duration-*` utilities, or `duration` from `@aziontech/theme/animations` in a script.
- Inline easing (`ease-[cubic-bezier(...)]`): use `curve` from `animate.js` or `ease-productive-*` / `ease-expressive-*` / `ease.in` · `ease.out` · `ease.in-out`.
- An ad-hoc ms or bezier literal for `data-state` or overlay motion in a `.vue` file: use the utilities, or import `duration` / `curve`.
- Motion-bearing classes without a `motion-reduce:*` escape on the same class string.
- Spinning / rotating decorative elements without `aria-hidden="true"`.
- Animations longer than 5 seconds that are not pausable.
- External animation libraries (`gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, etc.). Use the utilities above + Vue `<Transition>`. See `contributing/rules/dependencies.md`.

---

## Forbidden in components (master summary)

The `validate-tokens.mjs` PreToolUse hook enforces these at write time. If a hook blocks: **fix the value, do not work around it.**

- **Colors:** HEX (`#fff`), RGB (`rgb(0,102,255)`), HSL, Tailwind palette names (`bg-blue-500`, `text-gray-700`), external/legacy color utilities (`text-color`, `surface-50`).
- **Typography:** `font-family`, `font-proto-mono`, `font-rubik`, `leading-*` (except `leading-none` on icons), `tracking-*`, `text-xs|sm|base|lg`, `text-(length:--text-*-font-size)` when a generated class exists.
- **Spacing:** primitive `--spacing-1` … `--spacing-96`, legacy `spacing-elements-*`, arbitrary `p-4` / `gap-3` when a `spacing.js` token applies.
- **Container:** Tailwind scale (`max-w-md`, `max-w-5xl`), arbitrary lengths (`max-w-[768px]`). Use `max-w-(--container-<size>)` only (`3xs` … `7xl` from `primitives/shape/container.js`).
- **Page layout:** a hand-rolled page cap (`max-w-*` on a page root) instead of one of the six container types, a `w-full` standing in for full-bleed, a third rhythm step beside `--layout-section-gap` / `--layout-group-gap`, and a literal length in `semantic/layout.js`; every layout token is a `var()` reference to the spacing or container scale.
- **Shape:** `rounded-md`, `rounded-lg`, any numeric radius.
- **Shadow:** legacy `--card-shadow` (SCSS alias), bare Tailwind `shadow-md` without `var(--shadow-*)`, HEX/RGB in elevation.
- **Animations:** see § Animations § Forbidden in animations.
- **TypeScript:** `any`, `@ts-ignore`, `class` declared in `defineProps`.

---

## Related docs

- Token architecture: `packages/theme/src/tokens/README.md`
- Token values and purposes: the token export (`packages/theme/src/tokens/token-export.js`, purposes in `token-purpose.js`), shipped as `catalog/tokens.json#values` and the MCP `list_tokens`; every new semantic token needs a purpose. The theme build writes the same tokens in the Design Tokens format to `packages/theme/dist/tokens/` (`packages/theme/scripts/lib/design-tokens.mjs`)
- Building a component or a block: [`BUILD_GUIDE.md`](./BUILD_GUIDE.md)
- Docs foundations (typography catalog, parsed from the theme): `apps/docs/src/lib/foundations.ts`
- Monorepo agent guide: [`../AGENTS.md`](../AGENTS.md)
- Agent rules (discipline layer): [`../rules/`](../rules/)
- Per-component specs: [`../../.specs/`](../../.specs/)
- Drawer exit time: [`../../packages/ui/src/components/overlay/drawer/presets/transitions.ts`](../../packages/ui/src/components/overlay/drawer/presets/transitions.ts)
