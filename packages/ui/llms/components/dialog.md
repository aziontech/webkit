---
title: Dialog
description: "Modal surface above the page, built on the shared Panel shell."
import: "@aziontech/ui/dialog"
structure: composition
stability: ga
url: https://design.azion.run/components/dialog
md_url: https://design.azion.run/components/dialog.md
json_url: https://design.azion.run/components/dialog.json
---

# Dialog

> Modal surface above the page, built on the shared Panel shell. `Dialog.Content` is the whole modal: it teleports to `body`, renders the dimmed overlay behind the panel, traps focus and scroll-locks the page, so the page behind cannot be clicked, scrolled or tabbed to while the dialog is open. The consumer composes a trigger and the panel regions (header, body, footer); the header gets the close (X) button on its own unless `closable` is false; the body is the only region that scrolls. Below `md` it renders as a full-width bottom sheet.

- Import (dot notation): `import Dialog from '@aziontech/ui/dialog'`
- Root only (tree-shakeable): `import DialogRoot from '@aziontech/ui/dialog-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [dialog.json](dialog.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Examples](#examples)

## Usage

The compound import leads: every part hangs off the root (`Dialog.Trigger`, `Dialog.Content`, …), and `Dialog.Header`, `Dialog.Body` and `Dialog.Footer` are the shared Panel regions, so one import builds the whole dialog.

```vue
<script setup>
  import { ref } from 'vue'
  import Button from '@aziontech/ui/button'
  import Dialog from '@aziontech/ui/dialog'

  const open = ref(false)
</script>

