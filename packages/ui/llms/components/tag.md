# Tag

> Use Tag for a read-only category or outcome word on an item (Production, Beta, Allowed) that is not a lifecycle state. The state of a resource is a StatusIndicator, a number is a Badge, a removable or selectable token is a Chip, and a level on the critical: info scale is a SeverityTag. A compact, read-only word on an item, colored by its brand look `variant` or its status colour `severity` so the category or outcome reads at a glance (Production in `variant="primary"`, Blocked in `severity="danger"`). It takes an optional leading icon and two sizes, and has one shape; it never counts, and it is static unless `href` makes it the link to the one record its word names: a version of a resource (`az az-tag` beside the resource name) that opens the resource at that version (LNK-2).

- Import: `import Tag from '@aziontech/ui/tag'`
- Category: content · Surface: app · Structure: monolithic
- API as JSON: [tag.json](tag.json)

## When to use

- Label or categorize an item with a short descriptive text, optionally with a leading icon.
- Pick the colour from one of two sets, never both on one tag: `severity` when the word is an outcome or a status (`neutral`, `info`, `success`, `warning`, `danger`), `variant` when it is a category that needs emphasis (`primary`, `accent`, `contrast`). `severity` wins when both are set.
- The logo orange (`variant="primary"`) marks **one** value per list or card. When several values need emphasis, use `severity` or `accent`.

## Do

- Colour comes from `variant` or `severity`; the optional icon is decorative: keep it `aria-hidden`.
- Pick the colour by meaning with the table in When to use. Do not use `danger` for a state that is only off (Inactive): it reads as an error.
- Do not restyle a Tag with colour classes to get a tint; every tint is a `variant` or a `severity`.
- Do not round a Tag into a pill with a class: every Tag has the one control shape, so tags in a row line up.

## Don’t

- It is purely a count or one-glance status label: use `badge`.
- The user can select or remove it (filters, multi-select values): use `chip`.
- It opens a resource by its name (a service, a bucket, a domain): use `table-cell-link`. A Tag with `href` is only for a word that is itself a record of that resource, such as its version.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [badge](badge.md): denser count/short-label indicator with no icon affordance.
- [chip](chip.md): interactive/removable token.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | `''` | false | Fallback text when the default slot is empty. |
| `variant` | `'primary' \| 'accent' \| 'contrast'` | `'primary'` | false | Emphasis look of the tag surface and label, used when `severity` is not set: `primary` (the logo orange, one value per list), `accent` and `contrast` (`var(--bg-contrast)` / `var(--text-contrast)`). |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `—` | false | Status colour of the tag surface and label, the shared `Severity` scale exported from this component; wins over `variant` when set. |
| `size` | `'small' \| 'medium'` | `'medium'` | false | Size token; `medium` is 24px tall, `small` is 20px. |
| `icon` | `string` | `''` | false | Azion icon class for the leading icon. |
| `href` | `string` | `''` | false | Address of the record the tag names (a version of a resource); an in-app path (`/storage/web-app-assets?version=…`); set, the tag renders as an anchor that opens it, with a focus ring and an underline on hover. An address outside the app or an unsafe one renders the static tag. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Main content. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`. A tag is static text: it takes no focus and has no hover or active state. With `href` it is a link: `data-link` is set, the label underlines on hover and the focus ring shows on keyboard focus.
- `data-severity` mirrors `severity` when it is set; otherwise `data-variant` mirrors `variant`.
- In a selected row: the neutral fill (`--bg-selected`, TAG-1) is the fill of a selected row, so inside a selected row (any ancestor with `aria-selected="true"` that is not a `tab`: a selected `Table.Row`, tree row, transfer-list row, or `Select` and `Combobox` option; or the active row of a navigation list, which carries `aria-current="page"` with the selected fill: a `ConversationHistory` or `SidebarMenu` row) a neutral tag draws on `--bg-surface` with a `--border-default` hairline and keeps its pill. `Countdown`, which renders a neutral tag, follows. The other severities and variants keep their fill.

## Accessibility

- Visible focus: none on a static tag, which is not focusable. With `href` the anchor takes `Tab` and draws the `var(--ring-color)` ring with a 2px offset; give it an `aria-label` that names the resource and the version (`Version 20261209172725 of web-app-assets`) when the word alone does not.
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
- ARIA: root uses appropriate roles (`button`, `dialog`, `status`, etc.) per sub-component.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state; the `primary` label is `--primary-foreground` on the logo orange fill (6.7:1).
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target ≥40×40 px where the control is interactive.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional `icon` is the consumer's choice and does not mirror.
- Keyboard: no horizontal arrow-key logic.
- Isolation: the label renders `dir="auto"`, so a value in another script (a domain, an ID) keeps its own direction inside right-to-left UI; a label with no letter (a count, `+10.5%`, `#1024`) renders `dir="ltr"`, so its sign and unit stay in order in every engine.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

The default Tag: `variant="primary"` (the logo orange) at `size="medium"`, for the one value a list singles out. The variants are the three emphasis looks for a category.

File: `examples/tag/default.vue`

#### Accent

`variant="accent"`, the emphasis look for an entity type.

File: `examples/tag/accent.vue`

#### Contrast

`variant="contrast"`, the strongest neutral label.

File: `examples/tag/contrast.vue`

### Severities

#### Neutral

`severity="neutral"` for a plain category. The severities are five colours picked by meaning, on category and outcome words; the state of a resource (Active, Pending) is a `StatusIndicator`, never a Tag.

File: `examples/tag/neutral.vue`

#### Info

`severity="info"` for a second category beside neutral ones.

File: `examples/tag/info.vue`

#### Success

`severity="success"` for a good outcome, such as an allowed request.

File: `examples/tag/success.vue`

#### Warning

`severity="warning"` for an outcome that needs attention, such as a rate-limited request.

File: `examples/tag/warning.vue`

#### Danger

`severity="danger"` for a bad outcome, such as a blocked request.

File: `examples/tag/danger.vue`

### Sizes

#### Sizes

Medium row (24px, `--spacing-xs` padding and gap, the default) and small row (20px, `--spacing-2xs` padding and gap), each with and without an icon.

File: `examples/tag/sizes.vue`

### Icons

#### With icon

Leading icon via the `icon` prop (Azion icon class) across variants and severities, each look with its own glyph, so the meaning never rests on colour alone.

File: `examples/tag/with-icon.vue`

### Compositions

#### Link

A version of a resource: a neutral tag with `az az-tag` beside the resource name, with `href` to the resource at that version, a tooltip naming where it goes and an `aria-label` naming the resource and the version (LNK-2). Only a word that is itself a record takes `href`; a resource name is a `TableCellLink` (default text, underlined on hover).

File: `examples/tag/link.vue`
