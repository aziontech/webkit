---
title: Popover
description: "Anchored, **non-modal** overlay that opens from a consumer-supplied trigger and renders rich, interactive content, a header (title + optional description + close), a free-form body, and a footer for actions, in a floa…"
import: "@aziontech/ui/popover"
structure: composition
stability: ga
url: https://design.azion.run/components/popover
md_url: https://design.azion.run/components/popover.md
json_url: https://design.azion.run/components/popover.json
---

# Popover

> Anchored, **non-modal** overlay that opens from a consumer-supplied trigger and renders rich, interactive content, a header (title + optional description + close), a free-form body, and a footer for actions, in a floating panel anchored to the trigger. Use for inline forms, filter builders, and contextual detail or confirmation that needs interactive children. Unlike `tooltip` (plain text, non-interactive) and `dialog` (modal, centered, focus-trapped), the popover leaves the page interactive, anchors to its trigger, and closes on `Esc` or outside-click. It differs from `dropdown-menu`, which renders a menu of selectable options rather than free-form content.

- Import (dot notation): `import Popover from '@aziontech/ui/popover'`
- Root only (tree-shakeable): `import PopoverRoot from '@aziontech/ui/popover-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [popover.json](popover.json)

## Usage

```vue
<script setup>
  import Popover from '@aziontech/ui/popover'
  import Button from '@aziontech/ui/button'
</script>

<template>
  <Popover>
    <Popover.Trigger>
      <Button variant="secondary">Open popover</Button>
    </Popover.Trigger>

    <Popover.Content>
      <Popover.Header>
        <Popover.Title>Popover title</Popover.Title>
        <Popover.Close />
      </Popover.Header>

      <div class="p-(--spacing-md) text-body-sm text-(--text-default)">
        Compose any content here — the body is a free-form slot.
      </div>
    </Popover.Content>
  </Popover>
</template>
```

Tree-shaking alternative: the standalone root + each sub-component from its own entry (no `Object.assign` compound pulled in):

```vue
<script setup>
  import Popover from '@aziontech/ui/popover-root'
  import PopoverTrigger from '@aziontech/ui/popover-trigger'
  import PopoverContent from '@aziontech/ui/popover-content'
  import PopoverHeader from '@aziontech/ui/popover-header'
  import PopoverTitle from '@aziontech/ui/popover-title'
  import PopoverDescription from '@aziontech/ui/popover-description'
  import PopoverClose from '@aziontech/ui/popover-close'
  import PopoverFooter from '@aziontech/ui/popover-footer'
