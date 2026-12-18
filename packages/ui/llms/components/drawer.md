# Drawer

> A panel that slides in from an edge of the screen and keeps the page behind it in view. It holds secondary work that is too large or too long-lived for a dialog: filters, a long form, the details of a row. Nothing inside a drawer navigates: no tabs, breadcrumb or links to other pages. `Drawer.Content` is the whole modal: it teleports to `body`, renders the dimmed overlay, traps focus and scroll-locks the page, so the page behind cannot be clicked or tabbed to while it is open. The header gets the close (X) button on its own unless `closable` is false. It closes on Escape and on an overlay click when `dismissible`, and returns focus to its trigger. `:modal="false"` is the one opt-out: no overlay, no focus trap, no scroll lock, for a side panel that works next to the page it talks about (as Radix `modal={false}`).

- Import: `import DrawerRoot from '@aziontech/ui/drawer-root'`
- Compound import (dot notation, not tree-shakeable): `import Drawer from '@aziontech/ui/drawer'`
- Category: overlay · Surface: app · Structure: composition
- API as JSON: [drawer.json](drawer.json)

## When to use

- A panel that slides in from a screen edge to add or edit one item of the screen behind it (a rule, an origin, a record inside a resource), while keeping that screen in view.
- The reader already stands on the screen that owns the item: the drawer is the last step of the path (rail, list, resource page, tab), never the first.
- A form needs a resource that does not exist yet (the certificate of a workload being created): the field offers to create it, and the drawer holds that resource's create form over the form, then selects it. Use it every time; never send the reader away to create it.
- The content is too large or persistent for a centered modal.

## Do

- Pick the edge (side) intentionally and keep it consistent across the app.
- The first drawer of a flow is `large`, the default and the widest: 40% of the screen. A nested drawer stacked on it is `size="medium"`, at most one, never a third. The AI assistant drawer is the one `medium` first drawer.
- Do not add an overlay, a portal or a close button by hand: `Drawer.Content` renders the overlay and the portal, and the header renders the close button while `closable` is true (the default).
- Keep the drawer modal (the default). Use `:modal="false"` only when the reader must keep reading or using the page beside the drawer, such as an assistant that answers questions about the page.
- While an action is in flight, set `:dismissible="false"` and `:closable="false"` together so nothing can close it.
- A create or edit drawer's footer holds exactly two buttons: an outlined `Cancel` and the primary action (`Save`, `Create table`, `Send invitation`), Cancel first in reading order and the primary last, at the end. Cancel closes through the same unsaved-changes guard as the close button, the overlay and Escape (OD-1129-9). A drawer that only shows information closes with one `Done`.
- Bind the open state with `v-model:open`, or `:open` plus an `@update:open` handler typed `(open: boolean) => void`. The payload is always a `boolean`, so the handler needs no cast and no `Boolean(...)`.

## Don’t

- It is a short, focused confirmation/task best centered and fully blocking: use `dialog`.
- It is a small overlay anchored to a trigger: use a popover / `dropdown`.
- It opens, configures or edits a product or a resource (Configure, Settings, Edit): navigate to the resource's page, on its settings tab.
- It needs tabs, a breadcrumb or its own navigation, or a third drawer would stack: it is a page.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [dialog](dialog.md): centered, blocking modal for focused tasks/confirmations.
- [sidebar](sidebar.md): persistent (non-overlay) side navigation.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled. |
| `closable` | `boolean` | `true` | false | Shows the close (X) button at the end of the drawer header. False removes it; Escape and overlay click still follow `dismissible`. |
| `dismissible` | `boolean` | `true` | false | Light-dismiss: when true, overlay click and Escape close the drawer. It does not govern the close button; see `closable`. |
| `modal` | `boolean` | `true` | false | Renders the overlay, traps focus and locks page scroll. False leaves the page beside the drawer usable: no overlay, no focus trap, no scroll lock, `aria-modal` false, the page stays live; Escape (while focus is inside the drawer), the close button and focus restore still work. |
| `side` | `DrawerSide` | `'end'` | false | Edge the drawer panel slides from: `start` or `end` in reading direction, or `bottom`, which rises from the foot of the screen at the height of its content. |
| `size` | `DrawerSize` | `'large'` | false | Panel width preset: `small` `--container-sm`, `medium` 30% of the screen (at least `--container-md`), `large` 40% of the screen (at least `--container-lg`), the widest and the default. A `start` or `end` drawer is the full viewport height; a `bottom` drawer the height of its content. |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | — |

## Sub-component imports

- `@aziontech/ui/drawer-close`
- `@aziontech/ui/drawer-content`
- `@aziontech/ui/drawer-description`
- `@aziontech/ui/drawer-title`
- `@aziontech/ui/drawer-trigger`
- `@aziontech/ui/drawer-header`
- `@aziontech/ui/drawer-body`
- `@aziontech/ui/drawer-footer`

