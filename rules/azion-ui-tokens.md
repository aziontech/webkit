# Rule: colors, spacing, and typography come from @aziontech/theme

The design system ships tokens. Use them. Never hardcode a raw color or an off-scale value.

## Do

- Use CSS variables from `@aziontech/theme` for color: `var(--primary)`, `var(--bg-surface)`, `var(--text-default)`, `var(--border-default)`, and the other semantic tokens.
- Use one orange, the logo orange `#F3652B`, and not as a text colour outside the brand-text set below: it misses WCAG AA as text on light surfaces. It is `var(--primary)`: a fill behind `--primary-foreground` text (the button, `Tag variant="primary"`), or a bar, underline, glyph or glow beside text in `--text-default`. The brand-text exceptions are set in the logo orange as text, with no bar or underline: the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes and a hovered linked `FeatureItem` (owner decision EB-2, accepted in light under Contrast). The Eyebrow's `//` prefix stays the text colour; no other text takes the orange. A glow starts from `--primary` and fades to transparent, never to a lighter or darker orange.
- Put text on a fill with that fill's pair: every fill colour has a `-foreground` text colour (`--primary` / `--primary-foreground`, `--danger` / `--danger-foreground`); the inverted surface `--bg-contrast` takes `--text-contrast`.
- Use the theme's semantic spacing and radius tokens: `var(--spacing-xs)`, `var(--spacing-md)` (scale `2xs…2xl`), `var(--shape-button)`.
- Use the generated typography classes / tokens for text (`text-button-lg`, and the other named type scales), not raw font sizes.
- Draw a keyboard focus ring with the theme utilities: `focus-ring` (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color)`), `focus-ring-offset` (2px clear, over `--bg-canvas`) or `focus-ring-inset` (inside a scroll container); animate a popup panel's `<Transition>` with `enter-active-class="popup-enter"` and `leave-active-class="popup-leave"`. The MCP tool `list_tokens` lists them under `utilities`.
- Let the class pick the family: headings, titles, body copy and buttons are sans (`text-heading-*` except `text-heading-code-md`, `text-title-*`, `text-body-*`, `text-button-*`); eyebrows, big numbers and code are mono (`text-overline-*`, `text-big-number-*`, `text-label-code-*`, `text-body-code-sm`, `text-body-code-lg`, and `text-heading-code-md` for a code the reader compares by eye, such as a device code). Code that wraps or runs over several lines takes a `text-body-code-*` class, which has a real line height; the `text-label-code-*` set is one row per line, with no leading. The heading and big-number classes change size by breakpoint, so a page never sets its own type scale. A big number never wraps: inside a size container (`@container`) it shrinks to fit `--text-big-number-characters` glyphs (less the `--text-big-number-inset` gap width) on one line, which `Stats` sets for you.
- Let the class pick the weight: never add `font-medium`, `font-semibold`, `font-normal` or a `font-[…]` weight; another weight is another class. Reset a browser bold with `[font-weight:inherit]`.
- Weight lives in the role, never in a `font-*` utility. Every role is regular (400) except the `text-title-*` set, which is medium (500): the title of a contained surface, such as a dialog or drawer (`text-title-lg`), a side panel (`text-title-md`), or a popover, card, alert or toast (`text-title-sm`). Those parts already apply it; a page or section heading stays `text-heading-*`, regular, so large display type keeps the brand's light look.
- Keep heading letter spacing in `em`: the heading classes shrink on phones, and a tracking in `rem` stays the same width while the letters get smaller, so a small display heading runs its words together. Every text role tracks by its size: `+0.025em` at 12px, `+0.015em` at 14px, `+0.01em` at 16px, `+0.005em` at 18px, `0` from 20px to 36px, `-0.015em` at 48px and `-0.02em` at 56px, so `text-heading-3xl` and `text-heading-2xl` sit at `0` on phones and close in only at display size; a new heading role with tracking takes `em` or `0`, never `rem` or `px`.
- Import the styles once, near your app entry: `import './azion-ui.css'` (the theme, `@aziontech/theme/fonts.css` for the Azion font faces, and `./azion-ui.sources.css`, the Azion UI files Tailwind compiles; `npx @aziontech/ui init` writes it) and `import '@aziontech/icons'` for icons (the colour logos come with `./azion-ui.css`, compiled only for the logos your sources name).

## Don't

- No hex: never `#fff`, `#0a0a0a`, `text-[#1e40af]`.
- No `rgb(...)` / `rgba(...)` / `hsl(...)` literals for design colors.
- No orange text and no second orange: never `--text-primary` or `--text-brand` (both removed in 6.0, use `--text-default` with a `--primary` mark), `--color-orange-<step>`, `--color-brand-primary-<step>` or `--color-alpha-orange-<step>` other than the logo step `500`. The lighter and darker oranges stay inside the theme (the chart and severity scales use them as data colours). The `off-brand-orange` token check blocks them in components, examples, blocks and the docs and demos apps.
- No raw Tailwind palette: never `bg-blue-600`, `text-red-500`, `border-gray-200`. Those are not the design system's colors.
- No off-scale magic numbers for spacing (`p-[13px]`) when a spacing token exists.
- No inline hex for a colour the theme lacks: that is a design-system gap. Raise it; the full catalog is generated by `@aziontech/theme`.
- No zero with a length unit: write `0`, never `0px` / `0rem` / `0em`. A zero is identical in every unit, so the unit is noise, and it makes the same value read three different ways. This covers tokens, arbitrary values (`p-[0px]`), inline `style`, and authored CSS. Units that carry meaning at zero are fine: `0%`, `0s`, `0deg`, `0fr`. One exception: inside `calc()`/`min()`/`max()`/`clamp()` CSS requires a unit on the zero: there, write `0rem` (never `0px` / `0em`).

