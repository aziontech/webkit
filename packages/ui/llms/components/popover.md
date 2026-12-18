# Popover

> Anchored, **non-modal** overlay that opens from a consumer-supplied trigger and renders rich, interactive content, a header (title + optional description + close), a free-form body, and a footer for actions, in a floating panel anchored to the trigger. Use for inline forms, filter builders, and contextual detail or confirmation that needs interactive children. Unlike `tooltip` (plain text, non-interactive) and `dialog` (modal, centered, focus-trapped), the popover leaves the page interactive, anchors to its trigger, and closes on `Esc` or outside-click. It differs from `dropdown-menu`, which renders a menu of selectable options rather than free-form content.

- Import: `import PopoverRoot from '@aziontech/ui/popover-root'`
- Compound import (dot notation, not tree-shakeable): `import Popover from '@aziontech/ui/popover'`
- Category: overlay · Surface: app · Structure: composition
- API as JSON: [popover.json](popover.json)

## When to use

- Use Popover for rich or interactive content (a form, actions) opened by a click and closed on purpose; a one-line hint is a Tooltip and a read-only hover preview is a HoverCard.
- Interactive content anchored to a trigger while the page stays usable: an inline form, a filter builder, a quick edit of one field.
- Contextual detail or a light confirmation that needs buttons or links inside it.

## Do

- Place `Popover.Trigger` first and `Popover.Content` after it. The trigger wires `aria-expanded`, `aria-controls` and the click toggle onto your element, so don't bind them yourself.
- Let `Popover.Trigger` show the pointer: its wrapper sets `cursor-pointer` (`cursor-not-allowed` when disabled), so a `Tag`, `Avatar` or icon slotted in reads as clickable. Don't put `cursor-pointer` on the slotted Azion UI component: `azion-ui/no-style-override` blocks it.
- Include a `Popover.Title`. The panel takes its accessible name from it through `aria-labelledby`.
- Set `size` for forms and filter builders so the panel doesn't resize as content changes. Without it, the panel sizes fluidly between the `--container-3xs` and `--container-xs` tokens.
- Use `side="auto"` for triggers that can sit near a viewport edge.
- Use `side="end"` (or `"start"`) for a trigger in a narrow column or a sidebar, where the panel should open beside the trigger instead of covering the content below it. `start` and `end` follow the text direction, so the panel opens on the inline end in both `ltr` and `rtl`. Type a side held in a variable with the exported `PopoverSide` (and `PopoverAlign` for the alignment), never a cast.
- Bind the open state with `v-model:open` (or `:open` + `@update:open`, whose handler receives a `boolean`).
- Set `dismissible` to `false` only when an outside click would discard input. Then give the user a way out: `Popover.Close` or a footer action.

## Don’t

- A short, non-interactive hint on hover or focus: use `tooltip`.
- A list of actions or options to pick from: use `dropdown-menu`.
- Choosing a form value from a list: use `select`.
- A blocking task that must be completed or cancelled first: use `dialog`.
- A long form or a secondary workflow: use `drawer`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [tooltip](tooltip.md): plain text only and non-interactive; opens on hover and focus, not on click.
- [dropdown-menu](dropdown-menu.md): same trigger and anchoring model, but renders option rows and emits `select`.
- [dialog](dialog.md): modal and centered, traps focus and locks scroll; the popover does neither.
- [drawer](drawer.md): edge-anchored modal panel for longer content.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `side` | `PopoverSide \| 'auto'` | `'bottom'` | false | Side of the trigger the panel opens on, flipped when it does not fit; `'start'` and `'end'` fall back below, then above, the trigger when neither horizontal side fits (a phone); `'auto'` opens below, or above when there is no room below inside the clipping boundary (the viewport for a top-layer panel; the window, or the scrolling ancestor that holds the trigger, for the script fallback). |
| `align` | `PopoverAlign` | `'start'` | false | Alignment along the trigger edge. |
| `sideOffset` | `number` | `4` | false | Pixel gap between the trigger and the panel. |
| `disabled` | `boolean` | `false` | false | Prevents the trigger from opening the panel and applies disabled tokens. |
| `size` | ``PopoverSize` (`'small' \| 'medium' \| 'large'`)` | `undefined` | false | Panel width preset mapped to container tokens: `'small'` (`var(--container-xs)`), `'medium'` (`var(--container-sm)`), `'large'` (`var(--container-md)`). When omitted, the panel sizes fluidly between `var(--container-3xs)` and `var(--container-xs)`. Same name as the size preset of `Dialog`, `Drawer` and `ConfirmDialog`. |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled (`v-model:open` unbound). |
| `dismissible` | `boolean` | `true` | false | Light-dismiss: when `true`, the panel closes on outside-click, `Esc` and a scroll that moves the trigger. Set `false` to keep it open until the trigger or `PopoverClose` closes it. |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Place `<Popover.Trigger>` followed by `<Popover.Content>`. |

