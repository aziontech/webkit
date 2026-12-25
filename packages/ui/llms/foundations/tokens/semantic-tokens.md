# Design tokens: Semantic tokens

> Part of [Design tokens](../tokens.md).

224 semantic tokens with their value and a one-line purpose: pick a token by its purpose, never by its value. `catalog/tokens.json` holds the same export under `values`, and the MCP tool `list_tokens` returns it per group or per token.

## Colours (light and dark)

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--primary` | `#F3652B` | `#F3652B` | The main action fill: the primary button, a checked checkbox, a progress fill. |
| `--primary-mask` | `#FE601F33` | `#FE601F33` | A translucent primary tint behind brand-highlighted content. |
| `--primary-selected` | `#FE601F33` | `#FE601F33` | The translucent primary tint of a selected brand card. |
| `--primary-foreground` | `#000000` | `#000000` | Text and icons on a --primary fill. |
| `--secondary` | `#0A0A0A` | `#FFFFFF` | The second action fill: the secondary button and the icon button. |
| `--secondary-mask` | `#00000005` | `#FFFFFF1A` | The sliding indicator under the selected tab. |
| `--secondary-selected` | `#0A0A0A` | `#FFFFFF` | The selected day of a date picker, drawn in the secondary fill. |
| `--secondary-foreground` | `#FFFFFF` | `#000000` | Text and icons on a --secondary fill. |
| `--accent` | `#005FCC` | `#99C9FF` | A live state or a connection, never an action: a switch on, a slider fill, diagram edges. |
| `--accent-mask` | `#0072F51A` | `#0072F51A` | The fill of a disabled switch or menu switch that is on. |
| `--accent-selected` | `#005FCC` | `#99C9FF` | A selected accent mark; defined, not used by any component yet. |
| `--accent-foreground` | `#FFFFFF` | `#000000` | Text and icons on an --accent fill. |
| `--brand-blue` | `#0072F5` | `#0072F5` | The azion.com blue for brand marks only, such as the eyebrow cursor. |
| `--brand-blue-foreground` | `#FFFFFF` | `#FFFFFF` | Text on a --brand-blue fill. |
| `--bg-canvas` | `#F5F5F5` | `#000000` | The page background behind every surface. |
| `--bg-surface` | `#FFFFFF` | `#0A0A0A` | Cards, panels and table bodies that sit on the canvas. |
| `--bg-surface-raised` | `#FFFFFF` | `#141414` | Menus, popovers and the chart tooltip that float above a surface. |
| `--bg-mask` | `#00000005` | `#FFFFFF0D` | The hover layer on outline and ghost buttons. |
| `--bg-surface-overlay` | `#FAFAFA` | `#4D4D4D` | A striped table row in light and a small neutral badge; text on it is --text-default. |
| `--bg-placeholder` | `#00000014` | `#FFFFFF1A` | The translucent fill a loading placeholder reserves the space with. |
| `--bg-placeholder-highlight` | `#FFFFFF99` | `#FFFFFF1A` | The sweep that passes over a loading placeholder. |
| `--bg-hover` | `#00000014` | `#FFFFFF14` | The hover fill of an interactive row, item or control. |
| `--bg-active` | `#00000005` | `#FFFFFF0D` | The pressed fill of an interactive row, item or control. |
| `--bg-backdrop` | `#000000CC` | `#000000CC` | The dimmed layer behind a dialog or drawer. |
| `--bg-selected` | `#E5E5E5` | `#2B2B2B` | The fill of a selected row, option or toggle. |
| `--bg-contrast` | `#141414` | `#FAFAFA` | The inverted surface of a tooltip or a contrast tag. |
| `--bg-disabled` | `#E5E5E5` | `#1A1A1A` | The fill of a disabled control. |
| `--border-default` | `#D1D1D1` | `#2B2B2B` | Dividers and the edge of cards, tables and panels. |
| `--border-muted` | `#DADADA` | `#242424` | Quieter dividers inside a framed surface. |
| `--border-input` | `#D1D1D1` | `#2B2B2B` | The resting and disabled outline of a field or select: the same colour as --border-default. |
| `--border-mark` | `#D1D1D1` | `#535353` | The outline of a small mark with nothing written in it: an empty checkbox, radio or switch, and a diagram line. |
| `--border-strong` | `#000000` | `#FFFFFF` | A full-strength outline that must read before every other line. |
| `--border-selected` | `#F3652B` | `#F3652B` | The outline of a selected card, chip or option. |
| `--text-default` | `#141414` | `#FAFAFA` | Body text and headings on any surface. |
| `--text-muted` | `#535353` | `#B2B2B2` | Secondary text: descriptions, captions, metadata. |
| `--text-disabled` | `#999999` | `#4D4D4D` | Text of a disabled control. |
| `--text-link` | `#005FCC` | `#99C9FF` | Links in text and the link button. |
| `--text-link-hover` | `#004799` | `#99C9FF` | A link under the pointer. |
| `--text-danger` | `#B71515` | `#F3A5A5` | Error text on the page, such as the FieldError message. |
| `--text-contrast` | `#FAFAFA` | `#000000` | Text on the inverted --bg-contrast surface. |
| `--ring-color` | `#666666` | `#808080` | The keyboard focus ring. |
| `--code-syntax-identifier` | `#141414` | `#FAFAFA` | Identifiers and plain code text. |
| `--code-syntax-line-number` | `#535353` | `#999999` | Line numbers in the code gutter. |
| `--code-syntax-keyword` | `#004799` | `#99C9FF` | Language keywords. |
| `--code-syntax-punctuation` | `#535353` | `#B2B2B2` | Brackets, operators and punctuation. |
| `--code-syntax-comment` | `#535353` | `#999999` | Code comments. |
| `--code-syntax-function` | `#B03C02` | `#F3652B` | Function and method names. |
| `--code-syntax-type` | `#634B03` | `#FAD76B` | Type names and annotations. |
| `--code-syntax-string` | `#004799` | `#99C9FF` | String literals. |
| `--success` | `#78EDA2` | `#0A2916` | The box of a success message, tag or badge. |
| `--success-border` | `#22C55E66` | `#22C55E66` | The edge of a success box. |
| `--success-mask` | `#22C55E1A` | `#22C55E1A` | The soft tint behind a success alert; text on it stays --text-default, the icon --success-mark. |
| `--success-foreground` | `#0A2916` | `#52E086` | Text and icons on --success; on a surface, --success-mark. |
| `--success-mark` | `#16833F` | `#18B452` | A success mark standing on the page: the status dot, the outcome disc. |
| `--warning` | `#FAD76B` | `#312602` | The box of a warning message, tag or badge. |
| `--warning-border` | `#F7BD0880` | `#F7BD0880` | The edge of a warning box. |
| `--warning-mask` | `#F7BD0833` | `#F7BD081A` | The soft tint behind a warning alert; text on it stays --text-default, the icon --warning-mark. |
| `--warning-foreground` | `#312602` | `#F7BD08` | Text and icons on --warning; on a surface, --warning-mark. |
| `--warning-mark` | `#947105` | `#C59707` | A warning mark standing on the page: the status dot, the outcome disc. |
| `--danger` | `#F3A5A5` | `#5B0B0B` | The box of an error message, tag or badge, and the danger button. |
| `--danger-border` | `#E74B4B` | `#E74B4B` | The edge of a danger box and the outline of an invalid field. |
| `--danger-mask` | `#E51A1A1A` | `#E51A1A33` | The soft tint behind an error alert; text on it stays --text-default, the icon --danger-mark. |
| `--danger-foreground` | `#2E0606` | `#F9D2D2` | Text and icons on --danger; on a surface, --danger-mark. |
| `--danger-mark` | `#E51A1A` | `#ED7878` | An error mark standing on the page: the status dot, the outcome disc. |
| `--info` | `#99C9FF` | `#001833` | The box of an informational message, tag or badge. |
| `--info-border` | `#0072F566` | `#0072F566` | The edge of an info box. |
| `--info-foreground` | `#003066` | `#99C9FF` | Text and icons on --info; on a surface, --info-mark. |
| `--info-mark` | `#0072F5` | `#4C9FFF` | An info mark standing on the page: the status dot, the outcome disc. |
| `--illustration-ground` | `#F5F5F5` | `#000000` | The ground an illustration scene stands on. |
| `--illustration-surface` | `#FFFFFF` | `#0A0A0A` | Panels drawn inside an illustration. |
| `--illustration-surface-raised` | `#FFFFFF` | `#141414` | Raised panels drawn inside an illustration. |
| `--illustration-block` | `#E5E5E5` | `#2B2B2B` | Filled blocks and placeholder bars in an illustration. |
| `--illustration-line` | `#D1D1D1` | `#2B2B2B` | Outlines in an illustration. |
| `--illustration-line-muted` | `#DADADA` | `#242424` | Quiet outlines and dividers in an illustration. |
| `--illustration-line-strong` | `#999999` | `#4D4D4D` | Emphasised outlines in an illustration. |
| `--illustration-highlight` | `#000000` | `#FFFFFF` | The one strongest line of an illustration. |
| `--illustration-ink` | `#141414` | `#FAFAFA` | Text and glyphs drawn in an illustration. |
| `--illustration-ink-muted` | `#535353` | `#B2B2B2` | Secondary text drawn in an illustration. |
| `--illustration-primary` | `#F3652B` | `#F3652B` | The brand orange in an illustration. |
| `--illustration-accent` | `#005FCC` | `#99C9FF` | Connections and live states in an illustration. |
| `--illustration-code-punctuation` | `#535353` | `#B2B2B2` | Code punctuation drawn in an illustration. |
| `--illustration-code-keyword` | `#004799` | `#99C9FF` | Code keywords drawn in an illustration. |
| `--illustration-success` | `#0A2916` | `#52E086` | A success mark in an illustration. |
| `--illustration-success-surface` | `#78EDA2` | `#0A2916` | A success box in an illustration. |
| `--illustration-danger` | `#2E0606` | `#F9D2D2` | An error mark in an illustration. |
| `--illustration-danger-surface` | `#F3A5A5` | `#5B0B0B` | An error box in an illustration. |
| `--illustration-warning` | `#312602` | `#F7BD08` | A warning mark in an illustration. |
| `--illustration-warning-surface` | `#FAD76B` | `#312602` | A warning box in an illustration. |
| `--illustration-info` | `#003066` | `#99C9FF` | An info mark in an illustration. |
| `--illustration-info-surface` | `#99C9FF` | `#001833` | An info box in an illustration. |
| `--chart-series-other` | `#808080` | `#808080` | The grey a ninth and later series fold into. |
| `--chart-axis` | `#D1D1D1` | `#2B2B2B` | The axis baseline and ticks of a chart. |
| `--chart-label` | `#535353` | `#B2B2B2` | Axis labels and legend text of a chart. |
| `--chart-crosshair` | `#535353` | `#B2B2B2` | The crosshair that follows the pointer over a chart. |
| `--chart-tooltip-bg` | `#FFFFFF` | `#141414` | The chart tooltip surface. |
| `--chart-tooltip-text` | `#141414` | `#FAFAFA` | The values in a chart tooltip. |
| `--chart-tooltip-muted` | `#535353` | `#D1D1D1` | Labels and secondary text in a chart tooltip. |
| `--chart-tooltip-border` | `#D1D1D1` | `#2B2B2B` | The edge of the chart tooltip. |
| `--chart-grid` | `#E5E5E5` | `#1A1A1A` | Gridlines behind chart marks, half the contrast of a border. |
| `--chart-series-1` | `#0072F5` | `#2F86FF` | The first categorical series of a chart (blue). |
| `--chart-series-2` | `#0D9488` | `#14A08C` | The second categorical series of a chart (teal). |
| `--chart-series-3` | `#6D28D9` | `#8B5CF6` | The third categorical series of a chart (violet). |
| `--chart-series-4` | `#E8590C` | `#E65A1E` | The fourth categorical series of a chart (orange). |
| `--chart-series-5` | `#0891B2` | `#0EA5C6` | The fifth categorical series of a chart (cyan). |
| `--chart-series-6` | `#4338CA` | `#6366F1` | The sixth categorical series of a chart (indigo). |
| `--chart-series-7` | `#4D7C0F` | `#6AA51A` | The seventh categorical series of a chart (lime). |
| `--chart-series-8` | `#C026D3` | `#D946EF` | The eighth and last categorical series of a chart (fuchsia). |
| `--chart-status-success` | `#16833F` | `#18B452` | A chart series whose colour means success, such as served requests. |
| `--chart-status-warning` | `#947105` | `#C59707` | A chart series whose colour means a warning. |
| `--chart-status-danger` | `#E51A1A` | `#E74B4B` | A chart series whose colour means an error, such as blocked requests. |
| `--chart-status-info` | `#0072F5` | `#3392FF` | A chart series whose colour means information. |
| `--chart-sequential-1` | `#E0E7FF` | `#1E1B4B` | The lowest step of a sequential magnitude scale. |
| `--chart-sequential-2` | `#C7D2FE` | `#312E81` | Step 2 of 7 of a sequential magnitude scale. |
| `--chart-sequential-3` | `#A5B4FC` | `#3730A3` | Step 3 of 7 of a sequential magnitude scale. |
| `--chart-sequential-4` | `#818CF8` | `#4F46E5` | Step 4 of 7 of a sequential magnitude scale. |
| `--chart-sequential-5` | `#6366F1` | `#6366F1` | Step 5 of 7 of a sequential magnitude scale. |
| `--chart-sequential-6` | `#4F46E5` | `#818CF8` | Step 6 of 7 of a sequential magnitude scale. |
| `--chart-sequential-7` | `#4338CA` | `#A5B4FC` | The highest step of a sequential magnitude scale. |
| `--chart-diverging-negative` | `#D94A03` | `#FF8E4D` | The negative end of a diverging scale (orange). |
| `--chart-diverging-negative-2` | `#C96746` | `#CD8157` | The second negative step of a seven-step diverging scale. |
| `--chart-diverging-negative-3` | `#B57D6A` | `#9D725C` | The negative step next to the neutral in a seven-step diverging scale. |
| `--chart-diverging-neutral` | `#ECECEC` | `#2B2B2B` | The midpoint of a diverging scale. |
| `--chart-diverging-positive-3` | `#6E8CB8` | `#5D7EA7` | The positive step next to the neutral in a seven-step diverging scale. |
| `--chart-diverging-positive-2` | `#4377C3` | `#4D89D2` | The second positive step of a seven-step diverging scale. |
| `--chart-diverging-positive` | `#005FCC` | `#3392FF` | The positive end of a diverging scale (blue). |
| `--severity-critical` | `#B71515` | `#ED7878` | The critical bar of a severity tag. |
| `--severity-high` | `#D94A03` | `#FF8E4D` | The high bar of a severity tag. |
| `--severity-medium` | `#947105` | `#F7BD08` | The medium bar of a severity tag. |
| `--severity-low` | `#005FCC` | `#66ADFF` | The low bar of a severity tag. |
| `--severity-info` | `#808080` | `#999999` | An informational severity; defined, not used by any component yet. |