## Values and purposes

Every semantic token ships with its value and a one-line purpose: a colour has a light and a dark
value, a length or type class has a base value and the breakpoints it steps to. Ask the MCP
`list_tokens` (a group such as `bg` or `chart`, or one name such as `--bg-surface`), or read
`values` in `catalog/tokens.json` or `llms/foundations/tokens.md`. Pick a token by its purpose, never
by its value: two tokens can share a value today and part tomorrow.

## Design intent

The rules behind the groups, which no single token's purpose states:

- **Surfaces stack in one order.** `--bg-canvas` is the page, `--bg-surface` sits on it (cards,
  panels, tables) and `--bg-surface-raised` floats above a surface (menus, popovers, the chart
  tooltip). A raised layer also takes a shadow through its variable, `shadow-(--shadow-md)`, never
  Tailwind's `shadow-md`: the dark theme redefines every step.
- **Placeholders are translucent.** A loading placeholder uses `--bg-placeholder` and its sweep
  `--bg-placeholder-highlight`, never an opaque surface token: the translucent fill reads on every
  surface, an opaque one only on the surface it was picked against.
- **Two rhythm steps.** `--layout-section-gap` between the sections of a parent,
  `--layout-group-gap` between the parts of one section; tighter `--spacing-*` steps only inside one
  unit. The `--spacing-*` scale grows by breakpoint on its own, so never restate it per breakpoint.
- **Radius by role.** `--shape-card` for cards, panels and dialogs, `--shape-button` for buttons,
  `--shape-control` for fields and chips, `--shape-cell` for tiny grid cells (a contribution-graph
  square), `--shape-flat` for a surface that meets an edge.
- **Type by role.** A text class carries family, size, line height and tracking, and steps up by
  breakpoint (the headings and big numbers): choose the class for the job and never add a size,
  `leading-*` or `tracking-*` beside it.
- **Every colour token is a plain colour.** No token is an opacity or a `color-mix()` of another,
  so canvas charts and contrast checks can read it; never fake a lighter step with `opacity`.

## Which color token does which job

