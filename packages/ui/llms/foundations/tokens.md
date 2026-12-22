# Design tokens

> Every visual decision comes from a token: the token groups, what to use and what lint blocks.

## 1. Foundations — design tokens

**Every visual decision comes from a token.** Raw values are blocked; the token is always the answer, and using it is what makes light/dark theming work for free.

| Foundation | ✅ Use | ❌ Never |
| --- | --- | --- |
| Color | `var(--primary)` · `var(--bg-surface)` · `var(--text-default)` · `var(--border-default)` · feedback `--success/--warning/--danger/--info` (+ `-contrast`/`-border`) | `#f3652b` · `rgb(…)` · `hsl(…)` · Tailwind palette (`text-blue-600`, `bg-gray-500`) |
| Typography | generated classes — `text-heading-md`, `text-body-sm`, `text-button-lg`, `text-label-md`, `text-overline-md` (font + size + line-height + tracking bundled) | `text-sm` · `leading-*` · `tracking-*` · `font-family` · `text-[length:…]` |
| Spacing | the semantic scale `var(--spacing-2xs…2xl)` — `p-(--spacing-md)`, `gap-(--spacing-sm)` | the primitive numeric scale (`--spacing-1…-96`) · `p-4` when a token applies · `p-[13px]` |
| Shape | `rounded-(--shape-button)` · `--shape-card` · `--shape-control` · `rounded-[inherit]` for pseudo-elements | `rounded-lg` · numeric radii |
| Shadow | `shadow-(--shadow-md)` | bare `shadow-md` · hex/rgb elevation · legacy `--card-shadow` |
| Motion | catalogued `animate-*` utilities + `transition-*` with token durations; **every** motion class pairs with `motion-reduce:` | local `@keyframes` · `animate-[…]` / `duration-[…]` arbitrary values · animation libraries |

If a design needs a color/size that has no token, that is a **theme gap**: record it and propose the token, never inline the raw value "until the theme catches up".

**Enforced by:** `validate-tokens` (write-time + the CI ratchet) · `azion-ui/no-hardcoded-color` + the stylelint config (consumer lint).

---

## The rule

The design system ships tokens. Use them. Never hardcode a raw color or an off-scale value.

## Do

- Use CSS variables from `@aziontech/theme` for color: `var(--primary)`, `var(--bg-surface)`, `var(--text-default)`, `var(--border-default)`, and the other semantic tokens.
- Use one orange, the logo orange `#F3652B`, and not as a text colour outside the brand-text set below: it misses WCAG AA as text on light surfaces. It is `var(--primary)`: a fill behind `--primary-foreground` text (the button, `Tag variant="primary"`), or a bar, underline, glyph or glow beside text in `--text-default`. The brand-text exceptions are set in the logo orange as text, with no bar or underline: the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes and a hovered linked `FeatureItem`. The Eyebrow's `//` prefix stays the text colour; no other text takes the orange. A glow starts from `--primary` and fades to transparent, never to a lighter or darker orange.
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

Every semantic token ships with its value and a one-line purpose: a colour has a light and a dark value, a length or type class has a base value and the breakpoints it steps to. Ask the MCP `list_tokens` (a group such as `bg` or `chart`, or one name such as `--bg-surface`), or read `values` in `catalog/tokens.json` or `llms/foundations/tokens.md`. Pick a token by its purpose, never by its value: two tokens can share a value today and part tomorrow.

## Design intent

The rules behind the groups, which no single token's purpose states:

- **Surfaces stack in one order.** `--bg-canvas` is the page, `--bg-surface` sits on it (cards, panels, tables) and `--bg-surface-raised` floats above a surface (menus, popovers, the chart tooltip). A raised layer also takes a shadow through its variable, `shadow-(--shadow-md)`, never Tailwind's `shadow-md`: the dark theme redefines every step.
- **Placeholders are translucent.** A loading placeholder uses `--bg-placeholder` and its sweep `--bg-placeholder-highlight`, never an opaque surface token: the translucent fill reads on every surface, an opaque one only on the surface it was picked against.
- **Two rhythm steps.** `--layout-section-gap` between the sections of a parent, `--layout-group-gap` between the parts of one section; tighter `--spacing-*` steps only inside one unit. The `--spacing-*` scale grows by breakpoint on its own, so never restate it per breakpoint.
- **Radius by role.** `--shape-card` for cards, panels and dialogs, `--shape-button` for buttons, `--shape-control` for fields and chips, `--shape-cell` for tiny grid cells (a contribution-graph square), `--shape-flat` for a surface that meets an edge.
- **Type by role.** A text class carries family, size, line height and tracking, and steps up by breakpoint (the headings and big numbers): choose the class for the job and never add a size, `leading-*` or `tracking-*` beside it.
- **Every colour token is a plain colour.** No token is an opacity or a `color-mix()` of another, so canvas charts and contrast checks can read it; never fake a lighter step with `opacity`.

## Which color token does which job

On its own page: [tokens/which-color-token-does-which-job.md](tokens/which-color-token-does-which-job.md).

## Contrast: APCA and WCAG 2

On its own page: [tokens/contrast-apca-and-wcag-2.md](tokens/contrast-apca-and-wcag-2.md).

## Chart palettes

On its own page: [tokens/chart-palettes.md](tokens/chart-palettes.md).

## One border for every box

Every box draws the same border: `--border-default`, 1px (`border`, the same width as `--border-width-default`). That holds for a button, a text field, a select, a date picker, a card, a table and a code block, so no screen shows two greys or two widths. `--border-input` is the name a field uses for the same colour.

- `--border-muted` only rules dividers inside a box (`border-b`, `border-t`), never the box itself.
- `--border-mark` is brighter in dark and only outlines an empty checkbox, radio or switch, where the outline is all there is to see.
- A colour with a meaning stays: `--border-selected` for a picked card, `--danger-border` for an invalid field, `--border-strong` on hover.

A header language switch is `LanguageSelect variant="ghost"`, and a switcher of any other kind in a row of buttons is `Select variant="ghost"`. An `InputGroup` frames a text field: a picker, a value or icon buttons without one sit in a plain row instead (`azion-ui/require-input-group-field`).

- **Do:** a search field, a `Select` and outline icon buttons, all in `--border-default`.
- **Don't:** a card framed in `--border-muted` beside a field, or a field outlined in `--border-mark`.

The styled visual suite checks it on every docs page, example and block (`row-outlines.spec.ts`).

## One height per toolbar row

Controls side by side in one toolbar row are the same height, border included: give them all the same `size` (`medium` is 32px for a button, an input, a select and a date picker). Never mix sizes in one row, and never stretch one control with a class.

- **Do:** a filter field, a `DateRangePicker` and outline icon buttons, all `size="medium"`.
- **Don't:** a `size="large"` select between `size="medium"` buttons, or an `h-9` on one control.

The styled visual suite checks it on every docs page, example and block (`toolbar-heights.spec.ts`).

## Use a variant only when the component has it

A token pair is not a variant. `--accent` and `--accent-foreground` exist, but `Button` has no accent kind, so there is no accent button: an "Upgrade" or "New" call to action is `Button variant="primary"` or `variant="secondary"`. Before you draw or build a variant, check that the component lists it in its `variant` or `severity` union in `catalog.json` (or the MCP `get_component`). If it is not there, use one that is.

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

## Token groups

805 CSS custom properties from `@aziontech/theme`, grouped by their first segment. The MCP tool `list_tokens` returns the same list.

One page per group:

## Semantic tokens

209 semantic tokens with their value and a one-line purpose: pick a token by its purpose, never by its value. `catalog/tokens.json` holds the same export under `values`, and the MCP tool `list_tokens` returns it per group or per token.

On its own page: [tokens/semantic-tokens.md](tokens/semantic-tokens.md). It covers: Colours (light and dark); Spacing, layout, shape and layers; Utilities.
