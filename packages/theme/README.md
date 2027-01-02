# @aziontech/theme

Azion's design-token system, compiled into a single **Tailwind CSS v4** stylesheet: primitive palettes, brand colors, light/dark semantic tokens, the full text-style scale, motion utilities and `@keyframes`, and the `@font-face` set — plus the raw token data as importable JavaScript and as Design Tokens files for other tools.

The package ships one prebuilt artifact (`dist/globals.css`) and four small JS entry points. There is no Tailwind preset, plugin, or `tailwind.config.js` step — v4 reads the `@theme` / `@utility` definitions directly from the imported CSS.

## Installation

```bash
npm install @aziontech/theme
# or
pnpm add @aziontech/theme
# or
yarn add @aziontech/theme
```

Tailwind CSS v4 must be present in the consuming build — the stylesheet begins with `@import "tailwindcss"`.

## Quick start

### 1. Import the stylesheet

In your app's root CSS:

```css
@import '@aziontech/theme';
@import '@aziontech/theme/fonts.css';
```

or from JavaScript (Vite and friends):

```javascript
import '@aziontech/theme'
import '@aziontech/theme/fonts.css'
```

`@aziontech/theme/fonts.css` holds the `@font-face` declarations for the Azion type system: Rubik
(the sans), Roboto Mono (code) and Noto Sans Arabic (Arabic script only). The woff2 files ship inside
the package (`fonts/`, each family with its SIL Open Font License), so your bundler copies them next
to your app and nothing loads from another host. Rubik and Roboto Mono are variable fonts subset to
Latin and Latin Extended; each face carries a `unicode-range`, so a page downloads only the files its
text needs. Rubik's ranges list exactly the characters its files draw; anything else (arrows, ‰, ′,
most of Latin Extended-B) goes to `Rubik Fallback`, a local Arial-class face tuned to Rubik's width
and line box at each weight from 300 to 900. Leave the import out when your app hosts its own font files; the font stacks then fall
back to your faces or the system ones.

The display stack starts with Proto Mono, a commercial typeface the package cannot redistribute. An
app licensed for it declares its own `@font-face` for `'Proto Mono'`; every other app gets Roboto
Mono, the next face in the stack.

The main import provides:

- every primitive CSS variable (colors, spacing, shape, typography, effects, breakpoints);
- the semantic light/dark variables (`--primary`, `--text-default`, `--bg-surface`…);
- text-style utilities (`text-heading-2xl`, `text-big-number-md`, …) with responsive sizes;
- animation utilities and their `@keyframes` (consumers pair every motion class with a `motion-reduce:` fallback).
- interaction utilities: `focus-ring`, `focus-ring-offset`, `focus-ring-inset` (the keyboard focus ring in `--ring-color`), `tap-label` (the 24px hit area, 44px on touch, of the words beside a checkbox or a radio) and `popup-enter` / `popup-leave` (a popup panel's open and close motion, off under reduced motion), each compiled from the class list it stands for.

### 2. Switch themes

With no theme pinned, the page follows the device: light tokens by default, dark tokens while
`prefers-color-scheme: dark` matches. This is CSS alone, so there is no flash of the wrong theme and no
script. Pin a theme with one attribute on `<html>`:

```html
<html data-theme="light">
  <!-- always light, whatever the device says -->
</html>
<html data-theme="dark">
  <!-- always dark -->
</html>
<html data-theme="system">
  <!-- follow the device (same as no attribute) -->
</html>
```

Dark mode also activates on the `dark` class (the hook Tailwind's `dark:` variant knows):

```html
<body class="dark"></body>
```

```javascript
// Toggle at runtime
document.documentElement.dataset.theme = 'dark' // or 'light'
```

Light-mode selectors: `:root`, `[data-theme='light']` (the last one pins light).
Dark-mode selectors: `[data-theme='dark']`, `.dark`, and, on a dark device,
`:root` without a light pin and `[data-theme='system']`.

Each theme also sets `color-scheme`, so native scrollbars and form controls match, and Tailwind's
`dark:` variant follows the same rules. In a Vue app, `useColorMode()` from
`@aziontech/ui/use-color-mode` stores the choice (`system` by default) and drives a
`ThemeSwitcher`.

Derived tokens reference their source (`--border-selected: var(--primary)`), so overriding `--primary`
rebrands them too.

## Exports

The entire public surface, from `package.json#exports`:

| Path                              | What it is                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `@aziontech/theme`                | the compiled stylesheet (`dist/globals.css`)                                                            |
| `@aziontech/theme/fonts.css`      | the `@font-face` declarations (`dist/fonts.css`), optional                                              |
| `@aziontech/theme/colors`         | color primitives: `primitives`, `brandPrimitives`                                                       |
| `@aziontech/theme/animations`     | motion primitives: `animate`, `curve`, `duration`, `useWhen`                                            |
| `@aziontech/theme/brand-palette`  | brand data for slides and print: `brandColors`, `brandCombinations`, `brandLogoInks`, `brandLogoRules`  |
| `@aziontech/theme/typography`     | `typography` — font-size/line-height/weight bundles per text style                                      |
| `@aziontech/theme/layout`         | `layout`, `layoutUtilities` — the page layout tokens and utilities                                      |
| `@aziontech/theme/theme-colors`   | semantic compiler: `compileThemeVars`, `compileThemeCss`, `injectThemeCss`                              |
| `@aziontech/theme/contrast-pairs` | the documented colour pairs and their APCA targets: `CONTRAST_PAIRS`, `CONTRAST_TARGETS`, `previewPair` |
| `@aziontech/theme/token-purpose`  | `tokenPurpose` — one sentence per semantic token on what it is for                                      |
| `@aziontech/theme/tokens/*`       | the tokens in the Design Tokens format, for Figma, Style Dictionary and other tools                     |
| `@aziontech/theme/package.json`   | the package manifest, so a tool can find the package root                                               |

## JavaScript token access

### Color primitives

```javascript
import { primitives, brandPrimitives } from '@aziontech/theme/colors'

primitives.orange[500] // '#F3652B' — primary brand
primitives.blue[500] // '#0072F5' — accent
primitives.violet[500] // '#8A84EC' — brand.accent palette
primitives.gray[900] // '#141414'

brandPrimitives.primary[500] // '#F3652B'
brandPrimitives.absolute.white // '#FFFFFF'
```

Available palettes: `base`, `blue`, `gray`, `indigo`, `slate`, `orange`, `violet`, `yellow`, `green`, `red` — plus the `brand` and `alpha` groups, and `chart`: the light and dark tone of each series hue that no palette step holds. `chart` resolves only through the `--chart-series-*` roles and ships no `--color-chart-*` variable.

### Brand palette (slides and print)

```javascript
import { brandColors, brandCombinations, brandLogoInks } from '@aziontech/theme/brand-palette'

brandColors.find((color) => color.id === 'orange-700')
// { label: 'Deep orange', hex: '#CB4D17', rgb: [203, 77, 23], cmyk: [0, 62, 97, 20], pantone: 'Pantone 7579 C', … }
```

The wider palette of the Azion Brand Book: grays, the deep orange, lavender and the blacks, with RGB,
CMYK and Pantone values, the color pairings that keep contrast, and the three logo inks (orange,
dark `#1E1E1E`, light `#F2F2F2`). It is data for slides, documents, print and the Brand pages, not
theme tokens: none of these values is a CSS variable, and only the logo orange is in the product
theme (`--primary`). Interface code uses the semantic variables; a test fails when a component,
block or example imports this module.

### Motion primitives

```javascript
import { curve, duration, animate } from '@aziontech/theme/animations'

curve['productive-exit'] // easing cubic-bezier
duration['fast-02'] // ms value
animate.shimmer // keyframe-backed animation definition
```

### Text styles

```javascript
import { typography } from '@aziontech/theme/typography'

typography['text-heading-2xl']
// { fontSize: { _: '1.875rem', sm: '3rem', md: '3.5rem' }, lineHeight: 1.25, fontWeight: 400 }
```

Responsive `fontSize` keys (`_`, `sm`, `md`, …) become `@media (min-width: …)` overrides in the compiled utilities.

### Semantic variables as JS (Node / build steps / runtime)

```javascript
import { compileThemeVars, compileThemeCss, injectThemeCss } from '@aziontech/theme/theme-colors'

compileThemeVars()
// → { light: { '--primary': '#F3652B', '--text-default': '#141414', … }, dark: { … } }

compileThemeCss()
// → ':root, [data-theme=light] { … }\n\n[data-theme=dark], .dark { … }'

injectThemeCss() // appends a <style data-azion-theme> element to <head>
```

Only useful when you can't precompile — production usage should prefer the static stylesheet.

## Design Tokens files

The theme also ships its tokens in the [Design Tokens format](https://www.designtokens.org/tr/2025.10/format/)
(DTCG, version 2025.10), so a design tool, a native app or a token pipeline reads the same values as
the stylesheet. An app that uses the components needs only the stylesheet.

| File                                          | What it holds                                                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@aziontech/theme/tokens/base.tokens.json`    | what light and dark share: palettes, spacing, sizes, corners, type, layers and motion                                                             |
| `@aziontech/theme/tokens/light.tokens.json`   | the light colors and shadows                                                                                                                      |
| `@aziontech/theme/tokens/dark.tokens.json`    | the dark colors and shadows, under the same names                                                                                                 |
| `@aziontech/theme/tokens/azion.resolver.json` | how the files combine per theme, window width and pointer, in the format's [resolver](https://www.designtokens.org/tr/2025.10/resolver/) document |

- **With a tool that reads resolvers:** give it `azion.resolver.json` and pick `theme` (`light` or
  `dark`), `viewport` (`base`, `sm`, `md`, `lg`, `xl`, `2xl`) and `pointer` (`fine` or `coarse`). Each
  one has a default, so no input is required.
- **With any other tool:** load `base.tokens.json`, then `light.tokens.json` or `dark.tokens.json` over
  it. The theme colors point at the palette in the base file.

A token is named after its CSS variable or text class: `{background.bg-canvas}` is `--bg-canvas` and
`{typography.text-body-md}` is the class `text-body-md`. The files leave out what the format cannot
express: the animations with keyframes, the utility classes, `--aspect-video`, `--tracking-tighter`,
and the two text styles that take their size from the text around them (`text-link`,
`text-big-number-unit`). Letter spacing set in `em` is written in `rem` for the style's own size.

The files are generated from the same source as the stylesheet. Never edit them.

## CSS variables

The semantic layer flips automatically between modes:

```css
:root,
[data-theme='light'] {
  --primary: #f3652b;
  --text-default: #141414;
  /* … */
}

[data-theme='dark'],
.dark {
  --text-default: #fafafa;
  /* … */
}
```

Use them directly:

```css
.custom-component {
  color: var(--text-default);
  border-color: var(--primary);
}
```

Utility equivalents are generated in the same stylesheet (e.g. `@utility text-default`), so `class="text-default"` works wherever Tailwind runs.

### Contrast

Every documented colour pair passes WCAG 2.2 AA and APCA (0.0.98G-4g): Lc 75 for body text, Lc 60
for other text, Lc 45 for icons, Lc 30 for solid marks and Lc 15 for borders. `test/apca-contrast.test.mjs`
checks the pairs in both themes; the accepted exceptions and their reasons are listed in the consumer
rule `rules/azion-ui-tokens.md` (§ "Contrast: APCA and WCAG 2").

### Chart palettes

The theme ships one chart palette, the values of the `--chart-*` tokens; it ships no alternates.
An app that offers other palettes (the Azion console API does) sets only these variables on a
dashboard root, with a light and a dark value each: `--chart-series-1`…`--chart-series-8`,
`--chart-sequential-1`…`--chart-sequential-7` and `--chart-diverging-negative` / `-negative-2` /
`-negative-3` / `-neutral` / `-positive-3` / `-positive-2` / `-positive`. Status, severity, Other, grid, axis, label, crosshair and tooltip variables are fixed.
Every value must pass the checks `test/chart-role.test.mjs` and `test/apca-contrast.test.mjs` run on the default (3:1 and APCA Lc 30
on the chart surfaces, eight distinct series, the same hue family in both themes); a ninth series
folds into `--chart-series-other`. The full contract is in `rules/azion-ui-tokens.md` § "Chart palettes".

### Variables removed in 6.0

Nothing in Azion UI read these, so 6.0 removes them. Replace any use in your own CSS:

| Removed                                                                                                                              | Use instead                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--surface-0` … `--surface-950` (18 variables)                                                                                       | a semantic role (`--bg-canvas`, `--bg-surface`, `--border-default`, `--text-muted`…), or `--color-gray-<step>` for a fixed step                                              |
| `--color-surface-0` … `--color-surface-950` (12)                                                                                     | the same step of `--color-gray-*` (identical values; `--color-surface-0` is `--color-base-white`); the `surface-*` utilities go too                                          |
| `--height-2` … `--height-96` (28 variables)                                                                                          | the Tailwind `h-<n>` utilities, or `calc(var(--spacing) * <n>)`                                                                                                              |
| `--width-3xs` … `--width-7xl` (13 variables)                                                                                         | `--container-3xs` … `--container-7xl` (same values)                                                                                                                          |
| `--z-input-popup`                                                                                                                    | `--z-control-overlay`                                                                                                                                                        |
| `--line-height-3` … `--line-height-10`, `--line-height-none`                                                                         | the `--leading-*` scale, or a length (`--code-editor-line-height` is now `1.25rem`)                                                                                          |
| `--container-px`, `--container-py`, `--container-max-width` and the `.px-container`, `.py-container`, `.max-container-width` helpers | `--layout-boundary-inline`, `--layout-section-gap`, `--layout-measure` and the `layout-column*` utilities                                                                    |
| `.azion.azion-light` / `.azion.azion-dark` theme classes                                                                             | `data-theme="light"` / `data-theme="dark"` on `<html>` (`.dark` still turns dark mode on)                                                                                    |
| `animate-slide-down`, `animate-highlight-fade`, `animate-ping`, `animate-bounce` and `animate-pulse`                                 | `Accordion` for a disclosure, `transition-colors` for a changed row, `animate-ping-settle` to draw the eye, `animate-status-pulse` for a live status, `Skeleton` for loading |
| `textsData` (`@aziontech/theme/texts`), `layoutsData` / `layoutsUtilities` (`@aziontech/theme/layouts`)                              | `typography` (`@aziontech/theme/typography`), `layout` / `layoutUtilities` (`@aziontech/theme/layout`)                                                                       |

### Variables renamed in 6.0

Same values, new names. `npx @aziontech/ui migrate v6` rewrites them in `.vue`, `.css`, `.ts` and `.js` files:

| Old                                                                                | New                                                                                                                 |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `--primary-contrast`, `--secondary-contrast`, `--accent-contrast`                  | `--primary-foreground`, `--secondary-foreground`, `--accent-foreground`                                             |
| `--success-contrast`, `--warning-contrast`, `--danger-contrast`, `--info-contrast` | `--success-foreground`, `--warning-foreground`, `--danger-foreground`, `--info-foreground`                          |
| `--spacing-xxs`, `--spacing-xxl`                                                   | `--spacing-2xs`, `--spacing-2xl`                                                                                    |
| `text-heading-xxs`, `text-body-xxs` (and their `--text-*-xxs-*` parts)             | `text-heading-2xs`, `text-body-2xs`                                                                                 |
| `--code-sintax-*`                                                                  | `--code-syntax-*`                                                                                                   |
| `--border-0` … `--border-4` (widths)                                               | `--border-width-0` … `--border-width-4`                                                                             |
| `--shape-elements`                                                                 | `--shape-control`                                                                                                   |
| `--z-input-field`, `--z-input-overlay`                                             | `--z-control`, `--z-control-overlay`                                                                                |
| `animate-slide-in-left` / `-out-left`, `animate-slide-in-right` / `-out-right`     | `animate-slide-in-start` / `-out-start`, `animate-slide-in-end` / `-out-end` (they flip in right-to-left pages)     |
| `--text-primary` (a lighter orange in dark, a darker one in light)                 | `--text-default`: the logo orange is never a text colour; mark brand text with a `--primary` bar, underline or fill |
| `surfacePrimitives` (from `@aziontech/theme/colors`)                               | `primitives.gray`                                                                                                   |

`--bg-contrast` and `--text-contrast` keep their names: they are the inverted surface and its text, not a fill colour's text pair.

The `--illustration-*` roles stay.

## Breakpoints and container sizes

Two scales answer two different questions. Both ship in `dist/globals.css` and Tailwind v4 reads
them directly.

**Viewport breakpoints** (`sm:`, `md:` … and `max-sm:`, `max-md:` …) say how big the **window** is.
Use them only for what belongs to the window: the app shell (sidebar or navigation drawer), dialogs
and drawers turning into sheets, the page boundary.

| Variant | Token              | Width   | What changes there                                                                |
| ------- | ------------------ | ------- | --------------------------------------------------------------------------------- |
| `sm`    | `--breakpoint-sm`  | 640 px  | Below it: phones. Dialogs and drawers are full-height, full-width sheets.         |
| `md`    | `--breakpoint-md`  | 768 px  | Below it: dialogs and drawers are bottom sheets; the console sidebar is a drawer. |
| `lg`    | `--breakpoint-lg`  | 1024 px | Tablets in landscape and small laptops.                                           |
| `xl`    | `--breakpoint-xl`  | 1280 px | Laptops: the site header shows its navigation inline.                             |
| `2xl`   | `--breakpoint-2xl` | 1536 px | Desktops.                                                                         |

Wider screens (1920, 2560 px) add margin, not line length: every page column is capped by a
`--layout-measure*` token (the widest is `--container-7xl`, 1620 px) through the `layout-column*`
utilities.

**Container sizes** (`@container`, then `@sm:`, `@md:` … and `@max-sm:` …) say how big the
**component's own box** is. A table in a drawer, a header in a split view, a field in a card lay out
for that box, not for the window. The variants read the same `--container-*` scale used for widths:
the theme declares the scale in `@theme`, which replaces Tailwind's default container scale (where
`@md` would be 448 px and `@2xl` 672 px), so `@md:` means "my container is at least 472 px" and
`@2xl:` 752 px. Write the variant, never a raw `@min-[47rem]:` for a size the scale already has.
`test/standards/container-scale.test.mjs` in `@aziontech/ui` compiles every variant against
this stylesheet and fails if one drifts from the table below.

| Variant | Token             | Width  | Variant | Token             | Width   |
| ------- | ----------------- | ------ | ------- | ----------------- | ------- |
| `@3xs`  | `--container-3xs` | 256 px | `@2xl`  | `--container-2xl` | 752 px  |
| `@2xs`  | `--container-2xs` | 300 px | `@3xl`  | `--container-3xl` | 876 px  |
| `@xs`   | `--container-xs`  | 348 px | `@4xl`  | `--container-4xl` | 1024 px |
| `@sm`   | `--container-sm`  | 408 px | `@5xl`  | `--container-5xl` | 1192 px |
| `@md`   | `--container-md`  | 472 px | `@6xl`  | `--container-6xl` | 1388 px |
| `@lg`   | `--container-lg`  | 552 px | `@7xl`  | `--container-7xl` | 1620 px |
| `@xl`   | `--container-xl`  | 644 px |         |                   |         |

Name a container when a nested one could answer first: `@container/card` on the box, then
`@md/card:grid-cols-2` inside. Only put `@container` on a box whose width comes from its parent
(a block, a grid track, a `flex-1` item): inline-size containment gives the box no intrinsic width,
so a shrink-to-fit box (`inline-flex`, `w-fit`, an absolutely positioned popover) collapses.

**Touch and pointer.** Interactive targets are at least 24 × 24 px everywhere and 44 × 44 px on a
coarse pointer: grow the hit area with `pointer-coarse:` (built into Tailwind v4.1+) rather than the
drawn size where the drawn size is part of a dense layout. Tailwind v4 already limits `hover:` to
`@media (hover: hover)`; anything revealed on hover must also be revealed on focus and under
`[@media(hover:none)]:`, so no affordance is hover-only.

## Token resolution

Tokens use a reference system for maintainability:

```javascript
// Define token reference
const textColor = tokenRef('primitives.gray.900')

// The compilers (scripts/lib/primitives.mjs, src/tokens/theme-colors.js)
// resolve refs to literal values at build time — and throw, listing every
// miss, if a ref does not resolve.
compileThemeVars()
// Output: { light: { '--text-default': '#141414', … }, dark: { … } }
```

The full reference — supported `tokenRef` prefixes, the build pipeline, how to add a token — lives in `packages/theme/src/tokens/README.md` in the [repository](https://github.com/aziontech/webkit).

## Development

```bash
pnpm build:tokens # node scripts/build-tokens.mjs → dist/globals.{css,scss} and dist/tokens/
pnpm build:types    # vue-tsc --declaration (emit .d.ts next to sources)
pnpm format       # oxfmt over scripts/, src/ and test/
pnpm pack:dry     # inspect the tarball contents
```

`dist/` is committed, and `prepack` reruns `build:tokens` + `build:types` — every publish rebuilds the artifact from source, so a stale or hand-edited `dist/` can never ship.

### Project structure

```
packages/theme/
├── scripts/
│   ├── build-tokens.mjs         # main entrypoint: emits dist/
│   └── lib/
│       ├── design-tokens.mjs    # the Design Tokens files in dist/tokens/
│       ├── primitives.mjs       # flattens the primitive scales into CSS variables
│       └── zero-unit.mjs        # the zero-length assertion the build runs
├── src/
│   └── tokens/
│       ├── primitives/          # raw scales: colors (brand/alpha), typography, shape, effects, animations, …
│       ├── semantic/            # one file per family: primary, background, text, border, spacing, typography, z-index, …
│       ├── token-ref.js         # tokenRef + isTokenRef + assertResolvedRefs
│       ├── theme-colors.js      # light/dark compiler, exported as ./theme-colors
│       └── README.md            # in-depth token documentation
├── dist/globals.css             # the shipped stylesheet (committed; rebuilt on publish)
└── package.json
```

## Browser support

Modern evergreen browsers with CSS custom-properties support (Chrome, Firefox, Safari, Edge).

## Versioning

This package follows [Semantic Versioning](https://semver.org/). Versions are managed by [release-please](https://github.com/googleapis/release-please): merges to `main` update a Release PR, and merging that Release PR cuts the version and publishes.

## Contributing

This package is part of the Azion UI monorepo. Please see the main repository for contribution guidelines.

## License

MIT © Azion Technologies

## Links

- [GitHub Repository](https://github.com/aziontech/webkit)
- [NPM Package](https://www.npmjs.com/package/@aziontech/theme)
- [Issue Tracker](https://github.com/aziontech/webkit/issues)

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for release history.