## Sub-component imports

- `@aziontech/ui/popover-trigger`
- `@aziontech/ui/popover-content`
- `@aziontech/ui/popover-header`
- `@aziontech/ui/popover-title`
- `@aziontech/ui/popover-description`
- `@aziontech/ui/popover-close`
- `@aziontech/ui/popover-footer`

## Sub-components

The root `Popover` renders an `inline-flex` box aligned to the middle of the line, so it is exactly as tall as its trigger: in a centred row (a header, a toolbar) the trigger lines up with its neighbours, with no baseline gap below it.

The root `Popover` owns open/closed state, anchoring/placement (exposing the computed `panelStyle`), outside-click + `Esc` dismissal, focus entry on open, Tab hand-off and focus return. Shared state flows through `provide`/`inject` (`isOpen`, `triggerId`, `contentId`, `titleId`, `descriptionId`, `setOpen`, resolved `side` and `align`, `size`, `panelStyle`, and the `panelEl` that `Popover.Content` assigns), so every sub-component is context-aware and the consumer wires nothing. The root wrapper carries `data-slot="popover"`. **`Popover.Content` renders the single teleported, animated floating panel with its content inline** (the Select / Tooltip pattern: one `<Teleport>` + `<Transition>`, so the scale animation carries the whole panel on enter/leave); the panel element carries `role="dialog"`, the surface/border/radius/shadow tokens, the open/close `animate-popup-scale-*`, `--popup-origin` (via `panelStyle`), and `data-state` / `data-side` / `data-align`, and assigns itself to the root's `panelEl` so the root's placement/focus logic operates on it. Member names mirror this component's anatomy; `Trigger` / `Content` are valid here because the popover has a real `data-state="open|closed"`.