</script>
```

## When to use

- Use Popover for rich or interactive content (a form, actions) opened by a click and closed on purpose; a one-line hint is a Tooltip and a read-only hover preview is a HoverCard.
- Interactive content anchored to a trigger while the page stays usable: an inline form, a filter builder, a quick edit of one field.
- Contextual detail or a light confirmation that needs buttons or links inside it.

## When not to use

- A short, non-interactive hint on hover or focus: use `tooltip`.
- A list of actions or options to pick from: use `dropdown-menu`.
- Choosing a form value from a list: use `select`.
- A blocking task that must be completed or cancelled first: use `dialog`.
- A long form or a secondary workflow: use `drawer`.

## Do

- Place `Popover.Trigger` first and `Popover.Content` after it. The trigger wires `aria-expanded`, `aria-controls` and the click toggle onto your element, so don't bind them yourself.
- Let `Popover.Trigger` show the pointer: its wrapper sets `cursor-pointer` (`cursor-not-allowed` when disabled), so a `Tag`, `Avatar` or icon slotted in reads as clickable. Don't put `cursor-pointer` on the slotted Azion UI component: `azion-ui/no-style-override` blocks it.
- Include a `Popover.Title`. The panel takes its accessible name from it through `aria-labelledby`.
- Set `size` for forms and filter builders so the panel doesn't resize as content changes. Without it, the panel sizes fluidly between the `--container-3xs` and `--container-xs` tokens.
- Use `side="auto"` for triggers that can sit near a viewport edge.
- Use `side="end"` (or `"start"`) for a trigger in a narrow column or a sidebar, where the panel should open beside the trigger instead of covering the content below it. `start` and `end` follow the text direction, so the panel opens on the inline end in both `ltr` and `rtl`. Type a side held in a variable with the exported `PopoverSide` (and `PopoverAlign` for the alignment), never a cast.
- Bind the open state with `v-model:open` (or `:open` + `@update:open`, whose handler receives a `boolean`).
- Set `dismissible` to `false` only when an outside click would discard input. Then give the user a way out: `Popover.Close` or a footer action.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `width` is now `size`.
- `placement` is now `side`; values: `left` → `start`, `right` → `end`; a combined value splits into props (`top-start` → `side="top"` `align="start"`).
- `offset` is now `sideOffset`.

## Related

- [tooltip](tooltip.md): plain text only and non-interactive; opens on hover and focus, not on click.
- [dropdown-menu](dropdown-menu.md): same trigger and anchoring model, but renders option rows and emits `select`.
- [dialog](dialog.md): modal and centered, traps focus and locks scroll; the popover does neither.
- [drawer](drawer.md): edge-anchored modal panel for longer content.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `PopoverSide \| 'auto'` | `'bottom'` | Side of the trigger the panel opens on, flipped when it does not fit; `'start'` and `'end'` fall back below, then above, the trigger when neither horizontal side fits (a phone); `'auto'` opens below, or above when there is no room below inside the clipping boundary (the viewport for a top-layer panel; the window, or the scrolling ancestor that holds the trigger, for the script fallback). |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Alignment along the trigger edge. |
| `sideOffset` | `number` | `4` | Pixel gap between the trigger and the panel. |
| `disabled` | `boolean` | `false` | Prevents the trigger from opening the panel and applies disabled tokens. |
| `size` | ``PopoverSize` (`'small' \| 'medium' \| 'large'`)` | `undefined` | Panel width preset mapped to container tokens: `'small'` (`var(--container-xs)`), `'medium'` (`var(--container-sm)`), `'large'` (`var(--container-md)`). When omitted, the panel sizes fluidly between `var(--container-3xs)` and `var(--container-xs)`. Same name as the size preset of `Dialog`, `Drawer` and `ConfirmDialog`. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled (`v-model:open` unbound). |
| `dismissible` | `boolean` | `true` | Light-dismiss: when `true`, the panel closes on outside-click, `Esc` and a scroll that moves the trigger. Set `false` to keep it open until the trigger or `PopoverClose` closes it. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Place `<Popover.Trigger>` followed by `<Popover.Content>`. |

### Parts

Props, events and slots of each part: [popover/api.md](popover/api.md).

- `Popover.Trigger`: `@aziontech/ui/popover-trigger`
- `Popover.Content`: `@aziontech/ui/popover-content`
- `Popover.Header`: `@aziontech/ui/popover-header`
- `Popover.Title`: `@aziontech/ui/popover-title`
- `Popover.Description`: `@aziontech/ui/popover-description`
- `Popover.Close`: `@aziontech/ui/popover-close`
- `Popover.Footer`: `@aziontech/ui/popover-footer`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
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

- Keyboard map:
  - On the trigger: `Enter` / `Space` toggles the panel. When it opens (by click or key), focus **moves to the first focusable element in the panel**; when the panel has none, focus stays where it was. On a touch screen a text field never takes that focus, since it would open the on-screen keyboard over the panel: the panel itself does. A panel that is open on first render (`defaultOpen`, a bound `open`) does not take focus.
  - `Esc` closes the panel and returns focus to the trigger, from anywhere (trigger or panel). An `Escape` pressed while an input method is still composing text belongs to the input method and closes nothing.
  - `Tab` from the trigger moves to the first panel control. `Shift+Tab` on the first panel control returns to the trigger and keeps the panel open. `Tab` past the last panel control closes the panel and moves focus to the next focusable element after the trigger in the page (or, inside a `Dialog` / `Drawer`, inside that overlay, wrapping to its first control), so keyboard users can always leave a non-modal popover.
  - Outside-click closes the panel; focus is not forced back to the trigger on outside-click.
  - Nested overlays: the popover joins the shared overlay layer stack (`useOverlayLayer`) while open, so only the top layer handles `Esc` and `Tab`. An outside press closes the whole chain of popovers nested in each other at once: a pointer-down outside every open popover closes them all, and one inside an outer panel closes only the popovers above that panel. Any other layer above a popover (a `Dialog` opened from its panel, a `DropdownMenu`) stops the chain, so the press is that layer's alone. A popover opened from a `Dialog` closes on `Esc` without closing the dialog. A `Select`, `MultiSelect`, `DropdownMenu`, `Combobox` or `Tooltip` opened inside the panel is a higher layer even though it teleports to `body`: a pointer-down inside its list never counts as outside the popover, and `Esc` closes that list first, the popover on the next `Esc`.
  - A text `<input>` or `<textarea>` as the trigger control keeps its textbox role and gets none of `aria-haspopup`, `aria-expanded` or `aria-controls`, which ARIA does not allow on a textbox (`aria-allowed-attr`); a field that opens suggestions should be a `Combobox`.
- ARIA: the slotted control (or the wrapper, when the slot has none) exposes `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, with a single tab stop and in the server HTML; the floating panel (rendered by the root) uses `role="dialog"` with `aria-modal="false"`, `aria-labelledby` pointing at the `Popover.Title` id (without a title, at the trigger control's id, so the dialog always has a name, unless the consumer passes `aria-label` to `Popover.Content`) and `aria-describedby` pointing at the `Popover.Description` id (when present); `Popover.Close` is an `IconButton` with `aria-label="Close"`, or the `aria-label` the consumer passes.
- Touch target: the trigger is the consumer's control and keeps its own target; the close `IconButton` follows `IconButton`'s own target sizing.
- Teleported content: the teleported `role="dialog"` panel binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- `PopoverHeader` and `PopoverFooter` keep their `header` and `footer` tags with `role="none"`, so an open popover does not expose a `banner` or `contentinfo` landmark.
- WAI-ARIA patterns: `popover` (a non-modal dialog). Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

7 examples: Default, Sizes, Disabled, Anatomy, Placements, Auto placement, Filter builder. Each one with its summary and code: [popover/examples.md](popover/examples.md).
