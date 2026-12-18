# Button Group

> A toolbar of icon actions that belong to one surface (a code panel, a table header, a preview), after Cloudscape's button group. Each item is an icon button that names itself in a tooltip: a plain action, an on / off toggle, or a menu of options. Items past `visibleCount` collapse into one More actions menu. The toolbar is one tab stop with roving focus, so a row of six icons costs the keyboard user one Tab, not six.

- Import: `import ButtonGroup from '@aziontech/ui/button-group'`
- Category: action · Surface: app · Structure: monolithic
- API as JSON: [button-group.json](button-group.json)

## When to use

- Use ButtonGroup for a toolbar of icon actions on one surface (code panel, table header); one default action with alternatives is a SplitButton.
- A row of icon actions on one surface: Copy, Format, Wrap lines, Download above a code editor.
- Compact actions in a panel header where labels would not fit, each explained by its tooltip.
- A mix of actions and on / off view toggles (wrap lines, show whitespace) that sit together.
- More actions than the space allows: keep the frequent ones visible and move the rest into the overflow menu with `visibleCount`.

## Do

- Give the toolbar an `aria-label` that names the surface ("Editor actions"), and every item a `label` that says what it does ("Copy code", not "Copy"). Write the kebab attribute (`aria-label`, `:aria-label` when the name changes, `aria-labelledby` when a visible heading already names the surface), never the camelCase `ariaLabel` attribute.
- The `ariaLabel` prop is optional in the types on purpose: vue-tsc does not camelize `aria-*` attributes onto props, so a required `ariaLabel` made the obvious `aria-label="…"` fail to type-check in a fresh create-vue app. The lint rule `azion-ui/require-accessible-name` keeps the name required instead: it flags a `ButtonGroup` with neither `aria-label` nor `aria-labelledby`.
- Keep the most used actions first; `visibleCount` moves the tail into More actions, never the head.
- Use a toggle only for a state the user can see change (wrapped lines); flip `pressed` in your `@toggle` handler: the component never stores it.
- Set `loading` on an action while its request runs instead of disabling the whole group.
- Use `variant="ghost"` on a surface that already has a border (a panel header) and `outline` on the canvas; use `contained` to set the buttons in one framed box, with a divider between each pair.
- Do not mix text buttons into the group; a text action belongs beside it as its own `Button`.

## Don’t