## Sub-components

- `index.ts`: the compound: the root with every part attached by `Object.assign` (`Drawer.Trigger`, `.Content`, `.Title`, `.Description`, `.Close`), plus the shared Panel regions as `Drawer.Header`, `Drawer.Body` and `Drawer.Footer`, each importable on its own as `@aziontech/ui/drawer-header`, `drawer-body` and `drawer-footer` (the same `panel-header`, `panel-body` and `panel-footer` files). It adds no component of its own. Exported at `@aziontech/ui/drawer`; the root alone is `@aziontech/ui/drawer-root`. The parts stay in the root folder (flat).
- `drawer-close.vue`: Public sub-component `drawer-close`: the close (X) `IconButton`. `Drawer.Content` puts one at the end of its `PanelHeader` while `closable` is true, so a consumer places it by hand only in a custom header with `:closable="false"`. It always closes the drawer.
- `drawer-content.vue`: Public sub-component `drawer-content`: the drawer itself. It teleports to `body` (kept mounted through the exit transition), renders the overlay while `modal` (`aria-hidden`, `drawer-content__backdrop` test id; a click on it closes the drawer when `dismissible`) and the `role="dialog"` panel, traps focus and scroll-locks the page while `modal`, and restores focus on close.
- `drawer-description.vue`: Public sub-component `drawer-description`.
- `drawer-title.vue`: Public sub-component `drawer-title`.
- `drawer-trigger.vue`: Public sub-component `drawer-trigger`. As-child trigger: a non-interactive inline wrapper (no `role`, no `tabindex`) that opens the drawer on the bubbling `click` and gives `aria-haspopup="dialog"` and `aria-expanded` to the slotted control, which is the one tab stop and the element focus returns to on close. When the first node in the slot is an Azion UI `Button` / `IconButton` or a native control (`button`, `a[href]`, form controls, `[role=button]`, `[tabindex]` ≥ 0), or one of those as the first node inside a `Tooltip` (the trigger looks through the `Tooltip` to its slotted control), the ARIA and `id` are merged into that control at render, so server-rendered HTML already carries them on the control; for anything else (a control nested in another component) the trigger forwards them onto the first focusable element in its slot after mount and on every update. When the slot holds no focusable element (plain text, an icon, an `Avatar`, or a `Badge` / `Tag` / `SeverityTag` without slot content), the wrapper itself becomes the control: `role="button"`, `tabindex="0"`, opening on `Enter` / `Space`; for these and for native elements this is in the server HTML too.

- Test ids: each part falls back to its own name (`drawer-trigger`, `drawer-content`, `drawer-title`, `drawer-description`, `drawer-close`, and `panel-header`, `panel-body`, `panel-footer` for the shared regions), and a `data-testid` passed to the part wins; the root's `data-testid` does not rename the parts. The inner overlay and shell of `drawer-content` are `drawer-content__backdrop`, `__portal` and `__panel-shell`. The close button `Drawer.Content` adds while `closable` belongs to the root: `drawer__close`, or `<root test id>__close`.

