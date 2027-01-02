> **Historical note.** This page explains the ideas behind the framed page, taken from the design sample that came before 6.0. The specs in [`.specs/`](../../.specs/) and the components are the contract: when this page and a component differ, the component is right.

# The framed grid — Azion's industrial page language

The page-composition language shared by **Hub**, **Docs**, and **Site**: a fluid hero band, a
centered column framed by vertical rules, and a stack of self-contained modules divided by
hairlines. Nothing floats, nothing is rounded, and **no line is ever drawn twice**. The result is
the drawn-grid, technical-drawing look — the _industrial_ register of the Azion brand.

Reference implementations live in
the Azion UI shells [`blocks/shell/shell-site`](../../packages/ui/blocks/shell/shell-site/shell-site.vue) and
[`blocks/shell/shell-docs`](../../packages/ui/blocks/shell/shell-docs/shell-docs.vue), and the page sections in
[`src/components/section/`](../../packages/ui/src/components/section/); the layout primitives —
shared by Site, Hub and Docs — are in
[`src/components/layout/`](../../packages/ui/src/components/layout/) (`Container`, `Module`, `CardGrid`,
`Spacer`, `RegistrationFrame`, `PageHeader`) and
[`src/components/marketing/`](../../packages/ui/src/components/marketing/) (`Hero`, `Backdrop`).