- A choice of exactly one option among several (view mode, period): use `toggle-group`.
- One primary action with related alternatives: use `split-button`.
- A single icon action: use `icon-button` (with a `tooltip`).
- Page or form actions with text labels (Save, Cancel, Create): use `button`s laid out by the page.
- A long list of commands or navigation: use `dropdown-menu`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [icon-button](icon-button.md): every item renders one; ButtonGroup adds the toolbar role, roving focus and overflow.
- [toggle-group](toggle-group.md): a radiogroup of mutually exclusive options; ButtonGroup toggles are independent (`aria-pressed`).
- [split-button](split-button.md): one main action plus a menu, with a visible text label.
- [dropdown-menu](dropdown-menu.md): the menu behind menu items and the More actions overflow.
- [tooltip](tooltip.md): the visible name of each icon.
- [code-editor](code-editor.md): the usual host of an editor toolbar (`toolbar` slot).

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `ButtonGroupItem[]` | `[]` | false | Actions, toggles and menus, in reading order. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the toolbar, written as the `aria-label` attribute. Empty only when `aria-labelledby` names the toolbar; then no `aria-label` renders. |
| `variant` | `'ghost' \| 'outline' \| 'contained'` | `'ghost'` | false | Visual variant: `ghost` or `outline` buttons, or `contained`, one framed box with dividers between the buttons. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | false | Size token of every button. |
| `visibleCount` | `number` | `undefined` | false | Items shown as buttons; the rest go into the More actions menu. Unset shows every item. |
| `overflowLabel` | `string` | `''` | false | Label of the overflow button. Empty uses the locale catalog (`More actions`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `click` | `(event: MouseEvent \| KeyboardEvent, id: string)` | An action or a menu option was chosen (from the bar or the overflow). |
| `toggle` | `(event: MouseEvent \| KeyboardEvent, detail: { id: string; pressed: boolean })` | A toggle was activated; `pressed` is the new state to store. |

## Sub-components

_none_: items are data (`items`), because every item has the same anatomy (icon, label, state) and the overflow menu must re-render the same items as menu options.

## States

- Visual states per item: `default`, `hover`, `focus-visible`, `pressed` (toggle, `data-pressed`, `--bg-selected`), `loading` (action), `disabled`.
- Root data attributes: `data-variant`, `data-size`; each item `data-slot="button-group-item"` with `data-id="<id>"`.
- `contained`: the root draws the frame (`--border-default` border, `--bg-surface`, `--shape-button` corners) at the button height of `size`, border included (28, 32 or 40 px), with no gap; every child but the last draws one `--border-default` divider on its end side, so no line is doubled. The buttons inside render as `ghost`, take the inner height, and only the first and last keep rounded outer corners; the group does not wrap.
- Not applicable: group-level `disabled` and `loading` (set per item: an action takes `disabled` and `loading`, a toggle and a menu take `disabled`), `readonly`, `invalid`, `error`; with `items` empty the toolbar renders no buttons.
- Overflow: a toggle moved into the More actions menu is a `DropdownMenuItem type="checkbox"` (`menuitemcheckbox` with `aria-checked` from `pressed`, its check drawn by the menu), so its toggle role and its off state survive; choosing it keeps the menu open. A menu item becomes a labelled group of its options.

## Accessibility

- `role="toolbar"` with `aria-orientation="horizontal"` and a mandatory accessible name: `aria-label` (static or bound) or `aria-labelledby`. `azion-ui/require-accessible-name` flags a ButtonGroup with neither, and an empty name renders no `aria-label` attribute.
- Keyboard map: one tab stop (the last focused item, else the first enabled); `ArrowRight` / `ArrowLeft` move and wrap (swapped under `dir="rtl"` through `logicalArrowKey`); `Home` / `End` jump to the ends; `Enter` / `Space` activate; on a menu item `Enter`, `Space` or `ArrowDown` open the menu, `Escape` closes it and returns focus to its button.
- Each icon button's accessible name is its `label`; the tooltip shows the same text on hover and focus.
- Toggles expose `aria-pressed`; the pressed fill is backed by an outline in forced colors. In the overflow menu they are `menuitemcheckbox` items with `aria-checked`.
- Disabled items leave the roving order; loading actions keep focus and announce through the button's busy state.
- Visible focus: each button draws the `focus-ring-offset` ring of `IconButton` (2 px `--ring-color`, 2 px clear). The ring and its offset must not be clipped or covered by a neighbour inside the frame: the root sets no `overflow` clip, so `contained` draws its frame without hiding the ring.
- Contrast: icon buttons follow `IconButton` (≥ 3:1 for the glyph) and the focus ring needs ≥ 3:1 (non-text); documented pairs only: `--text-default` on `--bg-selected` for a pressed toggle, `--border-default` for the contained frame and dividers on `--bg-surface`.
- Touch target: 44 px minimum hit area on coarse pointers (see Responsive).
- Extension points: the root carries `data-slot="button-group"` and the `data-testid` fallback `button-group` (the consumer's `data-testid` wins; inner ids are `button-group__item`, `__menu`, `__overflow` and `__overflow-trigger`); each button carries `data-slot="button-group-item"` and `data-id`. A consumer `class` is merged onto the root. The typed surface is the exported `ButtonGroupProps`, `ButtonGroupVariant`, `ButtonGroupSize`, `ButtonGroupItem` and the item shapes (`ButtonGroupActionItem`, `ButtonGroupToggleItem`, `ButtonGroupMenuItem`, `ButtonGroupMenuOption`).
- WAI-ARIA patterns: `toolbar`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: the row follows the inline direction; the overflow button is always last (inline end).
- Icons: not mirrored (the consumer passes a directional icon when meaning depends on direction).
- Keyboard: arrows follow the visual order under `dir="rtl"`.

## Internationalization

| Key                       | English source | Override prop   |
| ------------------------- | -------------- | --------------- |
| `buttonGroup.moreActions` | `More actions` | `overflowLabel` |

- Item labels are consumer copy.

## Responsive

- `ghost` and `outline` wrap (`flex-wrap`) instead of overflowing a narrow container.
- `contained` does not wrap (`flex-nowrap`): the frame is one box with dividers, so a second line would break it. In a container narrower than its buttons it overflows its column instead of wrapping; set `visibleCount` to keep it, like the other variants, on one line that fits.
- Touch: targets follow `IconButton` sizes; prefer `size="large"` on touch-first surfaces. The hit area is 44 px minimum on coarse pointers: inside the group each button's touch-target span grows only vertically (44 px tall), so a tap never lands on the neighbouring button, and each button is at least 44 px wide (`pointer-coarse:min-w-11`), so the row widens and every target is 44 × 44.
- No hover-only affordance: every label is the accessible name and is reachable by focus.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

A toolbar of icon actions above a code panel, in the default `variant="ghost"` at `size="large"`: Copy and Format are plain actions, Wrap lines is a toggle that reports its pressed state, and Download opens a menu. Each button names itself in a tooltip; one Tab stop enters the toolbar and the arrow keys move between its buttons.

File: `examples/button-group/default.vue`

#### Outline

`variant="outline"` for a toolbar that sits beside other outlined controls, such as the actions above a table.

File: `examples/button-group/outline.vue`

#### Contained

Use `variant="contained"` when the actions belong together as one control, such as a pager: the buttons sit in one framed box with a divider between each pair, the frame belongs to the group and the buttons inside stay ghost, so no outline is doubled.

File: `examples/button-group/contained.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (28px) in a card header or a dense row, `medium` (32px) beside medium fields, `large` (40px, the default) above a panel. Every button of a group takes its size.

File: `examples/button-group/sizes.vue`

### Behavior

#### With overflow

Use when a row has more actions than room. Outlined, small buttons with `visible-count="3"`: the first three items stay in the bar and the rest, a disabled action and a menu among them, move into the More actions menu, where the pressed toggle shows its check.

File: `examples/button-group/with-overflow.vue`