## Spacing, layout, shape and layers

| Token | Value | Breakpoints | Purpose |
| --- | --- | --- | --- |
| `--spacing-2xl` | `2rem` | sm: 4rem, xl: 6rem | The largest gap, between marketing bands; grows at sm and xl. |
| `--spacing-xl` | `1.5rem` | sm: 2rem, xl: 3rem | The gap between page sections; grows at sm and xl. |
| `--spacing-lg` | `1rem` | sm: 1.5rem | The padding of a card with no header and the page boundary inset; grows at sm. |
| `--spacing-md` | `1rem` |  | The gap between the parts of one section and the padding of a control. |
| `--spacing-sm` | `0.75rem` |  | The gap between related controls in a row. |
| `--spacing-xs` | `0.5rem` |  | The gap between the parts of one control, such as its label and its icon. |
| `--spacing-2xs` | `0.25rem` |  | The tightest gap: the padding and gaps inside a menu or list of options. |
| `--height-control-sm` | `calc(var(--spacing) * 7)` |  | A small control: a button, field, select or picker in a dense row. 28px. |
| `--height-control-md` | `calc(var(--spacing) * 8)` |  | A medium control, and a line of text beside one. 32px. |
| `--height-control-lg` | `calc(var(--spacing) * 10)` |  | A large control. 40px. |
| `--height-row-sm` | `calc(var(--spacing) * 6)` |  | A dense list row, such as a small tree. 24px, 44px on touch. |
| `--height-row-md` | `calc(var(--spacing) * 8)` |  | A row of a menu, list, picker or navigation. 32px, 44px on touch. |
| `--height-row-lg` | `calc(var(--spacing) * 10)` |  | A roomy list row or an accordion header. 40px, 44px on touch. |
| `--height-row-xl` | `calc(var(--spacing) * 14)` |  | A list row with a second line of text. 56px. |
| `--height-cell-sm` | `calc(var(--spacing) * 9)` |  | A compact table row. 36px, 44px on touch. |
| `--height-cell-md` | `calc(var(--spacing) * 12)` |  | A table row and its header. 48px. |
| `--height-bar-sm` | `calc(var(--spacing) * 10)` |  | The bar over a code panel or a window. 40px, 48px on touch. |
| `--height-bar-md` | `calc(var(--spacing) * 12)` |  | The bar inside a card or a panel: a toolbar, a filter, a footer. 48px. |
| `--height-bar-lg` | `calc(var(--spacing) * 14)` |  | The header of a page, a card, a dialog, a drawer or a sidebar, and the footer of a card. 56px. |
| `--height-bar-xl` | `calc(var(--spacing) * 18)` |  | The footer of a dialog, a drawer or a panel, which holds large buttons. 72px. |
| `--height-touch` | `calc(var(--spacing) * 11)` |  | The smallest area a finger can hit. 44px. |
| `--layout-boundary-inline` | `var(--spacing-lg)` |  | The side inset of a page body. |
| `--layout-boundary-end` | `var(--spacing-lg)` |  | The bottom inset of a page body. |
| `--layout-boundary-start` | `var(--spacing-lg)` |  | The top inset of a page body. |
| `--layout-section-gap` | `var(--spacing-xl)` |  | The gap between the sections of a parent. |
| `--layout-group-gap` | `var(--spacing-md)` |  | The gap between the parts inside one section, and the floor between two regions. |
| `--layout-measure` | `var(--container-7xl)` |  | The width cap of the standard data page column. |
| `--layout-measure-focused` | `var(--container-4xl)` |  | The width cap of a single-task focused page. |
| `--layout-measure-form` | `var(--container-4xl)` |  | The width cap of a settings or in-page edit form. |
| `--layout-measure-form-create` | `var(--container-5xl)` |  | The width cap of a dedicated create page. |
| `--layout-measure-form-single` | `var(--container-xl)` |  | The width cap of a single-column create form, a short stack of fields read top to bottom. |
| `--layout-measure-content` | `var(--container-3xl)` |  | The width cap of a prose column, set by line length. |
| `--layout-measure-site` | `var(--container-6xl)` |  | The frame of a marketing site page, shared by every section. |
| `--layout-measure-site-header` | `var(--container-7xl)` |  | The column of the marketing site top bar. |
| `--layout-measure-control` | `var(--container-3xs)` |  | The width of a form control in a form column; a create page widens it. |
| `--layout-header-height` | `var(--height-bar-lg)` |  | The height of the top header, which a full-height hero subtracts. |
| `--layout-sticky-top` | `var(--layout-header-height)` |  | Where sticky parts stop, under the header; a length read in calc(), so `0px`, never a bare 0. |
| `--z-control` | `1` |  | Lifts a control above its neighbours, such as a focused input in a group. |
| `--z-control-overlay` | `1100` |  | The layer of overlays: menus, popovers, dialogs, toasts. |
| `--code-editor-line-height` | `1.25rem` |  | The line step of code in the code editor. |
| `--shape-flat` | `0` |  | No rounding, for surfaces that meet an edge. |
| `--shape-card` | `8px` |  | The corner radius of cards, panels and dialogs. |
| `--shape-button` | `6px` |  | The corner radius of buttons. |
| `--shape-control` | `6px` |  | The corner radius of inputs, chips and small surfaces. |
| `--shape-cell` | `2px` |  | The corner radius of tiny grid cells, such as contribution-graph squares, which a control radius turns round. |
| `--border-width-default` | `1px` |  | The width of every border and divider. |

## Utilities

Theme utility classes that stand for a repeated class list. Write the utility, never the list it replaces.

| Utility | Stands for | Purpose |
| --- | --- | --- |
| `focus-ring` | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color)` | The keyboard focus ring: 2px in --ring-color on :focus-visible, outline off. |
| `focus-ring-offset` | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` | The focus ring 2px clear of the control, the gap filled with --bg-canvas. |
| `focus-ring-inset` | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset` | The focus ring drawn inside the edge, for rows and cells a container would clip. |
| `tap-label` | `relative isolate before:content-[''] before:absolute before:-z-1 before:inset-x-0 before:inset-y-[min(0rem,calc(50%-12px))] pointer-coarse:before:inset-y-[min(0rem,calc(50%-22px))]` | The hit area of the words beside a checkbox or a radio: 24px tall, 44px on touch, behind the text. |
| `popup-enter` | `animate-popup-scale-in motion-reduce:animate-none` | The open motion of a popup panel (enter-active-class), off under reduced motion. |
| `popup-leave` | `animate-popup-scale-out motion-reduce:animate-none` | The close motion of a popup panel (leave-active-class), off under reduced motion. |
