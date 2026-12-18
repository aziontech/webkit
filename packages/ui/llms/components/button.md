# Button

> The labelled control that triggers an action. `variant` ranks the action in its view (one `primary`, the rest `secondary`, `outline`, `ghost`, `danger` for a destructive one, or `link` for an action that reads as a link), `size` fits it to its context, and `loading` and `disabled` cover the states in between. With `href` it renders an anchor that looks the same, so a call to action that navigates needs no second component.

- Import: `import Button from '@aziontech/ui/button'`
- Category: action · Surface: app · Structure: monolithic
- API as JSON: [button.json](button.json)

## When to use

- Use Button `variant="link"` when the text runs an action (no navigation) but should read like a link.
- Inside a sentence, add `inline` (`variant="link" inline`): the action then matches an inline `Link` beside it (`text-link`, the sentence's size, underlined at rest, outline focus ring), so a reader cannot tell an action from a link by its look, only by what it does. Never put an `href` on an inline Button; a destination is an inline `Link`.
- Trigger an action that needs a visible text label: in a form, dialog footer, toolbar or page header.
- Mark the main action of a view with `variant="primary"` and the lesser ones with `secondary`, `outline` or `ghost`.
- Submit or reset a form with `type="submit"` / `type="reset"`.
- A call to action that navigates: set `href` (and `target`) and it renders as an anchor with the same look.
- An action that reads as a link inside running text or a summary line (`Connect Git Repository`, `3 rules`, `Resources pending deletion`), and opens a drawer, a picker or a flow instead of a URL: `variant="link"`. It is still a `<button>`, so keyboard and screen readers get an action.

## Do

- Keep one `variant="primary"` per view or region; use `danger` only for destructive actions.
- `variant="link"` has no box: no height, padding or surface, `text-body-sm` in the link colour, underlined on hover. `size` does not apply to it; place it where body text sits (a summary line, a sentence, under a section), never on a name in a table or a list.
- Set `loading` while the action resolves: it swaps the icon for a spinner, sets `aria-busy` and suppresses `click`, so the handler needs no extra guard.
- Give `loading` a `loadingLabel` that names the work (`Saving changes`), so a screen reader hears that it started.
- When a button is disabled for a reason the person can act on (a missing permission, an unfinished step), say it in `disabledReason` instead of leaving a dead control.
- Use `iconPosition="leading"` for a glyph that names the action and `"trailing"` for one that points where it goes; add `animated` only on marketing CTAs with a trailing icon.
- Put brand or product marks in the `leading` slot; `icon` takes an Azion icon class.
- `label` is required and is the accessible name; never pass an empty string to get an icon-only control.

## Don’t

- The control is icon-only: use `icon-button`.
- One default action with related alternatives in an attached menu: use `split-button`.
- A standalone navigation link with a trailing icon and a ghost hover: use `link`. A `variant="link"` with `href` is a `link` too (`azion-ui/no-link-button-with-href`): a link Button performs an action, and inside a sentence it sets `inline`.
- A name in a table or a list that opens something (a resource, a setting, a rule, an account, a folder): `TableCellLink`, with `href` or `to` for an address and `clickable` for a drawer, an editor or a picker. It reads as default text, underlined on hover; the link colour of `variant="link"` never marks a name in a table or a list.
- A hand-written `<button class="text-(--text-link) …">`: use `variant="link"`.
- The single AI or highlight entry point that must stand out from every other action: use `highlight-button`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [icon-button](icon-button.md): icon-only counterpart with the same sizes and a required accessible name (`aria-label`); its `ghost` variant matches this one.
- [split-button](split-button.md): joins a Button to a chevron menu of related actions.
- [highlight-button](highlight-button.md): the same prop surface without `variant`, drawn with the brand gradient and a rotating glow rim.
- [link](link.md): a text link that navigates to a page, resource or URL.
- [toggle-group](toggle-group.md): a group of mutually exclusive options, not a single action.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | `''` | false | Visible label text, the fallback of the default slot (pass one or the other). Use `IconButton` for icon-only controls. |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger' \| 'link'` | `'primary'` | false | Visual variant. `link` draws an inline text action in the link colour, with no box. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | false | Size token; affects height, padding, and typography. Does not apply to `variant="link"`. |
| `disabled` | `boolean` | `false` | false | Disables interaction and applies disabled tokens. |
| `loading` | `boolean` | `false` | false | Shows loading state and disables activation. |
| `icon` | `string` | `''` | false | Azion icon class for the icon drawn beside the label. |
| `iconPosition` | `'leading' \| 'trailing'` | `'leading'` | false | Which side of the label the icon sits on. `leading` is a glyph that names the action; `trailing` is a glyph that points at where it goes. |
| `animated` | `boolean` | `false` | false | Nudges a trailing icon along its axis on hover. Off by default; marketing CTAs opt in. |
| `inline` | `boolean` | `false` | false | With `variant="link"`, sets the action inside a sentence: it takes the sentence's size, underlined at rest, like an inline `Link`. |
| `href` | `string` | `''` | false | When set to a safe URL, renders as a link (`<a>`); an unsafe URL is ignored, and a `download` attribute keeps `blob:` / `data:` (see Accessibility). |
| `target` | `'_blank' \| '_self'` | `'_self'` | false | Link target when `href` is set. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | false | Native button type. `submit` lets the control submit its form; `disabled` and `loading` still block it. Ignored when `href` is set. |
| `disabledReason` | `string` | `''` | false | Why the action is unavailable. While `disabled`, the button stays focusable and carries this text as its description, shown by the browser on hover. |
| `loadingLabel` | `string` | `''` | false | What a screen reader hears when `loading` starts, such as `Saving changes`. Empty announces nothing. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `click` | `MouseEvent` | — |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The visible label, as shadcn and Radix take children; falls back to `label`. Plain text keeps the button's typography. |
| `leading` | — | A mark drawn before the label, ahead of a leading `icon`. It stays first when `iconPosition="trailing"`, so a brand mark and a trailing chevron can share one control. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `hover`, `focus-visible`, `active` (pressed), `disabled`
- Hover and pressed are two stacked state layers: hover fades in the `::before` layer, pressed (`:active`) adds the `::after` layer on top, one step darker than hover. `primary` and `danger` use `--bg-hover` for both; `outline` and `ghost` hover with `--bg-mask` and press with `--bg-hover`; `secondary` draws both layers in `--secondary-foreground` at 12 %, so its hover lightens the dark fill in the light theme and darkens the light fill in the dark theme.
- `data-disabled` mirrors the `disabled` prop; `data-loading` the `loading` prop; `data-inert` is set while disabled or loading
- An inert link (an `href` while disabled or loading) renders `<a>` without its `href`, with `role="link"`, `aria-disabled="true"` and `tabindex="-1"`, so a middle click, the context menu, Copy link or a drag never follow it; the `href` comes back when it is active again.
- Focusable disabled: an `aria-disabled="true"` attribute (with `disabled` false) keeps the button in the tab order but makes it inert (`data-disabled`, `data-inert`, the disabled look, no `click`), for a control whose availability changes while focus moves past it
- While inert, the label takes `--text-disabled` and the shape stays: an `outline` button keeps its frame in `--border-muted` on `--bg-surface`, a `ghost` button stays transparent, and `primary`, `secondary` and `danger` take `--bg-disabled` (the same treatment as `IconButton`, so a toolbar shows one disabled look)
- `data-size` mirrors `size`; every variant, size and inert utility switches on these `data-*` attributes in one flat class (no class presets in script)
- `data-variant` mirrors `variant`; with `variant="link"` the button has no box (no height, padding, surface or state layer), the label is `text-body-sm` in `var(--text-link)` turning `var(--text-link-hover)` and underlined on hover, and `size` is ignored; disabled and loading drop it to `var(--text-disabled)`; under forced colors it reads as `LinkText` with no border.
- With `disabledReason` set on a `disabled` button, the root carries `aria-disabled` instead of the native `disabled` attribute, so it keeps its place in the tab order; `click` is still suppressed and the look is the disabled one. The reason is the root's `title`: the browser shows it on hover and assistive technology reads it as the button's description. The button depends on no overlay: a styled `Tooltip` around it is the consumer's choice, and it now opens on focus too, because the button can take focus.
- When `loading` turns on and `loadingLabel` is set, it is announced once through the shared polite live region (`useAnnouncer`). With no `loadingLabel` only `aria-busy` marks the state: the button has no built-in string.
- `inline` with `variant="link"`: the root is a native `<button>` with `data-inline`, styled by the `text-link` class (inherits the size and line height of its sentence, `var(--text-link)`, underline at rest at 40 % of the link colour, a 2px underline on hover, a 2px outline focus ring); it draws no icon, spinner or touch-target layer, as an inline target is exempt from the 24 px target size (WCAG 2.5.8). While inert the label takes `--text-disabled`. `inline` has no effect on any other variant.
- The root is one element: an anchor when `href` is set, otherwise a button. Its inner parts carry `data-slot`: `content`, `icon`, `label`, `touch-target`.
- With `type="submit"`, `disabled` (native) and `loading` (the click is cancelled) both stop the form from submitting, including implicit submission on `Enter`
- Touch: the drawn size is unchanged (28/32/40 px, all above the 24 px minimum); on a coarse pointer an invisible `[data-slot=touch-target]` span extends the hit area to at least 44 × 44 px around the button. `variant="link"` has no box (its line is 20 px), so with a mouse the same span extends it to at least 24 px tall (F13-RF-S-1).

## Accessibility

- Pattern: the WAI-ARIA APG button pattern; with `href` set it is the link pattern (an `<a>`).
- Role and name: a native `<button>` (or `<a>` with `href`), named by its visible label (`label` or the default slot). The icon is `aria-hidden`. `aria-busy` is set while `loading`; `aria-disabled` is set while inert (disabled with a reason, loading or an `aria-disabled="true"` attribute); an inert link takes `role="link"`.
- Keyboard map: `Tab` focuses; `Enter` and `Space` activate a button, `Enter` follows a link; an inert button or link does not activate.
- Visible focus: the theme utility `focus-ring-offset` (a 2 px `--ring-color` ring, 2 px clear of the button, on `--bg-canvas`); `inline` draws a 2px outline ring instead.
- Contrast: text 4.5:1 and the focus ring 3:1 (non-text), on documented pairs only: `--primary-foreground` on `--primary` (accepted exception, Lc 46.6, WCAG 6.71:1), `--secondary-foreground` on `--secondary`, `--danger-foreground` on `--danger`, `--text-default` on `--bg-surface` (outline) and on the canvas (ghost), `--text-link` on the surface (link), `--text-disabled` on `--bg-disabled` for the inert state.
- Motion: every transition pairs with `motion-reduce:*` (see Motion & Animations).
- Touch target: 44 px minimum hit area on coarse pointers, through the `[data-slot=touch-target]` span (see States and Responsive).
- Forced colors: the filled variants (primary, secondary, danger) have no border of their own, so under `forced-colors: active` every button draws a 1px `ButtonBorder` edge (`GrayText` when disabled); outside forced colors nothing changes.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): stays a native button (with `download`, `blob:` and `data:` are kept).
- Extension points: the root carries `data-slot="button"` and `data-testid="button"` (the consumer's `data-testid` wins); its parts carry `data-slot` `content`, `icon`, `label` and `touch-target`. A consumer `class` is merged onto the root, and the typed surface is the exported `ButtonProps`, `ButtonVariant`, `ButtonSize`, `ButtonTarget`, `ButtonIconPosition` and `ButtonType`.
- Not applicable: `readonly`, `invalid`, `empty` and `error` (a Button holds no value, no data and no validation); `loading` and `disabled` apply and are covered in States.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Motion: the hover nudge of an `icon-position="trailing"` arrow moves toward the end (`rtl:` flips the `translate-x`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

- No built-in strings: the label, `disabledReason`, `loadingLabel` (and an `aria-label` when given) are consumer copy.

## Responsive

- The button never wraps its label (`whitespace-nowrap`); in a container narrower than the label the button shrinks and the `label` ends in an ellipsis (a default-slot label truncates only when it brings its own truncating element). Keep labels short, or let the layout stack buttons on narrow screens.
- Touch: drawn heights are 28 / 32 / 40 px; a `[data-slot=touch-target]` span extends the hit area to 44 px minimum on coarse pointers.
- No hover-only affordance: every state reads without hover.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

The primary action of a page or a dialog: `variant="primary"` at `size="large"`, the defaults. Keep one per view.

File: `examples/button/default.vue`

#### Secondary

A second action beside the primary one, such as a preview.

File: `examples/button/secondary.vue`

#### Outline

A neutral action in a toolbar or a card footer, beside other outlined controls.

File: `examples/button/outline.vue`

#### Ghost

A low-emphasis action, such as Cancel beside a primary button.

File: `examples/button/ghost.vue`

#### Danger

An action that destroys data, such as deleting a domain; pair it with a confirmation.

File: `examples/button/danger.vue`

#### Link

An inline text action with no box, for a cell or a summary line that opens a drawer or a flow; `size` does not apply to it.

File: `examples/button/link.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (28px) for dense rows such as a table toolbar or a card footer, `medium` (32px) beside medium fields and in page headers, `large` (40px, the default) for the main action of a page or a dialog.

File: `examples/button/sizes.vue`

### States

#### Loading

Loading adopts the disabled visual treatment for clarity: a spinner replaces the icon and activation is blocked while the async action runs.

File: `examples/button/loading.vue`

#### Disabled

The action is unavailable. When the person can fix the cause, give the reason with `disabled-reason` instead.

File: `examples/button/disabled.vue`

#### Disabled reason

`disabled-reason` says why the action is unavailable: the button stays focusable, and the reason is also shown beside it so keyboard and touch users can read it.

File: `examples/button/disabled-reason.vue`

### Icons

#### With icon

An icon and a label: `icon` takes an Azion icon class, and `icon-position` defaults to `leading`, where the icon names the action. `label` is required; for an icon-only control use `IconButton`.

File: `examples/button/with-icon.vue`

#### With trailing icon

`icon-position="trailing"` puts the icon after the label, where it points at where the action goes.

File: `examples/button/with-trailing-icon.vue`

#### Animated icon

`animated` nudges a trailing glyph along its axis on hover, here on two marketing calls to action. It is off by default so product UI stays still; marketing calls to action opt in.

File: `examples/button/animated-icon.vue`

#### With leading mark

The `leading` slot draws a mark before the label that stays first when the icon trails, so a brand mark and a chevron can share one control.

File: `examples/button/with-leading-mark.vue`

### Compositions

#### Inline

`variant="link" inline`: an action in a sentence that looks exactly like an inline `Link` and stays a native button.

File: `examples/button/inline.vue`

#### Form submit

`type="submit"` makes the Button its form's submit control, so a click or Enter inside a field submits it; `type="reset"` clears the form. The default `type="button"` never submits.

File: `examples/button/form-submit.vue`
