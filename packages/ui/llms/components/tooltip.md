# Tooltip

> Surfaces a short hint anchored to a trigger element when the user hovers, focuses, or long-presses it. Use for icon-only buttons, abbreviations, or any control whose meaning is not obvious from its label alone. **Not** for rich content or interactive children: use `popover` instead.

- Import: `import Tooltip from '@aziontech/ui/tooltip'`
- Category: overlay · Surface: app · Structure: monolithic
- API as JSON: [tooltip.json](tooltip.json)

## When to use

- Use Tooltip for a one-line plain-text name or hint on a control, shown on hover or focus; it cannot hold links. For rich or interactive content opened by a click use Popover; for a read-only rich preview on hover use HoverCard.
- Naming an icon-only control on hover and focus.
- Revealing the full text of a truncated label, or expanding an abbreviation.
- One short, plain-text hint that the user can do without.

## Do

- Wrap a focusable element. The tooltip opens on the wrapper's `focusin`, and the wrapper itself is not focusable.
- Keep `content` to a few words (about 80 characters at most): a name, a shortcut or an abbreviation, as plain text. Never an explanation.
- The tooltip describes its trigger (`aria-describedby`) but does not name it. Icon-only triggers still need their own accessible name.
- Use `disabled` to suppress the tooltip. An empty `content` also blocks opening, but it reads as a bug.
- Keep the default `delay` (200 ms) unless a dense toolbar needs a longer one.
- Bind the open state with `v-model:open`, or `:open` plus an `@update:open` handler typed `(open: boolean) => void`. The payload is always a `boolean`, so the handler needs no cast and no `Boolean(...)`.

## Don’t

