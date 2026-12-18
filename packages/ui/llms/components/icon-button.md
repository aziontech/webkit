# Icon Button

> A square control that triggers an action with a glyph and no visible text: close, refresh, delete, more. It shares the variants, sizes and loading state of `Button`, takes its accessible name from `aria-label`, can swap between two icons in place, and renders as an anchor when `href` is set.

- Import: `import IconButton from '@aziontech/ui/icon-button'`
- Category: action · Surface: app · Structure: monolithic
- API as JSON: [icon-button.json](icon-button.json)

## When to use

- Compact actions in toolbars, table rows, card headers and overlay close controls where the glyph is widely understood (close, refresh, delete, more).
- Swapping between two icons in place (copy to check, show to hide), with `iconTransition` animating the change.
- An icon-only link: set `href` and it renders as an anchor.

## Do

- Always name it with the kebab attribute `aria-label="Delete domain"` (`:aria-label` when the name changes, `aria-labelledby` when visible text already names it). Describe the action ("Delete domain"), not the glyph ("Trash"). Write `aria-label`, never the camelCase `ariaLabel` attribute: Vue maps the kebab attribute onto the `ariaLabel` prop, and it is the form every other attribute takes in a template.
- The `ariaLabel` prop is optional in the types on purpose: vue-tsc does not camelize `aria-*` attributes onto props, so a required `ariaLabel` made the obvious `aria-label="…"` fail to type-check in a fresh create-vue app. The lint rule `azion-ui/require-accessible-name` keeps the name required instead: it flags an `IconButton` with neither `aria-label` nor `aria-labelledby`.
- Wrap it in `tooltip` when the glyph is not self-evident, so pointer users see the name screen readers hear.
- Use `variant="ghost"` in dense rows and toolbars; keep `primary` for a lone emphasized action.
- Set `iconTransition` only when `icon` changes at runtime; with a static icon it adds nothing.
- Use `iconClass` for glyph-level tweaks instead of styling the root.

## Don’t