<template>
  <Dialog
    v-model:open="open"
    size="medium"
  >
    <Dialog.Trigger>
      <Button
        label="Delete domain"
        variant="outline"
      />
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Delete domain</Dialog.Title>
      </Dialog.Header>
      <Dialog.Body>
        <Dialog.Description>
          The domain stops serving traffic immediately. This action cannot be undone.
        </Dialog.Description>
      </Dialog.Body>
      <Dialog.Footer>
        <Button
          label="Cancel"
          variant="outline"
          @click="open = false"
        />
        <Button
          label="Delete"
          variant="danger"
        />
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
</template>
```

Tree-shaking: `@aziontech/ui/dialog-root` is the root alone (nothing attached), and every part keeps its own path (`@aziontech/ui/dialog-trigger`, `-content`, `-title`, `-description`, `-close`, and `@aziontech/ui/dialog-header`, `dialog-body`, `dialog-footer` for the regions, which resolve to the shared Panel files). There is no portal or overlay part: `dialog-content` renders both.

## When to use

- A focused, blocking modal task or confirmation that should sit centered over the page and trap focus.
- The interaction must be completed or dismissed before returning to the page.

## When not to use

- The content is a side panel or a long form that should slide from an edge, over the screen that owns it: use `drawer` (nothing inside a drawer navigates; a destination of its own is a page).
- It is small contextual content anchored to a trigger (a menu, info bubble, picker): use a popover / `dropdown-menu`.

## Do

- Do not add an overlay, a portal or a close button by hand: `Dialog.Content` renders the overlay and the portal, and the header renders the close button while `closable` is true (the default). Set `:closable="false"` only when the dialog must be answered through its footer actions.
- While an action is in flight, set `:dismissible="false"` and `:closable="false"` together so neither Escape, the overlay nor the close button can close it.
- One clear primary action; keep the body scannable.
- Bind the open state with `v-model:open`, or `:open` plus an `@update:open` handler typed `(open: boolean) => void`. The payload is always a `boolean`, so the handler needs no cast and no `Boolean(...)`.

## Related

- [drawer](drawer.md): edge-anchored panel for secondary tasks / long content.
- [dropdown-menu](dropdown-menu.md): trigger-anchored menu for actions/options.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `closable` | `boolean` | `true` | Shows the close (X) button at the end of the dialog header. False removes it; Escape and overlay click still follow `dismissible`. |
| `dismissible` | `boolean` | `true` | Light-dismiss: when true, overlay click and Escape close the dialog. It does not govern the close button; see `closable`. |
| `size` | `'small' \| 'medium' \| 'large' \| 'xlarge'` | `'medium'` | Panel max-width preset passed to the inner Panel. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | — |

- `index.ts`: the compound: the root with every part attached by `Object.assign` (`Dialog.Trigger`, `.Content`, `.Title`, `.Description`, `.Close`), plus the shared Panel regions as `Dialog.Header`, `Dialog.Body` and `Dialog.Footer`, each importable on its own as `@aziontech/ui/dialog-header`, `dialog-body` and `dialog-footer` (the same `panel-header`, `panel-body` and `panel-footer` files). It adds no component of its own. Exported at `@aziontech/ui/dialog`; the root alone is `@aziontech/ui/dialog-root`. The parts stay in the root folder (flat).

- Test ids: each part falls back to its own name (`dialog-trigger`, `dialog-content`, `dialog-title`, `dialog-description`, `dialog-close`, and `panel-header`, `panel-body`, `panel-footer` for the shared regions), and a `data-testid` passed to the part wins; the root's `data-testid` does not rename the parts. The inner overlay and shell of `dialog-content` are `dialog-content__backdrop`, `__portal` and `__panel-shell`. The close button `Dialog.Content` adds while `closable` belongs to the root: `dialog__close`, or `<root test id>__close`.

**Context export.** `./dialog` also exports `useDialogContext` and the `DialogContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Dialog>`.

### Dialog.Close

Import: `import DialogClose from '@aziontech/ui/dialog-close'`

Public sub-component `dialog-close`: the close (X) `IconButton`. `Dialog.Content` puts one at the end of its `PanelHeader` while `closable` is true, so a consumer places it by hand only in a custom header with `:closable="false"`. It always closes the dialog.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible label for the close control. Empty uses the locale catalog (`Close`). |

### Dialog.Content

Import: `import DialogContent from '@aziontech/ui/dialog-content'`

Public sub-component `dialog-content`: the modal itself. It teleports to `body` (kept mounted through the exit transition), renders the overlay (`aria-hidden`, `dialog-content__backdrop` test id; a click on it closes the dialog when `dismissible`) and the `role="dialog"` panel, traps focus, scroll-locks the page and restores focus on close. The overlay sits on the panel's layer (`z-1001`), so the overlay of a dialog opened over a drawer or another dialog covers the panel underneath as well as the page.

### Dialog.Description

Import: `import DialogDescription from '@aziontech/ui/dialog-description'`

Public sub-component `dialog-description`.

### Dialog.Title

Import: `import DialogTitle from '@aziontech/ui/dialog-title'`

Public sub-component `dialog-title`.

### Dialog.Trigger

Import: `import DialogTrigger from '@aziontech/ui/dialog-trigger'`

Public sub-component `dialog-trigger`. As-child trigger: a non-interactive inline wrapper (no `role`, no `tabindex`) that opens the dialog on the bubbling `click` and gives `aria-haspopup="dialog"` and `aria-expanded` to the slotted control, which is the one tab stop and the element focus returns to on close. When the first node in the slot is an Azion UI `Button` / `IconButton` or a native control (`button`, `a[href]`, form controls, `[role=button]`, `[tabindex]` ≥ 0), or one of those as the first node inside a `Tooltip` (the trigger looks through the `Tooltip` to its slotted control), the ARIA and `id` are merged into that control at render, so server-rendered HTML already carries them on the control; for anything else (a control nested in another component) the trigger forwards them onto the first focusable element in its slot after mount and on every update. When the slot holds no focusable element (plain text, an icon, an `Avatar`, or a `Badge` / `Tag` / `SeverityTag` without slot content), the wrapper itself becomes the control: `role="button"`, `tabindex="0"`, opening on `Enter` / `Space`; for these and for native elements this is in the server HTML too. When the slot holds a `DropdownMenuItem`, the item opens the overlay by pointer, `Enter` and `Space` with `aria-haspopup="dialog"`, the wrapper takes no role and no tab stop, and focus returns to the button of the menu; an item with `href` stays a link.

### DialogHeader

Import: `import DialogHeader from '@aziontech/ui/dialog-header'` (companion part: import it on its own, it is not attached to the compound)

### DialogBody

Import: `import DialogBody from '@aziontech/ui/dialog-body'` (companion part: import it on its own, it is not attached to the compound)

### DialogFooter

Import: `import DialogFooter from '@aziontech/ui/dialog-footer'` (companion part: import it on its own, it is not attached to the compound)

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void` and fires once per open/closed transition (trigger, `Dialog.Close`, `Esc`, overlay click). While unbound the dialog is uncontrolled and starts at `defaultOpen`. |

## States