**Context export.** `./drawer` also exports `useDrawerContext` and the `DrawerContext` type (`composables/use-drawer-context.ts`, `CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Drawer>`.

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                                                                                                                                                                                                        |
| -------------- | --------- | ----------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Controlled open state through `defineModel('open')`, the single declaration of `open`, so `@update:open` is typed `(value: boolean) => void`, as on `dialog` and `popover`. Fires once per transition. While unbound the drawer is uncontrolled and starts at `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state` values: `open` | `closed` (where applicable)
- Phones: below `md` the drawer is a bottom sheet (full width, 80 dvh); below `sm` it becomes a full-height, full-width sheet (`top-0`, `h-dvh`, no radius, no border). A `bottom` drawer stays a bottom sheet at every width: the height of its content up to 80 dvh, the top corners rounded, full width on a phone and centred at its `size` width from `md` up. The `PanelFooter` stays pinned under the scrolling content with full-width actions.
- Server render and hydration: the phone layout is CSS breakpoints only (`max-md:` / `md:`), so the server HTML and the hydrated DOM are identical at every width.
- `data-side` and `data-size` on the `role="dialog"` element mirror `side` and `size`, reactively; `side`, `size` and `dismissible` are read live from the root, so `:dismissible="!saving"` locks an open drawer while it saves. The width comes from utilities on the element (`data-[size=small]:md:max-w-(--container-sm)`, `medium` `max(30vw, var(--container-md))`, `large` `max(40vw, var(--container-lg))`), not a JS map or an inline `max-width`.
- Stacked: while a drawer opened after this one is still open, this drawer's panel shell carries `data-stacked` (set by `useDrawerStack`, a shared list of open drawers), and from `md` up it shifts `--spacing-lg` away from its edge (toward the start for an `end` drawer, mirrored under `dir="rtl"`; up for a `bottom` drawer), so the drawer underneath reads as a second plane. Closing the top drawer drops the attribute and the panel moves back.
- Attributes: the `Drawer` root forwards every consumer attribute to its root element; `DrawerContent` forwards its attributes to the `role="dialog"` element. Every other exported part forwards its attributes too (`inheritAttrs: false` plus a bind on its own root): `Drawer.Trigger`, `Drawer.Close` (a consumer `@click` runs beside the close), `Drawer.Title`, `Drawer.Description`, `Drawer.Header`, `Drawer.Body` and `Drawer.Footer`; `class` is merged into the part's classes, and the context-owned `id` of the title and description still wins. The root carries `data-slot="drawer"`, which a wrapper such as `ConfirmDialog` replaces with its own name.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Enter`/`Space` on the trigger opens the drawer and moves focus into it: to the control marked `data-autofocus`, else the first form field (a text input, textarea, select, combobox or spinbutton), else the first focusable control, so a drawer that opens with a form starts in its first field rather than on the close button. Focus is trapped: `Tab` on the last control wraps to the first and `Shift+Tab` on the first wraps to the last. `Escape` closes it and focus returns to the trigger, or, when opened without a `Drawer.Trigger`, to the element that held focus when it opened; when that element was removed while the drawer was open, focus goes to the next focusable element after the place it held, else the last one before it. With `:modal="false"`, `Escape` closes the drawer only while focus is inside it, so the key keeps working on the page beside it. An `Escape` pressed while an input method is still composing text belongs to the input method and closes nothing. Tests: `drawer.test.ts` › keyboard map (spec).
- ARIA: the panel is `role="dialog"` with `aria-modal="true"` (`false` with `:modal="false"`, where focus moves in on open but `Tab` is not trapped); while a modal drawer is open the page behind it is `inert` (every child of `body` that was there when it opened, except live regions and the toast regions), as in `Dialog`, and a non-modal drawer leaves it live. Tests: `drawer.test.ts` › modal. The panel has `aria-labelledby` on the `DrawerTitle` id, and `aria-describedby` on the `DrawerDescription` id only while a `DrawerDescription` is mounted.
- Nested overlays: every open `DrawerContent` joins the shared overlay layer stack, so only the top layer handles `Escape` and `Tab` trapping: `Escape` in a `ConfirmDialog` opened from the drawer closes the confirm and leaves the drawer open. Tests: `drawer.test.ts` › nested overlays.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none` on every animated element.
- Touch target ≥40×40 px where the control is interactive.
- Overlay: a modal drawer (the default) always renders its overlay, so the page behind is never clickable while it is open. The overlay sits on the panel's layer (`z-1001`), so a nested drawer's overlay covers the drawer underneath as well as the page, and the reader sees which plane is active. Tests: `drawer.test.ts` › overlay.
- Teleported content: the portal wraps its content (overlay and panel) in a `display: contents` element that binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `dialog`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a detail or an edit form beside the page, here a `large` Cache settings drawer from the end side: title and description in `Drawer.Header`, one `Field.Set` with its `Field.Legend` and `Field.Description` over a `Field.Group` of `Field`s in `Drawer.Body`, and Cancel then Save in `Drawer.Footer`. The fieldset locks while saving and the form validates on submit. The header gets the close button on its own.

File: `examples/drawer/default.vue`

### Sizes

#### Sizes

The whole `size` scale side by side: `small` (408px), `medium` (30% of the screen) and `large` (40%, the default and the widest).

File: `examples/drawer/sizes.vue`

### Layout

#### Bottom

Use `side="bottom"` for a short choice on a phone: the panel rises from the foot of the screen at the height of its content (at most 80% of it), centred at its `size` width from `md` up.

File: `examples/drawer/bottom.vue`

#### Scroll content

Use it when the content is longer than the panel: `PanelBody` scrolls inside `ScrollArea`, while the header and the footer stay at the top and the bottom of the panel flex layout. Only the body scrolls.

File: `examples/drawer/scroll-content.vue`

### Compositions

#### Nested

Use it when a field needs a resource that does not exist yet, such as a certificate for a new domain: the `large` Add domain drawer's Certificate `Select` ends in a Create certificate action row (`actionLabel` and `@action` on `Select.Content`), which opens a `medium` drawer over it with the certificate's create form. Saving the child adds the certificate, selects it in the parent and closes, leaving the parent as it was; the parent steps back while the child is open. One nested drawer at most, never a third.

File: `examples/drawer/nested.vue`