- The action needs a visible label: use `button`.
- Copying a value to the clipboard: use `copy-button`, which already wires the icon swap, the tooltip and the `copy` event.
- Choosing one of a few mutually exclusive options: use `toggle-group`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [button](button.md): labelled counterpart; sizes line up and its `ghost` variant matches this one.
- [copy-button](copy-button.md): IconButton plus Tooltip with the clipboard write built in.
- [tooltip](tooltip.md): wrap an IconButton to show its name on hover and focus.
- [split-button](split-button.md): uses an IconButton as its chevron menu toggle.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `icon` | `string` | `—` | true | Azion icon class for the glyph. |
| `ariaLabel` | `string` | `''` | false | Accessible name for the icon-only control, written as the `aria-label` attribute. Empty only when `aria-labelledby` names the button; then no `aria-label` renders. |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'primary'` | false | Visual variant. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | false | Size token; affects height and typography. |
| `disabled` | `boolean` | `false` | false | Disables interaction and applies disabled tokens. |
| `loading` | `boolean` | `false` | false | Shows loading state and disables activation. |
| `href` | `string` | `''` | false | When set to a safe URL, renders as a link (`<a>`); an unsafe URL is ignored, and a `download` attribute keeps `blob:` / `data:` (see Accessibility). |
| `target` | `'_blank' \| '_self'` | `'_self'` | false | Link target when `href` is set. |
| `iconTransition` | `boolean` | `false` | false | Animates icon swaps with enter/leave transitions. |
| `iconClass` | `string` | `''` | false | Extra classes applied to the icon glyph. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | false | Native button type. `submit` lets an icon-only control submit its form (a search submit, a chat send); `disabled` and `loading` still block it. Ignored when `href` is set. |
| `disabledReason` | `string` | `''` | false | Why the action is unavailable. While `disabled`, the button stays focusable and carries this text as its description, shown by the browser on hover. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `click` | `MouseEvent` | — |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `hover`, `focus-visible`, `active` (pressed), `disabled`
- Hover and pressed are two stacked state layers, as on `Button`: hover fades in `::before`, pressed (`:active`) adds `::after`, one step darker. `primary` and `danger` use `--bg-hover` for both; `outline` and `ghost` hover with `--bg-mask` and press with `--bg-hover`; `secondary` draws both in `--secondary-foreground` at 12 %, so the hover shows on its dark fill in light and its light fill in dark.
- `data-disabled` mirrors the `disabled` prop (or a focusable-disabled `aria-disabled`); `data-loading` the `loading` prop; `data-inert` is set while disabled or loading
- An inert link (an `href` while disabled or loading) renders `<a>` without its `href`, with `role="link"`, `aria-disabled="true"` and `tabindex="-1"`, so a middle click, the context menu, Copy link or a drag never follow it; the `href` comes back when it is active again.
- While inert, the glyph takes `--text-disabled` and the shape stays: an `outline` button keeps its frame in `--border-muted` on `--bg-surface`, a `ghost` button stays transparent, and `primary`, `secondary` and `danger` take `--bg-disabled`. `Button` uses the same treatment, so a toolbar shows one disabled look and an unavailable control is never louder than the enabled controls beside it
- Focusable disabled: an `aria-disabled="true"` attribute (with `disabled` false) keeps the control in the tab order but makes it inert: `data-disabled` and `data-inert` are set, it takes the disabled look and a click emits nothing. Use it for a control whose availability changes while focus moves past it (the carousel step controls), so the tab order stays fixed
- With `disabledReason` set on a `disabled` button, the root carries `aria-disabled` instead of the native `disabled` attribute, so it keeps its place in the tab order; `click` is still suppressed and the look is the disabled one. The reason is the root's `title`: the browser shows it on hover and assistive technology reads it as the button's description. It imports no overlay for this (`CODE_QUALITY.md` 3.9); a styled `Tooltip` around it is the consumer's choice.
- `data-variant` mirrors `variant` and `data-size` mirrors `size` on the root; the variant utilities switch on them (no class presets)
- `IconButtonType` is exported beside `IconButtonVariant`, `IconButtonSize` and `IconButtonTarget`
- Touch: the drawn size is unchanged (28/32/40 px); on a coarse pointer an invisible `[data-slot=touch-target]` span extends the hit area to 44 px minimum on both axes.

## Accessibility

- Pattern: the WAI-ARIA APG button pattern; with `href` set it is the link pattern (an `<a>`).
- Role and name: a native `<button>` (or `<a>` with `href`); the glyph is `aria-hidden`. `aria-busy` is set while `loading`; `aria-disabled` while inert; an inert link takes `role="link"`.
- Accessible name: `aria-label` (static or bound) or `aria-labelledby` is mandatory; `azion-ui/require-accessible-name` flags an IconButton with neither, and an empty name renders no `aria-label` attribute.
- Keyboard map: `Tab` focuses; `Enter` and `Space` activate a button, `Enter` follows a link; an inert control does not activate.
- Visible focus: the theme utility `focus-ring-offset` (a 2 px `--ring-color` ring, 2 px clear of the button, on `--bg-canvas`).
- Contrast: glyph 3:1 (icon) and the focus ring 3:1 (non-text), on documented pairs only: `--primary-foreground` on `--primary` (accepted exception, Lc 46.6, WCAG 6.71:1), `--secondary-foreground` on `--secondary`, `--danger-foreground` on `--danger`, `--text-default` on `--bg-surface` (outline) and on the canvas (ghost), `--text-disabled` on `--bg-disabled` for the inert state.
- Motion: every transition pairs with `motion-reduce:*`; the icon swap also starts from `scale-100` under reduced motion.
- Touch target: 44 px minimum hit area on coarse pointers, through the `[data-slot=touch-target]` span (see States and Responsive).
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): stays a native button (with `download`, `blob:` and `data:` are kept).
- Extension points: the root carries `data-slot="icon-button"` and `data-testid="icon-button"` (the consumer's `data-testid` wins), plus a `touch-target` part. A consumer `class` is merged onto the root, `iconClass` reaches the glyph, and the typed surface is the exported `IconButtonProps`, `IconButtonVariant`, `IconButtonSize`, `IconButtonTarget` and `IconButtonType`.
- Not applicable: `readonly`, `invalid`, `empty` and `error` (an IconButton holds no value, no data and no validation); `loading` and `disabled` apply and are covered in States.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

- No built-in strings: the accessible name comes from the consumer (`aria-label`).

## Responsive

- The drawn size is fixed by `size` (28 / 32 / 40 px); on a coarse pointer the touch-target span grows the hit area to 44 px minimum on coarse pointers.
- No hover-only affordance: the accessible name is the label, and a tooltip, when used, opens on focus too.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

The main icon-only action of a view, such as Add: `variant="primary"` at `size="large"`, the defaults. Every IconButton needs an `aria-label`, its accessible name.

File: `examples/icon-button/default.vue`

#### Secondary

A second icon action beside the primary one, such as Edit.

File: `examples/icon-button/secondary.vue`

#### Outline

A neutral icon action in a toolbar or a card header, beside other outlined controls, such as Refresh.

File: `examples/icon-button/outline.vue`

#### Ghost

A low-emphasis icon action inside a row or a panel, such as a More actions menu trigger.

File: `examples/icon-button/ghost.vue`

#### Danger

An icon action that destroys data, such as Delete; pair it with a confirmation.

File: `examples/icon-button/danger.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (28px) for dense rows, `medium` (32px) beside medium fields and in page headers, `large` (40px, the default) for the main action of a view.

File: `examples/icon-button/sizes.vue`

### States

#### Loading

Use while the action runs. Loading adopts the disabled visual treatment for clarity: a spinner replaces the icon and activation is blocked while the async action runs.

File: `examples/icon-button/loading.vue`

#### Disabled

The action is unavailable. When the person can fix the cause, give the reason with `disabled-reason` instead.

File: `examples/icon-button/disabled.vue`

#### Disabled reason

`disabled-reason` says why the action is unavailable: the button stays focusable, and the reason is also shown beside it so keyboard and touch users can read it.

File: `examples/icon-button/disabled-reason.vue`

### Behavior

#### Icon transition

Use for a toggle whose glyph changes, such as show and hide. `icon-transition` animates the swap when `icon` changes at runtime; the name stays "Show token" and `aria-pressed` carries the state. With a static icon it adds nothing.

File: `examples/icon-button/icon-transition.vue`
