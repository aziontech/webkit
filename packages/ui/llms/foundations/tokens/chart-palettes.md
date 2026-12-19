# Design tokens: Chart palettes

> Part of [Design tokens](../tokens.md).

Azion UI ships **one** chart palette: the values of the `--chart-*` tokens. There are no alternate palettes in `@aziontech/theme`. An app that offers other palettes (the console API's palette picker) sets these variables on the dashboard's root element, and every chart inside re-colours:

| A palette may set | A palette never sets |
| --- | --- |
| `--chart-series-1` … `--chart-series-8` | `--chart-series-other` (the grey a ninth series folds into) |
| `--chart-sequential-1` (lowest) … `--chart-sequential-7` | `--chart-status-*` and `--severity-*` (they mean a state) |
| `--chart-diverging-negative` (`-2`, `-3`), `--chart-diverging-neutral`, `--chart-diverging-positive` (`-3`, `-2`) | `--chart-grid`, `--chart-axis`, `--chart-label`, `--chart-crosshair`, `--chart-tooltip-*` (the chrome) |

- **Gridlines are half a border.** `--chart-grid` (the lines behind the marks) sits halfway, in perceived lightness, between `--border-default` and `--bg-surface`: it keeps half the border's contrast, so the card edge reads before the grid and the grid never competes with the data. Light `#E5E5E5`, dark `#1A1A1A`. The axis baseline stays `--chart-axis`, at full border strength. The value is a primitive step, never `color-mix()` or an opacity: tokens resolve to a plain colour so canvas charts and the contrast tests can read them. If `--border-default` or `--bg-surface` changes, pick the new halfway step; `chart-role.test.mjs` fails until you do.
- **Both themes.** A palette supplies a light and a dark value for every variable it sets (set the dark values under `[data-theme='dark']`); a half palette breaks the theme switch.
- **Same checks as the default.** Every series value clears 3:1 (WCAG) and Lc 30 (APCA) on `--bg-surface`, `--bg-canvas` and `--chart-tooltip-bg` in its theme, the eight series are eight distinct colours, and a series keeps its hue family across the theme switch. These are the checks `packages/theme/test/chart-role.test.mjs` and `apca-contrast.test.mjs` run on the default.
- **Diverging runs in three or seven steps.** Three: `--chart-diverging-negative`, `-neutral`, `-positive`. Seven, from the negative end to the positive end: `-negative`, `-negative-2`, `-negative-3`, `-neutral`, `-positive-3`, `-positive-2`, `-positive`. The intermediate steps keep the end's hue and lose chroma toward the neutral; every coloured step clears 3:1 and Lc 30 on the chart surfaces, and neighbours stay at least 0.05 apart in OKLab (`chart-role.test.mjs`). A palette that sets the diverging variables sets all seven.
- **Eight series, then Other.** A palette has at most eight series; a chart with more folds the rest into `--chart-series-other`. A palette never adds `--chart-series-9`.
- **Where.** On your own root element, or on an Azion UI tag as a static `style`, an object-literal `:style` or `[--chart-series-1:…]` classes; `azion-ui/no-style-override` allows exactly these variables (`CHART_PALETTE_VARIABLES` in `@aziontech/ui/eslint-plugin`) and nothing else.
