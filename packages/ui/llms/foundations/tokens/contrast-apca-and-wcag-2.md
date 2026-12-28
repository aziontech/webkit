# Design tokens: Contrast: APCA and WCAG 2

> Part of [Design tokens](../tokens.md).

Every colour pair passes **both** WCAG 2.2 AA (4.5:1 text, 3:1 large text, icons and UI marks) and APCA (0.0.98G-4g, the `|Lc|` value):

| What sits on the colour | APCA target | Examples |
| --- | --- | --- |
| Body text | Lc 75 | `--text-default` on the surfaces |
| Other text (labels, captions, button text) | Lc 60 | `--text-muted`, links, `--text-danger`, every `-foreground` on its fill |
| Icons | Lc 45 | a status icon standing on a surface in `--success-mark`, `--warning-mark`, `--danger-mark` (the Do / Don't check and cross); `-foreground` only on its own fill |
| Solid marks (dots, bars, chart series) | Lc 30 | `--chart-series-*`, `--severity-*`, `--border-selected`, the ring |
| Borders and dividers | Lc 15 | `--border-default`, `--border-muted`, `--border-input`, `--border-mark`, `--danger-border` (also WCAG 3:1, the invalid field outline) |

Azion UI tests these pairs on `--bg-canvas`, `--bg-surface` and `--bg-surface-raised` in light and dark; a pair below its target is listed here. When your app sets its own value for a token, check the pair against the same targets.

Exceptions (`accepted` means the design owner chose the look):

| Pair | Theme | Lc | Status | Reason |
| --- | --- | --- | --- | --- |
| `--primary-foreground` on `--primary` | light, dark | 46.6 | accepted | The black label on the logo orange `#F3652B` matches the logo. WCAG 6.71:1 passes. |
| `--border-default` on the surfaces | dark | 0 | accepted | Dark dividers keep the original `#2B2B2B` look. |
| `--border-input` on the surfaces | dark | 0 | accepted | A field draws the outline of the buttons and cards beside it. Its text, icon and label identify it; an empty mark keeps `--border-mark` `#535353`. |
| `--border-muted` on the surfaces | dark | 0 | accepted | Dark muted dividers keep the original `#242424` look. |
| `--border-muted` on `--bg-canvas` | light | 13.3 | accepted | Light muted divider on the page canvas, target Lc 15: kept as is. |
| `--text-muted` on `--bg-surface-raised` | dark | 59.9 | accepted | Dark muted text in menus and popovers, target Lc 60: kept as is. |
| `--border-mark` on `--bg-surface-raised` | dark | 14.6 | accepted | Dark mark outline inside a raised panel, target Lc 15: kept as is. |
| `--code-syntax-function` on the surfaces | dark | 43.5 | accepted | Function names in code keep the logo orange `#F3652B`. WCAG 5.88:1 or more passes. |
| `--code-syntax-comment` on the surfaces | dark | 46.5 | accepted | Comments in code stay quieter than the code. WCAG 6.47:1 or more passes. |
| `--primary` as brand text | light | — | accepted | The logo orange `#F3652B` as text on the brand-text set listed under Do and nowhere else: WCAG about 2.9–3.1:1 in light, 6.3:1 in dark. |

Do not "fix" an accepted pair; do not add a pair to this list without the design owner's decision.
