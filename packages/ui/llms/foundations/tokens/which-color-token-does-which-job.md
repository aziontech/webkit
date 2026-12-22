# Design tokens: Which color token does which job

> Part of [Design tokens](../tokens.md).

A color token names a job, not a hue. Use the component that already does the job, and pick a token by hand only for your own elements. The table lists what each group is for and the components that use it, so you can check a choice against a real one.

| Job | Tokens | Used by |
| --- | --- | --- |
| Main action | `--primary`, `--primary-foreground` | `Button variant="primary"`, `Checkbox` checked, `Progress` fill, `Tag variant="primary"` |
| Second action | `--secondary`, `--secondary-foreground` | `Button variant="secondary"`, `IconButton`, `Badge variant="secondary"` |
| Brand tint | `--primary-mask`, `--primary-selected` | `RadioGroup` selected card |
| Accent: a live state or connection, never an action | `--accent`, `--accent-foreground` | `Switch` on, `Slider` fill, `Tag variant="accent"`, resize handles in `Sidebar` and `Resizable`, a dragged `Table` row, `FlowDiagram` edges and ports |
| Brand marks: the logo colours | `--primary`, `--brand-blue`, `--brand-blue-foreground` | the logo orange as a mark beside text in `--text-default` or a fill behind `--primary-foreground` (`Tag variant="primary"`), and as text only on the brand-text set (the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes, a hovered linked `FeatureItem`); the `Eyebrow` cursor in the brand blue (`--brand-blue`, `#0072F5`, the azion.com blue) |
| Selected item | `--bg-selected`, `--border-selected` | selected rows and options in `Table`, `MenuItem`, `DropdownMenu`, `ToggleGroup`, `Select`, `Combobox`, `Trace`; `RadioGroup` card and `Chip` borders |
| Selected tab | `--secondary-mask` | the sliding indicator in `Tabs` |
| Hover and press | `--bg-hover`, `--bg-active`, `--bg-mask` (the Button family presses with `--bg-hover` on `::after`) | every interactive component (`--bg-mask` is the hover layer on `Button variant="outline"` and `variant="ghost"`) |
| Surfaces | `--bg-canvas`, `--bg-surface`, `--bg-surface-raised` | page, cards and panels, `Avatar`, striped `Table` rows |
| Inverted surface | `--bg-contrast`, `--text-contrast` | `Tooltip`, `Tag variant="contrast"` |
| Behind a modal | `--bg-backdrop` | `Dialog`, `Drawer` |
| Status message | `--success`, `--warning`, `--danger`, `--info` with `-border`, `-foreground`, `-mark` and `-mask` | `Tag`, `Badge`, `Trace` spans, `Button variant="danger"`. The fill is the box, `-border` its edge, `-foreground` its icon or text. A status mark or icon that stands on the page (the `StatusIndicator` dot, the `OutcomeIcon` disc, the check and cross of a Do / Don't pair) is `-mark`; `-foreground` is near black in light, made for its pale fill, and reads as no colour on a surface. An `Alert` (and the `Tracker` error line) is a soft tint: `-mask` behind `--text-default` text, its `-border`, the icon in `-mark`; an info `Alert` is neutral (`--bg-surface-raised`, `--border-default`, icon `--info-mark`) because it stays on screen. |
| Severity | `--severity-critical`, `-high`, `-medium`, `-low` | the bars of `SeverityTag` only |
| Links | `--text-link`, `--text-link-hover` | `Button variant="link"`, links in text |
| Error text on the page | `--text-danger` | `FieldError` message, a field error in `FieldDescription`, any error sentence on a surface (red.600 in light, red.200 in dark). Not `--danger-foreground`, which is text on the `--danger` fill |
| Field outline | `--border-input` (the same colour as `--border-default` in both themes) | the resting and disabled outline of `Input`, `Textarea`, `Select`, `MultiSelect`, `NumberInput`, `PasswordInput`, `OtpInput`, the date fields |
| Mark outline | `--border-mark` | a small mark with nothing written in it: an empty `Checkbox`, `RadioGroup` circle or `Switch`, and the lines of `FlowDiagram` |
| Charts | `--chart-*` | the chart components; series, status and severity colors are not interchangeable |

Defined but not used by any component yet: `--accent-selected`, `--severity-info`. Do not build on them until a component does. `--accent-mask` is only the fill of a disabled switch that is on, and `--bg-surface-overlay` a striped table row in light or a small neutral badge.
