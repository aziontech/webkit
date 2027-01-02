---
title: Panel
description: "The shell inside an overlay: a sized surface with a header for the title and the close control, a body that scrolls and a footer for the actions."
import: "@aziontech/ui/panel"
structure: composition
stability: ga
url: https://design.azion.run/components/panel
md_url: https://design.azion.run/components/panel.md
json_url: https://design.azion.run/components/panel.json
---

# Panel

> The shell inside an overlay: a sized surface with a header for the title and the close control, a body that scrolls and a footer for the actions. `DialogContent` and `DrawerContent` lay their regions out with it, and a page can render it on its own as a static preview of an overlay.

- Import (dot notation): `import Panel from '@aziontech/ui/panel'`
- Root only (tree-shakeable): `import PanelRoot from '@aziontech/ui/panel-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [panel.json](panel.json)

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import Panel from '@aziontech/ui/panel'
</script>

<template>
  <Panel size="medium">
    <Panel.Header>
      <h2 class="text-title-lg text-(--text-default)">Cache settings</h2>
    </Panel.Header>
    <Panel.Body>
      <p class="text-body-sm text-(--text-muted)">
        Objects are cached at the edge for the TTL set on each rule.
      </p>
    </Panel.Body>
    <Panel.Footer>
      <Button
        label="Cancel"
        variant="outline"
      />
      <Button
        label="Save"
        variant="primary"
      />
    </Panel.Footer>
  </Panel>
</template>
```

Tree-shaking: `@aziontech/ui/panel-root` is the root alone, and `panel-header`, `panel-body` and `panel-footer` keep their own paths.

## When to use

- Laying out the regions inside `DialogContent` or `DrawerContent`: `PanelHeader` for the title (the overlay adds its close control), `PanelBody` for the body that scrolls, `PanelFooter` for the actions.
- A static preview of an overlay surface outside a live overlay, for example a frozen dialog on a docs or marketing page.

## When not to use

- The surface has to open over the page and trap focus: use `dialog`.
- The surface slides in from a screen edge: use `drawer`.
- Rich content anchored to a trigger that leaves the page interactive: use `popover`.
- A card in the page layout, with header, content and footer slots: use `card`.

## Do

- Inside a dialog or drawer, use only `PanelHeader`, `PanelBody` and `PanelFooter`. The overlay already renders the `Panel` root, so a second `Panel` inside it nests two shells.
- Put long content in `PanelBody`. It is the only region that scrolls; the header and footer stay in place, and the body fades its top and bottom edges while there is more to scroll to (the `ScrollArea` fade, sized by the distance left on each side).
- Put the actions straight into `PanelFooter`. It end-aligns them by default (`justify-end`), so a footer needs no wrapper row to push them to the end, and the primary action goes last. A footer with an action at the start gives that action `me-auto`, or passes `class="justify-between"`.
- `PanelBody` is the dominant block. Its copy defaults to `.text-body-sm` (14px) in `var(--text-default)`, its padding (`var(--spacing-lg)`) is larger than the header and footer block padding (`var(--spacing-md)`), and it is at least `min-h-24` tall, so a one-line body still reads taller than the header and footer bands. The extra height falls after the text. Children with their own text class keep it.
- `size` caps the max width (`small`, `medium`, `large`, `xlarge` map to the `--container-sm` / `--container-xl` / `--container-2xl` / `--container-4xl` tokens; `xlarge` is the fourth step for a dialog that holds a table). `sizeAtMd` applies that cap from `md` up only and is meant for the dialog's mobile bottom sheet.
- `Panel` has no open state, no dismissal and no focus management. Don't use it alone as a modal.

## Related

- [dialog](dialog.md): renders a `Panel` inside `DialogContent`; compose the `Panel*` regions directly in it.
- [drawer](drawer.md): renders a `Panel` inside `DrawerContent`; there `PanelBody` scrolls through a `ScrollArea`.
- [card](card.md): in-page card with header, content and footer slots. `Panel` is the elevated overlay shell, with a large shadow and max-width presets.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `'small' \| 'medium' \| 'large' \| 'xlarge'` | `'medium'` | Max width of the panel shell. |
| `sizeAtMd` | `boolean` | `false` | When true, the `size` max-width applies from `md` up only (dialog mobile bottom sheet). |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | — |

- `index.ts`: the compound: `Panel` with `Panel.Header`, `Panel.Body` and `Panel.Footer` attached by `Object.assign`, exported at `@aziontech/ui/panel`; the root alone is `@aziontech/ui/panel-root`.

- Test ids: each region falls back to its own name (`panel-header`, `panel-body`, `panel-footer`) and a `data-testid` passed to the region wins; the shell's `data-testid` does not rename the regions.

**Context export.** `./panel` also exports `usePanelContext` and the `PanelContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Panel>`.

### Panel.Body

Import: `import PanelBody from '@aziontech/ui/panel-body'`

Public sub-component `panel-body`. Inside a drawer it wraps its content in a `ScrollArea` (`panel-body`) around the padded region (`panel-body__content`).

### Panel.Footer

Import: `import PanelFooter from '@aziontech/ui/panel-footer'`

Public sub-component `panel-footer`. Its direct children are the actions, end-aligned by default (`justify-end`); a consumer `class` with another `justify-*` replaces it.

### Panel.Header

Import: `import PanelHeader from '@aziontech/ui/panel-header'`

Public sub-component `panel-header`. Inside `DialogContent` / `DrawerContent` it appends the overlay's close button after its content (the content then sits in one flex row that keeps its own start/end spread), while the overlay's `closable` is true; the button stays at the top end corner when the title takes more lines or a description follows it; a `PanelHeader` of a nested `Panel` gets nothing. Standalone it renders only its slot.

## States

- Visual states: `default`; `focus-visible` on a scrolling `PanelBody`. The panel does not open or close; the overlay around it (`dialog`, `drawer`) owns that state.
- `data-width` on the root carries the resolved width: `small` | `medium` | `large` | `xlarge`, the same with `-md` when `sizeAtMd` is set, or `fluid` when the internal `data-fluid` attribute is passed (Drawer). Tailwind `data-[width=…]:` variants map it to the container tokens; there is no JS class map.
- Responsive: `PanelBody` is the `@container/panel`, so the content of a dialog or a drawer lays out for the panel width. From `sm` up the `PanelFooter` end-aligns its actions. Below `sm` it wraps, stretches its direct children to equal widths (`max-sm:*:flex-1`), never narrower than a child's own content (`max-sm:*:min-w-fit!`, so a button's label and keycap never clip and a row that cannot hold them wraps), and pads the bottom by `env(safe-area-inset-bottom)`. A footer the consumer stacks as a column (`flex-col`) keeps every child at its own height (`max-sm:[&.flex-col]:*:flex-none`), so stacked buttons never collapse below their drawn height. Stacked actions keep DOM order, with the primary action last, at the bottom nearest the thumb, so the screen order is the focus order in every Dialog, Drawer and ConfirmDialog footer.

## Accessibility

- Keyboard map: none of its own, except that `Tab` reaches a scrolling `PanelBody` with nothing focusable inside, where the arrow keys scroll it.
- ARIA: the root is a plain `div` with no role, and `PanelHeader` is a `header` with `role="none"`; the overlay around the panel sets the role and the accessible name.
- Attributes: `Panel`, `PanelHeader`, `PanelBody` and `PanelFooter` forward every consumer attribute (`id`, `aria-*`, `data-*`, listeners) to their own root; `class` is merged into the part's classes. The root carries `data-slot="panel"`.
- Scroll region: when `PanelBody` (outside a drawer's `ScrollArea`) overflows and holds nothing focusable, it takes `tabindex="0"` with an inset focus ring, so a keyboard user can scroll it (WCAG 2.1.1, axe `scrollable-region-focusable`); it is measured on resize and on content changes, and keeps the tab stop until the first measurement (the server markup, before hydration).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to draw the shell a dialog or drawer renders around its content on a static surface: a medium panel with a header, a body and a footer of actions at its end, with the same title role.

File: `examples/panel/default.vue`

### Sizes

#### Sizes

The whole `size` scale side by side, to pick the width cap for an overlay: `small` for a confirmation, `medium` (the default) for a form, `large` for a form with sections or code, and `xlarge` for a table. The size caps the max width only; the panel never grows past its container.

File: `examples/panel/sizes.vue`