For the token-level vocabulary (weights, border colors, radii) and how individual **Azion UI
components** draw their own edges, see [§ Vocabulary](#vocabulary) below and
[`TOKENS.md`](./TOKENS.md).

---

## The one-frame principle

The whole page is **one continuous frame**. Every edge in it is owned by exactly one element — the
neighbour on the other side of that edge draws nothing. This is the rule the entire language hangs
on; a doubled line is the one unmistakable failure.

| Edge | Owned by | Utility |
| --- | --- | --- |
| Top rule of the page body | The hero band | `border-b` (full-bleed) |
| Left + right rules | The content column | `border-x` |
| Bottom rule | The footer | `border-t` |
| Rule between two modules | The **lower** module | `border-t` |
| Rule under a module header | The header row | `border-b` |
| Left/right edge of any module | _Nobody_ — it's the column's `border-x` | — |
| Internal rules of a cell grid | The grid's `gap-px` showing its own background | — |

Two consequences you have to actively remember:

- **The first module in a column passes `:divided="false"`.** Its top edge is already the hero's
  `border-b`.
- **Modules never carry side borders.** They are edge-to-edge inside the column, which is why the
  column defaults to `padded: false` and each module owns its own padding.

---

## The three-layer skeleton

The page renders inside `SiteLayout` (or `DocLayout`), composed once in `App.vue`: the layout owns
`SiteHeaderSection`, the `<main>` and `SiteFooterSection`, so the page is only the hero and the framed column.

```vue
<Hero variant="screen" max-width="7xl">     <!-- 1. fluid hero band, full-bleed, owns border-b -->
  <template #background> … </template>
  <PageHeader size="hero" eyebrow="…" title="…" description="…" />
</Hero>

<Container max-width="7xl">        <!-- 2. framed column, owns border-x -->
  <Module :divided="false" title="…">…</Module>   <!-- 3. bricks -->
  <Module title="…">…</Module>
  <Module title="…" :padded="false">
    <CardGrid variant="divider" :columns="3">…</CardGrid>
  </Module>
</Container>
<!-- SiteLayout renders SiteFooterSection after the page; it owns border-t -->
```

Live: [`shell-site.vue`](../../packages/ui/blocks/shell/shell-site/shell-site.vue) (the hero band and the
framed column inside `SiteLayout`, which adds the footer) and
[`shell-docs.vue`](../../packages/ui/blocks/shell/shell-docs/shell-docs.vue) (the docs column inside `DocLayout`).

---

## 1. The hero rule — `Hero`

[`hero.vue`](../../packages/ui/src/components/marketing/hero/hero.vue)

A **full-bleed** band. Its bottom hairline runs the entire viewport width; the framed column hangs
below it. That contrast — one edge-to-edge rule above a narrower framed column — is what makes the
frame read as _drawn on_ the page rather than as a card sitting on it.

```html
<section
  class="relative w-full overflow-hidden border-b border-(--border-default)
                flex min-h-[calc(100dvh-var(--hero-banner-offset,0px))] flex-col justify-center"
>
  <!-- #background: z-0 -->
  <div class="relative z-10 mx-auto w-full max-w-[…] px-(--spacing-xl) py-(--spacing-xl)">
    <!-- default slot: z-10 copy -->
  </div>
</section>
```

**`variant="screen"` fills exactly one screen.** It subtracts `--hero-banner-offset` from `100dvh`, so a banner
mounted under fixed chrome still measures one viewport. The page passes the chrome height in:

```html
<!-- docs: top bar + page bar folded into one offset -->
class="[--hero-banner-offset:calc(var(--bar-height,3.5rem)+var(--page-bar-height,3rem))]"
```

Unset ⇒ `0`, so a banner that owns the whole viewport needs nothing.
([`hero.vue`](../../packages/ui/src/components/marketing/hero/hero.vue): the `offset` prop sets
`--hero-banner-offset`, and `variant="screen"` subtracts it.)

**`#background` is z-0, copy is z-10.** A backdrop is named on the container
with the `texture` prop (a `Texture` kind) or filled through the `#background` slot
([`hero.vue`](../../packages/ui/src/components/marketing/hero/hero.vue)); the slot is where an artwork backdrop goes —
[`Backdrop`](../../packages/ui/src/components/marketing/backdrop/backdrop.vue) `variant="globe" | "map" | "network"`,
the drawn backdrops — and it wins over the prop when both are given.

**A texture is named by its kind.** `texture` takes `dots`, `grid`, `lines`, `dither`, `pixelate` or
`none`. `HeroSection` `variant="center"` paints the dot field for you. A
texture is a backdrop for text only ([`styling-page.md`](../rules/styling-page.md)).

When a page dresses a hero with something heavier than a texture, the recipe is layered bottom-up:

1. The artwork at `opacity-60`…`opacity-80`.
2. A **radial mask** fading it at the edges: `mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]`.
3. A **scrim** dimming it under the headline — e.g. a `bg-gradient-to-b … to-(--bg-canvas)`
   fade handing the band off to the module below.

A flat dot field skips all three: it covers very little of the band, so there is nothing for the
headline to compete with.

([`hero-section.vue`](../../packages/ui/src/components/section/hero-section/hero-section.vue) — `variant="center"` paints the dots
texture with its top fade; [`backdrop.vue`](../../packages/ui/src/components/marketing/backdrop/backdrop.vue)
carries the mask and scrim recipe for the heavier backdrops.)

**Hero copy anatomy** — left-aligned, always in this order
([`page-header.vue`](../../packages/ui/src/components/layout/page-header/page-header.vue); on the Site the opening uses
[`hero-title.vue`](../../packages/ui/src/components/marketing/hero/hero-title/hero-title.vue)):

| Part | Style |
| --- | --- |
| Eyebrow | `Eyebrow` (uppercase, tracking baked in, set in the brand orange) |
| Headline | `text-heading-2xl`, `text-balance`, capped at `--container-4xl` |
| Description | `text-body-lg`, `text-pretty`, capped at `--container-2xl` |
| Actions | Primary `Button` + secondary, or a `CopyPromptButton` |

The Site hero closes with a **capability strip** — a 2/3/5-column grid separated from the copy by
`border-t border-(--border-muted)`, bold lead-in plus one supporting line per cell.
(the client strip on the band floor: [`hero.vue`](../../packages/ui/src/components/marketing/hero/hero.vue) `marquee`,
`marquee-marks`, `marquee-label`; the stat cells are [`stats-section`](../../packages/ui/src/components/section/stats-section/stats-section.vue))

---

## 2. The container rule — `Container`

[`container.vue`](../../packages/ui/src/components/layout/container/container.vue)

The framed column. Centered, capped, and carrying **only** `border-x`.

```html
<div
  class="mx-auto w-full max-w-(--container-7xl) border-x border-(--border-default)"
></div>
```

- **`padded` defaults to `false`.** An edge-to-edge stack of modules each own their padding; adding
  column padding would double it and pull the modules off the frame. Pass `padded` only for a plain
  prose column with no modules.
- **`bordered`** can be turned off for a column that sits inside another frame.

---

## 3. The module rule — `Module`

[`module.vue`](../../packages/ui/src/components/layout/module/module.vue)

The "lego brick". A `<section>` with a header row divided from its body by a hairline, and divided
from the module above by a hairline. Stacked in a `Container`, the modules read as bricks in
one continuous frame.

```html
<section class="w-full border-t border-(--border-default)">
  <!-- divided -->
  <header class="border-b border-(--border-default) p-(--spacing-xl)">…</header>
  <div class="p-(--spacing-xl)">…</div>
  <!-- padded -->
</section>
```

| Prop | When to change it |
| --- | --- |
| `divided` | `false` on the **first** module in a column — its top edge is the hero's `border-b`. |
| `padded` | `false` when the body is an edge-to-edge `CardGrid`, so the grid's rules meet the frame with no gutter. |
| `#header` | Replaces the default title row entirely. |
| `#actions` | Trailing CTAs inside the default header row. |

---

## 4. The hairline box grid — `CardGrid variant="divider"`

[`card-grid.vue`](../../packages/ui/src/components/layout/card-grid/card-grid.vue)

The signature industrial module: a grid whose internal rules are **gaps**, not borders.

```html
<div class="grid gap-px bg-(--border-default) sm:grid-cols-2 lg:grid-cols-3">
  <!-- each child MUST fill its own background, or the gap trick shows through -->
  <div class="bg-(--bg-canvas) …">…</div>
</div>
```

`gap-px` lets the wrapper's background colour show through as 1px internal rules. **Children must
fill their own background** (`bg-(--bg-canvas)`) or the whole cell goes border-coloured.

The divider variant carries **no perimeter border** — that is what lets it sit flush inside a
`Container` whose `border-x` already owns the outer edges. Set `dividerColor="muted"` for
rules one step back.

The `gap` variant is the other mode: self-contained cards with their own border, radius and
background, separated by real gutters.

**Cells are square.** [`CardGrid.Cell`](../../packages/ui/src/components/layout/card-grid/card-grid-cell/card-grid-cell.vue)
draws each cell as a `RegistrationFrame` with no radius, flush on its top and start sides so two cells
share one line.

---

## 5. The registration frame — `RegistrationFrame`

[`registration-frame.vue`](../../packages/ui/src/components/layout/registration-frame/registration-frame.vue)

The most literal piece of the industrial language: a thin bordered box with **registration marks** in
each corner, plus an optional vertical hatch texture. Used for the final CTA
block.

- **Marks** (`marks`) — a small square in `--border-default`, just inside each corner of the frame.
- **Hatch** (`hatch`, default `false`) — vertical rules every `--spacing-lg` in `--border-default`, drawn
  as a `repeating-linear-gradient` and faded at the edges with a radial mask.
- **Borders** (`borders`, `flush`) — pick which sides the frame draws, so a neighbour can own the shared one.

---

## Vocabulary

The token layer everything above resolves to.

### Weights

| Token | Value | Role |
| --- | --- | --- |
| `--border-width-default` (= `--border-width-1`) | `1px` | Every frame and divider; the same as the bare `border`. |
| `--border-width-2` | `2px` | Accent bar — painted as a **filled element**, never a border. |

The page layer uses the bare `border` / `border-x` / `border-t` utilities throughout, which is
Tailwind's **1px**.

### Colors

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--border-default` | `#D1D1D1` | `#2B2B2B` | The frame: hero rule, column rules, module dividers, grid gaps, `RegistrationFrame`. |
| `--border-muted` | `#DADADA` | `#242424` | One step back: dividers _inside_ a box or a module, capability strips. Never a frame. |
| `--border-strong` | `#000000` | `#FFFFFF` | Pressed / active edge. |
| `--border-selected` | `--primary` | `--primary` | Selection: the logo orange, both modes. |

### Radii

`--shape-flat` `0` (grid cells, bands) · `--shape-cell` `2px` (tiny chart cells) · `--shape-control` `6px` (inputs, chips) ·
`--shape-button` `6px` · `--shape-card` `8px` — **the ceiling**. Nothing structural is pill-shaped.

### Column widths

Both containers key into [`container.js`](../../packages/theme/src/tokens/primitives/shape/container.js)
— a geometric scale anchored at `3xs` 256px and `7xl` 1620px, every neighbour ~+16.6% apart.

---

## Rules of the language

- **One edge between two things.** Give it to one side; the other draws nothing.
- **First module in a column: `:divided="false"`.**
- **Module body `:padded="false"` when it holds an edge-to-edge grid.**
- **`variant="divider"` children must fill their own background.**
- **Heroes are full-bleed; columns are capped.** Never put `border-x` on a hero or `border-b` on a
  column.
- **No shadow anywhere in this language.** Shadows mean _floating_ — overlays, popovers, drawers.
- **No radius above `--shape-card` (8px); grid cells are `--shape-flat`.**
- **Texture is masked, never raw.** Every texture and hatch carries a radial mask and an opacity
  below 1, so it never competes with copy.
- **`motion-reduce:` on every transition.** Utilities use `motion-reduce:transition-none`.

---

## Known issues

None open. The four found while this page was first written (a missing `RegistrationFrame` import in the
sample, `maxWidth` keys that meant different widths in `Hero` and `Container`, two hairline widths, raw
values in `PageHeader`) are fixed in the components.