A color token names a job, not a hue. Use the component that already does the job, and pick a token
by hand only for your own elements. The table lists what each group is for and the components that
use it, so you can check a choice against a real one.

| Job                                                 | Tokens                                                                                              | Used by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Main action                                         | `--primary`, `--primary-foreground`                                                                 | `Button variant="primary"`, `Checkbox` checked, `Progress` fill, `Tag variant="primary"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Second action                                       | `--secondary`, `--secondary-foreground`                                                             | `Button variant="secondary"`, `IconButton`, `Badge variant="secondary"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Brand tint                                          | `--primary-mask`, `--primary-selected`                                                              | `RadioGroup` selected card                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Accent: a live state or connection, never an action | `--accent`, `--accent-foreground`                                                                   | `Switch` on, `Slider` fill, `Tag variant="accent"`, resize handles in `Sidebar` and `Resizable`, a dragged `Table` row, `FlowDiagram` edges and ports                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Brand marks: the logo colours                       | `--primary`, `--brand-blue`, `--brand-blue-foreground`                                              | the logo orange as a mark beside text in `--text-default` or a fill behind `--primary-foreground` (`Tag variant="primary"`), and as text only on the brand-text set of EB-2 (the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes, a hovered linked `FeatureItem`); the `Eyebrow` cursor in the brand blue (`--brand-blue`, `#0072F5`, the azion.com blue)                                                                                                                                                                                  |
| Selected item                                       | `--bg-selected`, `--border-selected`                                                                | selected rows and options in `Table`, `MenuItem`, `DropdownMenu`, `ToggleGroup`, `Select`, `Combobox`, `Trace`; `RadioGroup` card and `Chip` borders                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Selected tab                                        | `--secondary-mask`                                                                                  | the sliding indicator in `Tabs`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Hover and press                                     | `--bg-hover`, `--bg-active`, `--bg-mask` (the Button family presses with `--bg-hover` on `::after`) | every interactive component (`--bg-mask` is the hover layer on `Button variant="outline"` and `variant="ghost"`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Surfaces                                            | `--bg-canvas`, `--bg-surface`, `--bg-surface-raised`                                                | page, cards and panels, `Avatar`, striped `Table` rows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Inverted surface                                    | `--bg-contrast`, `--text-contrast`                                                                  | `Tooltip`, `Tag variant="contrast"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Behind a modal                                      | `--bg-backdrop`                                                                                     | `Dialog`, `Drawer`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Status message                                      | `--success`, `--warning`, `--danger`, `--info` with `-border`, `-foreground`, `-mark` and `-mask`   | `Tag`, `Badge`, `Trace` spans, `Button variant="danger"`. The fill is the box, `-border` its edge, `-foreground` its icon or text. A status mark or icon that stands on the page (the `StatusIndicator` dot, the `OutcomeIcon` disc, the check and cross of a Do / Don't pair) is `-mark`; `-foreground` is near black in light, made for its pale fill, and reads as no colour on a surface. An `Alert` (and the `Tracker` error line) is a soft tint: `-mask` behind `--text-default` text, its `-border`, the icon in `-mark`; an info `Alert` is neutral (`--bg-surface-raised`, `--border-default`, icon `--info-mark`) because it stays on screen (ALERT-1). |
| Severity                                            | `--severity-critical`, `-high`, `-medium`, `-low`                                                   | the bars of `SeverityTag` only                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Links                                               | `--text-link`, `--text-link-hover`                                                                  | `Button variant="link"`, links in text                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Error text on the page                              | `--text-danger`                                                                                     | `FieldError` message, a field error in `FieldDescription`, any error sentence on a surface (red.600 in light, red.200 in dark). Not `--danger-foreground`, which is text on the `--danger` fill                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Field outline | `--border-input` (the same colour as `--border-default` in both themes) | the resting and disabled outline of `Input`, `Textarea`, `Select`, `MultiSelect`, `NumberInput`, `PasswordInput`, `OtpInput`, the date fields |
| Mark outline | `--border-mark` | a small mark with nothing written in it: an empty `Checkbox`, `RadioGroup` circle or `Switch`, and the lines of `FlowDiagram` |
| Charts                                              | `--chart-*`                                                                                         | the chart components; series, status and severity colors are not interchangeable                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

Defined but not used by any component yet: `--accent-selected`, `--severity-info`. Do not build on
them until a component does. `--accent-mask` is only the fill of a disabled switch that is on, and
`--bg-surface-overlay` a striped table row in light or a small neutral badge.

## Contrast: APCA and WCAG 2

Every colour pair passes **both** WCAG 2.1 AA (4.5:1 text, 3:1 large text, icons and UI marks) and
APCA (0.0.98G-4g, the `|Lc|` value):

| What sits on the colour                    | APCA target | Examples                                                                                                                                                        |
| ------------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Body text                                  | Lc 75       | `--text-default` on the surfaces                                                                                                                                |
| Other text (labels, captions, button text) | Lc 60       | `--text-muted`, links, `--text-danger`, every `-foreground` on its fill                                                                                         |
| Icons                                      | Lc 45       | a status icon standing on a surface in `--success-mark`, `--warning-mark`, `--danger-mark` (the Do / Don't check and cross); `-foreground` only on its own fill |
| Solid marks (dots, bars, chart series)     | Lc 30       | `--chart-series-*`, `--severity-*`, `--border-selected`, the ring                                                                                               |
| Borders and dividers                       | Lc 15       | `--border-default`, `--border-muted`, `--border-input`, `--border-mark`, `--danger-border` (also WCAG 3:1, the invalid field outline)                                            |

The theme test `packages/theme/test/apca-contrast.test.mjs` computes Lc for these pairs on
`--bg-canvas`, `--bg-surface` and `--bg-surface-raised` in light and dark, and fails a pair below
its target unless it is listed here. A new token pair, or a value change, must pass before it ships.

Exceptions (the one list; `accepted` means the owner chose the look, `open` waits for a decision):

| Pair                                      | Theme       | Lc   | Status   | Reason                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------- | ----------- | ---- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--primary-foreground` on `--primary`     | light, dark | 46.6 | accepted | The black label on the logo orange `#F3652B` matches the logo (2026-11-14). WCAG 6.71:1 passes.                                                                                                                                                                                                                                                                                                    |
| `--border-default` on the surfaces | dark | 0 | accepted | Dark dividers keep the original `#2B2B2B` look (2026-11-16). |
| `--border-input` on the surfaces | dark | 0 | accepted | A field draws the outline of the buttons and cards beside it (owner decision A9-BRD-1, 2026-12-22). Its text, icon and label identify it; an empty mark keeps `--border-mark` `#535353`. |
| `--border-muted` on the surfaces          | dark        | 0    | accepted | Dark muted dividers keep the original `#242424` look (2026-11-16).                                                                                                                                                                                                                                                                                                                                 |
| `--border-muted` on `--bg-canvas`         | light       | 13.3 | accepted | Light muted divider on the page canvas, target Lc 15: kept as is (owner decision 2026-11-16).                                                                                                                                                                                                                                                                                                      |
| `--text-muted` on `--bg-surface-raised`   | dark        | 59.9 | accepted | Dark muted text in menus and popovers, target Lc 60: kept as is (owner decision 2026-11-16).                                                                                                                                                                                                                                                                                                       |
| `--border-mark` on `--bg-surface-raised` | dark | 14.6 | accepted | Dark mark outline inside a raised panel, target Lc 15: kept as is (owner decision 2026-11-16). |
| `--primary` as brand text                 | light       | —    | accepted | The logo orange `#F3652B` as text on the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes and a hovered linked `FeatureItem`, the earlier look: WCAG about 2.9–3.1:1 in light, 6.3:1 in dark (owner decision EB-2, 2026-12-10). Only the selectors in `a11y-accepted.json`. |

Do not "fix" an accepted pair; do not add a pair to this list without the design owner's decision.

## Chart palettes

Azion UI ships **one** chart palette: the values of the `--chart-*` tokens. There are no alternate
palettes in `@aziontech/theme`. An app that offers other palettes (the console API's palette picker)
sets these variables on the dashboard's root element, and every chart inside re-colours:

| A palette may set                                                                                                 | A palette never sets                                                                                   |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `--chart-series-1` … `--chart-series-8`                                                                           | `--chart-series-other` (the grey a ninth series folds into)                                            |
| `--chart-sequential-1` (lowest) … `--chart-sequential-7`                                                          | `--chart-status-*` and `--severity-*` (they mean a state)                                              |
| `--chart-diverging-negative` (`-2`, `-3`), `--chart-diverging-neutral`, `--chart-diverging-positive` (`-3`, `-2`) | `--chart-grid`, `--chart-axis`, `--chart-label`, `--chart-crosshair`, `--chart-tooltip-*` (the chrome) |

- **Gridlines are half a border.** `--chart-grid` (the lines behind the marks) sits halfway, in
  perceived lightness, between `--border-default` and `--bg-surface`: it keeps half the border's
  contrast, so the card edge reads before the grid and the grid never competes with the data. Light
  `#E5E5E5`, dark `#1A1A1A`. The axis baseline stays `--chart-axis`, at full border strength. The
  value is a primitive step, never `color-mix()` or an opacity: tokens resolve to a plain colour so
  canvas charts and the contrast tests can read them. If `--border-default` or `--bg-surface`
  changes, pick the new halfway step; `chart-role.test.mjs` fails until you do.
- **Both themes.** A palette supplies a light and a dark value for every variable it sets (set the
  dark values under `[data-theme='dark']`); a half palette breaks the theme switch.
- **Same checks as the default.** Every series value clears 3:1 (WCAG) and Lc 30 (APCA) on
  `--bg-surface`, `--bg-canvas` and `--chart-tooltip-bg` in its theme, the eight series are eight
  distinct colours, and a series keeps its hue family across the theme switch. These are the checks
  `packages/theme/test/chart-role.test.mjs` and `apca-contrast.test.mjs` run on the default.
- **Diverging runs in three or seven steps.** Three: `--chart-diverging-negative`, `-neutral`,
  `-positive`. Seven, from the negative end to the positive end: `-negative`, `-negative-2`,
  `-negative-3`, `-neutral`, `-positive-3`, `-positive-2`, `-positive`. The intermediate steps keep
  the end's hue and lose chroma toward the neutral; every coloured step clears 3:1 and Lc 30 on the
  chart surfaces, and neighbours stay at least 0.05 apart in OKLab (`chart-role.test.mjs`). A palette
  that sets the diverging variables sets all seven.
- **Eight series, then Other.** A palette has at most eight series; a chart with more folds the
  rest into `--chart-series-other`. A palette never adds `--chart-series-9`.
- **Where.** On your own root element, or on an Azion UI tag as a static `style`, an object-literal
  `:style` or `[--chart-series-1:…]` classes; `azion-ui/no-style-override` allows exactly these
  variables (`CHART_PALETTE_VARIABLES` in `@aziontech/ui/eslint-plugin`) and nothing else.

## One border for every box

Every box draws the same border: `--border-default`, 1px (`border`, the same width as
`--border-width-default`). That holds for a button, a text field, a select, a date picker, a card, a
table and a code block, so no screen shows two greys or two widths. `--border-input` is the name a
field uses for the same colour.

- `--border-muted` only rules dividers inside a box (`border-b`, `border-t`), never the box itself.
- `--border-mark` is brighter in dark and only outlines an empty checkbox, radio or switch, where
  the outline is all there is to see.
- A colour with a meaning stays: `--border-selected` for a picked card, `--danger-border` for an
  invalid field, `--border-strong` on hover.

A header language switch is `LanguageSelect variant="ghost"`, and a switcher of any other kind in a
row of buttons is `Select variant="ghost"`. An `InputGroup` frames a text field: a picker, a value or
icon buttons without one sit in a plain row instead (`azion-ui/require-input-group-field`).

- **Do:** a search field, a `Select` and outline icon buttons, all in `--border-default`.
- **Don't:** a card framed in `--border-muted` beside a field, or a field outlined in `--border-mark`.

The styled visual suite checks it on every docs page, example and block (`row-outlines.spec.ts`).

## One height scale for every device

A height belongs to the **kind** of element, never to the place it sits in. Each kind has its steps,
and the step changes on touch by itself, so a screen never writes a pixel height or a
`pointer-coarse:` height:

| What it is | Step | Mouse | Touch | How to write it |
| --- | --- | --- | --- | --- |
| **Control**: button, icon button, field, select, picker, toggle group, pagination | small, medium, large | 28, 32 or 40 px | 28, 32 or 40 px, hit area 44 px | the `size` prop; `h-(--height-control-md)` in a new control |
| **Row**: menu, list, tree and navigation row, tab, accordion header | sm, md, lg | 24, 32 or 40 px | grows to 44 px | `min-h-(--height-row-md)` |
| **Row with a second line of text** | xl | always 56 px | the same | `min-h-(--height-row-xl)` |
| **Table row** | compact, default | 36 or 48 px | 44 or 48 px | the `density` prop; `min-h-(--height-cell-md)` |
| **Bar over code or a window**: tabs, file name, code toolbar | `bar-sm` | 40 px high | grows to 48 px | `class="bar-sm …"` |
| **Bar inside a card or a panel**: toolbar, filters, results header | `bar-md` | always 48 px | the same | `class="bar-md …"` |
| **Header** of a page, card, dialog, drawer or sidebar, and a card footer | `bar-lg` | always 56 px | the same | `class="bar-lg …"` |
| **Footer** of a dialog, drawer or panel, with large buttons | `bar-xl` | always 72 px | the same | `class="bar-xl …"` |

- `bar-*` sets the minimum height and the block padding together, its border included, so a bar with
  one row of controls is always exactly on its step. Text on a second line makes it grow.
- Controls side by side in one row take the same `size`.
- A bar with smaller or taller controls than usual sets `[--bar-content:var(--height-control-sm)]`.
- A height off the scale is right only for a picture: a chart, a logo, a map, a skeleton of one.

- **Do:** `<div class="bar-md flex items-center border-b border-(--border-default) px-(--spacing-md)">`.
- **Don't:** `<div class="flex min-h-12 items-center border-b py-(--spacing-xs)">` (it renders 49px), or a `size="large"` select between `size="medium"` buttons.

`azion-ui/consistent-box-scale` fails a hand-written height and a second border colour in any app,
and the styled visual suite measures the rendered boxes (`box-heights.ts`, `toolbar-heights.spec.ts`).

## Use a variant only when the component has it

A token pair is not a variant. `--accent` and `--accent-foreground` exist, but `Button` has no accent
kind, so there is no accent button: an "Upgrade" or "New" call to action is `Button variant="primary"`
or `variant="secondary"`. Before you draw or build a variant, check that the component lists it in its
`variant` or `severity` union in `catalog.json` (or the MCP `get_component`). If it is not there, use
one that is.

- No `--accent` fill on a button, link or call to action.
- No `--accent` or `--primary` for a selected row, item or option: that is `--bg-selected`.
- No status colors (`--success`, `--danger`, …) to tell categories apart: they mean a state.
- No `--severity-*` outside a severity scale.

## Example

### Do

```html summary-card.vue
<div class="bg-(--bg-surface) text-(--text-default) p-(--spacing-md) rounded-(--shape-card)">
  ...
</div>
```

### Don't

```html summary-card.vue
<div class="bg-[#161616] text-white p-[13px] m-[0px] rounded-md">...</div>
```