- The content has links, buttons or more than one line of structure: use `popover`.
- An explanation, an info glyph, or anything over a few words (about 80 characters): use `hint`.
- A read-only rich preview (a definition, a glossed term in documentation prose): use `hover-card`.
- Guidance or errors the user needs to complete a field: use `field-error`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [popover](popover.md): click-opened, interactive, with a header, body and footer.
- [hint](hint.md): the info glyph that opens a short note on click; use it for explanations, never a tooltip.
- [hover-card](hover-card.md): read-only rich preview on hover or focus; DocMarkdown's `<Tooltip>` tag renders one.
- [icon-button](icon-button.md): the most common trigger; it still needs its own `ariaLabel`.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `content` | `string` | `—` | true | Plain text shown inside the tooltip. |
| `side` | `'top' \| 'bottom' \| 'start' \| 'end' \| 'auto'` | `'top'` | false | Side of the trigger the tooltip opens on, flipped when it does not fit; `'auto'` takes the first side that fits, in the order top, bottom, end, start, inside the clipping boundary. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | false | Alignment along the trigger edge. |
| `sideOffset` | `number` | `8` | false | Pixel gap between the trigger and the tooltip. |
| `delay` | `number` | `200` | false | Hover-open delay in milliseconds. |
| `disabled` | `boolean` | `false` | false | Disables tooltip activation. |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled. |
| `lang` | `string` | `''` | false | BCP 47 language tag of `content` when it differs from the page; set as the panel's `lang` attribute (a sidebar rail names an English-only row on a translated page this way). Empty takes the page language. |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The trigger element. Tooltip anchors to its bounding box. |

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                                                                                                                                                                                               |
| -------------- | --------- | ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void` and fires once per open/closed transition (hover, focus, `Esc`). While unbound the tooltip is uncontrolled and starts at `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`
- `data-state` values: `open` | `closed`
- `data-disabled` mirrors the `disabled` prop
- `data-side`: `top` | `bottom` | `start` | `end`, the side the panel landed on after flipping, on the trigger wrapper and the panel
- `data-align`: `start` | `center` | `end`, the alignment the panel landed on
- `start` and `end` follow the text direction: under `dir="rtl"`, `side="start"` opens on the right and `align="start"` lines the panel up with the trigger's right edge
- `data-anchored` on the panel once its opening position has landed: the flag that lets a re-anchor animate while the entrance stays the open animation

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` on the trigger wrapper.
- Hoverable (WCAG 1.4.13): the panel takes the pointer. Leaving the trigger closes the tooltip after a 100 ms grace, and entering the panel within the grace keeps it open (so text can be read under magnification); leaving the panel closes it after the same grace. Tests: `tooltip.test.ts` › hoverable content.
- Touch: a long-press (500 ms `pointerdown` with `pointerType` `touch`) opens the tooltip; it hides 1.5 s after the finger lifts. A mouse press never opens it.
- Keyboard map: `Tab` onto the trigger opens the tooltip at once (no hover delay); `Escape` closes it and focus stays on the trigger; pressing the trigger (a click, or `Enter`/`Space` on a button) closes it, and it stays closed until the pointer leaves; `Tab` away closes it; the tooltip never takes or traps focus. Only keyboard focus opens it, decided by the browser's own modality: focus that does not match `:focus-visible` (a pointer press, or a script after one) does not open it, and a pointer press on the trigger is the fallback where `:focus-visible` is unsupported (the hover delay still applies); nor does focus a popup that does not hold the trigger (a `Popover`, `Dialog`, menu or list) hands back to a control that opens a popup (`aria-haspopup`, or `aria-expanded`), as when the popup closes with `Escape`. A `Tab` out of an inline listbox, a menu or a non-modal panel onto any other trigger opens it as usual. `Escape` is taken only while the tooltip is open: closing removes the trigger's `aria-describedby` at once, and a page that reads open overlays (`useEscapeToCancel`) counts a tooltip only while a control still points to it, so the next `Escape` reaches the page even while the leave animation runs. A tooltip closed by `Escape` stays closed while the pointer rests on the trigger (a browser fires `mouseenter` when the panel disappears under a still pointer); it opens on hover again only after the pointer leaves the trigger and comes back, and on the next focus as usual. Tests: `tooltip.test.ts` › keyboard map (spec), focus that is not keyboard focus.
- One at a time: a tooltip that opens on hover, focus or long-press closes the one that was open, so tabbing or moving the pointer along a row of triggers never leaves two panels over the content. A tooltip the parent holds open through `v-model:open` or `defaultOpen` is not counted, so it stays open. Tests: `tooltip.test.ts` › one tooltip at a time.
- Nested overlays: while open, the tooltip joins the shared overlay layer stack (`useOverlayLayer`) as a transient layer (it never takes focus, so it does not pause a dialog's focus trap). Inside a `Dialog`, `Drawer` or `Popover`, the first `Escape` closes only the tooltip; the next one reaches the host. Tests: `tooltip.test.ts` › inside an open Dialog, Escape closes only the tooltip.
- ARIA: `role="tooltip"` on the panel; the slotted control references the panel via `aria-describedby` (merged into an Azion UI `Button` / `IconButton` or native control at render, otherwise forwarded onto the first focusable element in the slot after mount; on the wrapper only when the slot has none). The wrapper itself has no `role` and no tab stop. `aria-hidden="true"` when `data-state="closed"`.
- Contrast ≥4.5:1: text against surface verified in both light and dark modes.
- `motion-reduce:animate-none` on the panel; reduced-motion users get instant show/hide.
- Touch target ≥40×40 px on the trigger (the consumer's responsibility: flag in docs).
- Teleported content: the teleported `role="tooltip"` panel binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `tooltip`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to name an icon-only button. The tooltip opens when the person hovers or focuses the copy button.

File: `examples/tooltip/default.vue`

### States

#### Disabled

Use `disabled` to turn the hint off while the trigger stays usable. The trigger renders, and no hint appears on hover or focus.

File: `examples/tooltip/disabled.vue`

### Layout

#### Placements

Use it to pick the side a tooltip opens on. The four sides are shown side by side, each on a directional arrow trigger; hover or focus each icon button to compare them. `start` and `end` follow the text direction.

File: `examples/tooltip/placements.vue`

### Behavior

#### Auto placement

Use `side="auto"` when the trigger can sit near any edge, as in a scrolling list. It takes the first side that fits, in the order top, bottom, end, start, inside the window or the scrolling area that holds it. Here the first row has no room above, so its tooltip opens below; the others open above. The resolved side is in `data-side`.

File: `examples/tooltip/auto-placement.vue`
