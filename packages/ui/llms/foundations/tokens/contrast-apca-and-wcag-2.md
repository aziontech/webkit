# Design tokens: Contrast: APCA and WCAG 2

> Part of [Design tokens](../tokens.md).

Every colour pair passes **both** WCAG 2.1 AA (4.5:1 text, 3:1 large text, icons and UI marks) and APCA (0.0.98G-4g, the `|Lc|` value):

| What sits on the colour | APCA target | Examples |
| --- | --- | --- |
| Body text | Lc 75 | `--text-default` on the surfaces |
| Other text (labels, captions, button text) | Lc 60 | `--text-muted`, links, `--text-danger`, every `-foreground` on its fill |
| Icons | Lc 45 | a status icon standing on a surface in `--success-mark`, `--warning-mark`, `--danger-mark` (the Do / Don't check and cross); `-foreground` only on its own fill |
| Solid marks (dots, bars, chart series) | Lc 30 | `--chart-series-*`, `--severity-*`, `--border-selected`, the ring |
| Borders and dividers | Lc 15 | `--border-default`, `--border-muted`, `--border-input`, `--border-mark`, `--danger-border` (also WCAG 3:1, the invalid field outline) |

The theme test `packages/theme/test/apca-contrast.test.mjs` computes Lc for these pairs on `--bg-canvas`, `--bg-surface` and `--bg-surface-raised` in light and dark, and fails a pair below its target unless it is listed here. A new token pair, or a value change, must pass before it ships.

Exceptions (the one list; `accepted` means the owner chose the look, `open` waits for a decision):

| Pair | Theme | Lc | Status | Reason |
| --- | --- | --- | --- | --- |
| `--primary-foreground` on `--primary` | light, dark | 46.6 | accepted | The black label on the logo orange `#F3652B` matches the logo (2026-11-14). WCAG 6.71:1 passes. |
| `--border-default` on the surfaces | dark | 0 | accepted | Dark dividers keep the original `#2B2B2B` look (2026-11-16). |
| `--border-input` on the surfaces | dark | 0 | accepted | A field draws the outline of the buttons and cards beside it. Its text, icon and label identify it; an empty mark keeps `--border-mark` `#535353`. |
| `--border-muted` on the surfaces | dark | 0 | accepted | Dark muted dividers keep the original `#242424` look (2026-11-16). |
| `--border-muted` on `--bg-canvas` | light | 13.3 | accepted | Light muted divider on the page canvas, target Lc 15: kept as is. |
| `--text-muted` on `--bg-surface-raised` | dark | 59.9 | accepted | Dark muted text in menus and popovers, target Lc 60: kept as is. |
| `--border-mark` on `--bg-surface-raised` | dark | 14.6 | accepted | Dark mark outline inside a raised panel, target Lc 15: kept as is. |
| `--primary` as brand text | light | — | accepted | The logo orange `#F3652B` as text on the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes and a hovered linked `FeatureItem`, the earlier look: WCAG about 2.9–3.1:1 in light, 6.3:1 in dark. Only the selectors in `a11y-accepted.json`. |

Do not "fix" an accepted pair; do not add a pair to this list without the design owner's decision.