- `popover-trigger/popover-trigger.vue`: as-child trigger. Reads `inject` for `isOpen`, `triggerId`, `contentId`, `setOpen`. Renders a non-interactive inline wrapper (no `role`, no `tabindex`) with the pointer cursor (`not-allowed` when disabled) that carries `data-testid`, `data-state` and `data-disabled` and toggles the panel on the bubbling `click`. It gives `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `aria-disabled` (when the root is disabled) and the trigger `id` (unless the control already has one) to the slotted control, which is the one tab stop, the anchor the popover positions against and the focus-return target. When the first node in the slot is an Azion UI `Button` / `IconButton` or a native control (`button`, `a[href]`, form controls, `[role=button]`, `[tabindex]` ≥ 0), or one of those as the first node inside a `Tooltip` (the trigger looks through the `Tooltip` to its slotted control), the ARIA and `id` are merged into that control at render, so server-rendered HTML already carries them on the control; for anything else (a control nested in another component) the trigger forwards them onto the first focusable element in its slot after mount and on every update. When the slot holds no focusable element (plain text, an icon, an `Avatar`, or a `Badge` / `Tag` / `SeverityTag` without slot content), the wrapper itself becomes the control: `role="button"`, `tabindex="0"` (`-1` when disabled), opening on `Enter` / `Space`; for these and for native elements this is in the server HTML too.
  - Props: _none_.
  - Events: _none_ (the root handles `update:open`).
  - Slots: `default` with scope `{ isOpen: boolean }`, the consumer's trigger element. The trigger forwards aria + click; the consumer must not bind those itself.
- `popover-content/popover-content.vue`: renders the floating panel via a single `<Teleport to="body">` + `<Transition>`, with its default slot (`Popover.Header`, the free-form body, `Popover.Footer`) arranged inline as a flex column inside the panel. It owns the panel element and its surface/border/radius/shadow, its anchoring from the injected `panelStyle` (the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback), `role="dialog"` + `aria-modal="false"`, `aria-labelledby` / `aria-describedby` (from injected `titleId`/`descriptionId`), the open/close `animate-popup-scale-in` / `animate-popup-scale-out`, and `data-state` / `data-side` / `data-align`. It assigns the panel element to the injected `panelEl` (function ref) so the root's placement, focus, `Esc`/`Tab` and outside-click logic operate on it. Because the content lives in the same teleported element as the animation, the scale animation carries the whole panel on enter/leave. Its test id falls back to its own name, `popover-content` (the slot wrapper is `popover-content__body`), and a `data-testid` passed to it wins. Every other consumer attribute reaches the panel element: `class` is merged into the panel classes, `id`, `data-*` and listeners are bound before the context-owned `id`, `role` and `aria-*`, so those still win. An `aria-label` names a panel that has no `Popover.Title` (the panel then drops the fallback `aria-labelledby` to the trigger).
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: the popover anatomy (`Popover.Header`, body content, `Popover.Footer`).
- `popover-header/popover-header.vue`: full-width header region with a bottom divider and `py var(--spacing-sm)` / `px var(--spacing-md)` padding, laid out as a row with the title/description block on the left and the close affordance on the right.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: `Popover.Title`, optional `Popover.Description`, and `Popover.Close`.
- `popover-title/popover-title.vue`: title text (`.text-title-sm`, `var(--text-default)`). Registers its element id with the injected context so `Popover.Content` can reference it via `aria-labelledby`.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: plain-text title.
- `popover-description/popover-description.vue`: supporting description text (`.text-body-xs`, `var(--text-muted)`). Optional: omit it for a title-only header. Registers its element id with the injected context so `Popover.Content` can reference it via `aria-describedby`.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: plain-text description.
- `popover-close/popover-close.vue`: close control. Renders an `IconButton` (`az az-x`, `aria-label="Close"` from the locale catalog) that calls the injected `setOpen(false)` on activation; focus returns to the trigger. Optional: omit when the popover is dismissed only by outside-click / `Esc` / a footer action.
  - Props: `ariaLabel?: string` (default `''`): accessible label for the close control, written `aria-label="Close filters"`; empty uses the locale catalog (`Close`). Two popovers on one screen can name their close buttons apart.
  - Events: _none_ (root handles `update:open`).
  - Slots: _none_.
- `popover-footer/popover-footer.vue`: full-width footer region with a top divider and `py var(--spacing-sm)` / `px var(--spacing-md)` padding. Renders its default slot as a right-aligned button group (`gap var(--spacing-xs)`). Optional.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: action buttons (e.g. Cancel / Apply).

**Context export.** `./popover` also exports `usePopoverContext` and the `PopoverContext` type (`composables/use-popover-context.ts`, `CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Popover>`.

## v-model

| Model          | Type                   | Default     | Emits         | Notes                                                                                                                                                                                                                                                                                                               |
| -------------- | ---------------------- | ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean \| undefined` | `undefined` | `update:open` | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void`. Fires on every open/closed transition: trigger toggle, `Popover.Close`, `Esc`, and outside-click. While unbound (`undefined`) the popover is uncontrolled and starts at `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values (root, trigger, floating panel): `open` | `closed`
- `data-disabled` mirrors the `disabled` prop on root and trigger
- Cursor: the trigger wrapper shows `pointer`, and `not-allowed` with `data-disabled`
- `data-size` on the floating panel mirrors `size`
- `data-side` / `data-align` on the root mirror the `side` / `align` props (`'auto'` stays as `'auto'`)
- `data-side` / `data-align` on the floating panel mirror the resolved side and alignment after flipping (`'auto'` resolves to `'bottom'` or `'top'`)

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` on the trigger and the close button.
- Keyboard map:
  - On the trigger: `Enter` / `Space` toggles the panel. When it opens (by click or key), focus **moves to the first focusable element in the panel**; when the panel has none, focus stays where it was. A panel that is open on first render (`defaultOpen`, a bound `open`) does not take focus.
  - `Esc` closes the panel and returns focus to the trigger, from anywhere (trigger or panel). An `Escape` pressed while an input method is still composing text belongs to the input method and closes nothing.
  - `Tab` from the trigger moves to the first panel control. `Shift+Tab` on the first panel control returns to the trigger and keeps the panel open. `Tab` past the last panel control closes the panel and moves focus to the next focusable element after the trigger in the page (or, inside a `Dialog` / `Drawer`, inside that overlay, wrapping to its first control), so keyboard users can always leave a non-modal popover.
  - Outside-click closes the panel; focus is not forced back to the trigger on outside-click.
  - Nested overlays: the popover joins the shared overlay layer stack (`useOverlayLayer`) while open, so only the top layer handles `Esc` and `Tab`. An outside press closes the whole chain of popovers nested in each other at once: a pointer-down outside every open popover closes them all, and one inside an outer panel closes only the popovers above that panel. Any other layer above a popover (a `Dialog` opened from its panel, a `DropdownMenu`) stops the chain, so the press is that layer's alone. A popover opened from a `Dialog` closes on `Esc` without closing the dialog. A `Select`, `MultiSelect`, `DropdownMenu`, `Combobox` or `Tooltip` opened inside the panel is a higher layer even though it teleports to `body`: a pointer-down inside its list never counts as outside the popover, and `Esc` closes that list first, the popover on the next `Esc`.
  - Tests: `popover.test.ts` › keyboard map (spec), portalled children (overlay layer stack), nested popovers.
  - A text `<input>` or `<textarea>` as the trigger control keeps its textbox role and gets none of `aria-haspopup`, `aria-expanded` or `aria-controls`, which ARIA does not allow on a textbox (`aria-allowed-attr`); a field that opens suggestions should be a `Combobox`.
- ARIA: the slotted control (or the wrapper, when the slot has none) exposes `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, with a single tab stop and in the server HTML; the floating panel (rendered by the root) uses `role="dialog"` with `aria-modal="false"`, `aria-labelledby` pointing at the `Popover.Title` id (without a title, at the trigger control's id, so the dialog always has a name, unless the consumer passes `aria-label` to `Popover.Content`) and `aria-describedby` pointing at the `Popover.Description` id (when present); `Popover.Close` is an `IconButton` with `aria-label="Close"`, or the `aria-label` the consumer passes.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including the disabled trigger state (validated via `--text-muted` / `--text-disabled` tokens).
- `motion-reduce:animate-none` on `animate-popup-scale-*`; `motion-reduce:transition-none` on `transition-colors` for hover/focus states.
- Touch target ≥40×40 px on the trigger (consumer's element: flagged in docs); the close `IconButton` follows `IconButton`'s own target sizing.
- Teleported content: the teleported `role="dialog"` panel binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- `PopoverHeader` keeps its `header` tag with `role="none"`, so an open popover does not expose a `banner` landmark (pinned by `src/test/screen-reader.test.ts`).
- WAI-ARIA patterns: `popover` (a non-modal dialog). Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a small, non-modal surface tied to a control: a `Button` trigger opens the panel, composed by part, here a header (title and close) and a free-form body.

File: `examples/popover/default.vue`

### Sizes

#### Sizes

The `size` presets side by side, each opened from its trigger: `small` (`var(--container-xs)`, 348px), `medium` (`var(--container-sm)`, 408px) and `large` (`var(--container-md)`, 472px). Without `size` the panel sizes fluidly between `var(--container-3xs)` and `var(--container-xs)`; set a size when the content needs a fixed width.

File: `examples/popover/sizes.vue`

### States

#### Disabled

Use `disabled` on the root when the panel cannot open: the trigger renders with `aria-disabled`, and the panel never opens on click, `Enter` or `Space`.

File: `examples/popover/disabled.vue`

### Content

#### Anatomy

Use it to pick the regions a panel needs; each trigger opens one combination: (a) `PopoverHeader` (title and description), a body and `PopoverFooter`, (b) a header with a title only and a body, and (c) a body alone with no header or footer. `PopoverHeader`, `PopoverDescription` and `PopoverFooter` are all optional; compose the panel by part.

File: `examples/popover/anatomy.vue`

### Layout

#### Placements

Use it to choose where the panel opens: the four vertical corners and the two inline sides (`side="end"`, `side="start"`) side by side. Every side takes `align` `start`, `center` or `end`, and `start` and `end` follow the text direction. Click a trigger to see how its panel anchors against it.

File: `examples/popover/placements.vue`

### Behavior

#### Auto placement

Use `side="auto"` for a trigger that can sit anywhere on the screen, such as a row in a scrolling list: the panel opens below its trigger, and above it when there is no room below inside the screen (or, without the top layer, the scrolling area that holds it). Here the rows near the top open below, and a row near the bottom edge of the screen opens above.

File: `examples/popover/auto-placement.vue`

### Compositions

#### Filter builder

Use it to build a filter in place: `Popover`, `Select`, `Input` and `Button` composed into a real use, not a new variant. The header carries the title, the description and the close button; the body is a New filter row (field select, operator select, value input); the footer holds Cancel and Apply. Light-dismiss stays on: `Escape` or a click outside closes it, since a draft filter is cheap to lose, while picking an option in a nested `Select`, whose menu teleports to `<body>`, counts as inside the panel. The header close, Cancel and Apply close it too, through `v-model:open`.

File: `examples/popover/filter-builder.vue`