- Visual states: `open`, `closed`. The surface has no hover, pressed or disabled look; the controls inside keep their own.
- `data-state` values: `open` | `closed`, on the root, the overlay and the panel
- `data-size` on the motion wrapper mirrors `size`, reactively (a later `size` change resizes an open dialog).
- Layout: a root with no trigger inside renders nothing in place (`empty:hidden`), so a dialog opened by `v-model:open` takes no room and adds no gap in the row, column or grid it sits in; the page keeps its size before, during and after it opens.

#### Mobile sheet, height and scroll

- Below `md` the dialog is a bottom sheet, capped at 80% of the **visible** viewport (`dvh`, not `vh`: on mobile browsers `vh` is the largest viewport with the toolbars retracted, so a `vh` sheet can extend under the URL bar with its footer off-screen).
- Exactly one element caps the sheet (the panel) and exactly one element scrolls (`panel-body`), so the title and footer actions stay reachable while the body scrolls. The motion wrapper only positions and animates; it declares no cap and no scroll of its own.
- The page behind the overlay is scroll-locked while the dialog is open, and the lock is released on close.

## Accessibility

- Keyboard map: `Enter`/`Space` on the trigger opens the dialog and moves focus into it: to the control marked `data-autofocus`, else the first form field (a text input, textarea, select, combobox or spinbutton), else the first focusable control, so a dialog that opens with a form starts in its first field rather than on the close button. On a touch screen a text field never takes that focus, since it would open the on-screen keyboard over the panel: the panel itself does. Focus is trapped: `Tab` on the last control wraps to the first and `Shift+Tab` on the first wraps to the last. `Escape` closes it (unless the consumer blocks dismissal) and focus returns to the trigger; when the dialog was opened without a `Dialog.Trigger` (controlled `v-model:open`), focus returns to whatever element held it when the dialog opened. When that element was removed while the dialog was open (a row deleted from its own dialog), focus goes to the next focusable element after the place it held, else the last one before it. An `Escape` pressed while an input method is still composing text belongs to the input method and closes nothing. A `DialogContent` with `role="alertdialog"` ignores presses on the backdrop (the alert dialog pattern); `Escape` still closes it.
- ARIA: the panel is `role="dialog"` with `aria-modal="true"`, and while it is open the page behind it is `inert` (every child of `body` that was there when it opened, except live regions and the toast regions; layers teleported from inside the dialog stay live), so a screen reader's browse mode cannot reach it either. The panel has `aria-labelledby` on the `DialogTitle` id, and `aria-describedby` on the `DialogDescription` id **only while a `DialogDescription` is mounted** (it registers itself, as in `Popover`), so the dialog never references a missing id. A consumer `role` passed to `DialogContent` (for example `role="alertdialog"` from `ConfirmDialog`) replaces `dialog`.
- Nested overlays: every open `DialogContent` joins the shared overlay layer stack (`composables/use-overlay-layer`). Only the top layer handles `Escape` and `Tab` trapping, so `Escape` in a dialog opened from a `Drawer` closes the dialog only, and a `Popover` teleported out of a dialog keeps its own `Tab` containment.
- Overlay: every open dialog renders its overlay; there is no way to open a dialog without one, so the page behind is never clickable while it is open.
- Teleported content: the portal wraps its content (overlay and panel) in a `display: contents` element that binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `dialog`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a short task or a decision that needs the whole attention of the reader: a medium modal opened from a trigger, with header, body and footer panel regions. `Dialog.Content` renders the overlay, and the header gets the close button on its own.

File: `examples/dialog/default.vue`

### Sizes

#### Sizes

The whole `size` scale side by side: `small`, `medium` (the default), `large` and `xlarge`. Each caps the panel max-width from the `md` breakpoint up; below `md` the dialog is a full-width bottom sheet whatever its `size`.

File: `examples/dialog/sizes.vue`

### Layout

#### Scroll content

Use it when the body is taller than the dialog, from `md` up: the panel stays centred above the page and bounds the surface, and `PanelBody` is the only region that scrolls, so the title and the footer actions stay put while the body moves. Open it from the trigger.

File: `examples/dialog/scroll-content.vue`

#### Scroll content mobile

The same overflowing body below `md`, where the dialog is a full-width bottom sheet capped at 80% of the visible viewport (`dvh`, so the cap follows the browser toolbars instead of the largest viewport). Use it to check three things on a phone: the body scrolls to its last row, the title stays at the top, and the footer actions stay on screen instead of sitting under the URL bar.

File: `examples/dialog/scroll-content-mobile.vue`
