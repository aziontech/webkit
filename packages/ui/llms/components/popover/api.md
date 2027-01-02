# Popover API

> The sections of [Popover](../popover.md) this page holds in full: the API of each part.

The root `Popover` renders an `inline-flex` box aligned to the middle of the line, so it is exactly as tall as its trigger: in a centred row (a header, a toolbar) the trigger lines up with its neighbours, with no baseline gap below it.

The root `Popover` owns open/closed state, anchoring/placement (exposing the computed `panelStyle`), outside-click + `Esc` dismissal, focus entry on open, Tab hand-off and focus return. Shared state flows through `provide`/`inject` (`isOpen`, `triggerId`, `contentId`, `titleId`, `descriptionId`, `setOpen`, resolved `side` and `align`, `size`, `panelStyle`, and the `panelEl` that `Popover.Content` assigns), so every sub-component is context-aware and the consumer wires nothing. The root wrapper carries `data-slot="popover"`. **`Popover.Content` renders the single teleported, animated floating panel with its content inline** (the Select / Tooltip pattern: one `<Teleport>` + `<Transition>`, so the scale animation carries the whole panel on enter/leave); the panel element carries `role="dialog"`, the surface/border/radius/shadow tokens, the open/close `animate-popup-scale-*`, `--popup-origin` (via `panelStyle`), and `data-state` / `data-side` / `data-align`, and assigns itself to the root's `panelEl` so the root's placement/focus logic operates on it. Member names mirror this component's anatomy; `Trigger` / `Content` are valid here because the popover has a real `data-state="open|closed"`.

**Context export.** `./popover` also exports `usePopoverContext` and the `PopoverContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Popover>`.

## Popover.Trigger

Import: `import PopoverTrigger from '@aziontech/ui/popover-trigger'`

as-child trigger. Reads `inject` for `isOpen`, `triggerId`, `contentId`, `setOpen`. Renders a non-interactive inline wrapper (no `role`, no `tabindex`) with the pointer cursor (`not-allowed` when disabled) that carries `data-testid`, `data-state` and `data-disabled` and toggles the panel on the bubbling `click`. It gives `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `aria-disabled` (when the root is disabled) and the trigger `id` (unless the control already has one) to the slotted control, which is the one tab stop, the anchor the popover positions against and the focus-return target. When the first node in the slot is an Azion UI `Button` / `IconButton` or a native control (`button`, `a[href]`, form controls, `[role=button]`, `[tabindex]` ≥ 0), or one of those as the first node inside a `Tooltip` (the trigger looks through the `Tooltip` to its slotted control), the ARIA and `id` are merged into that control at render, so server-rendered HTML already carries them on the control; for anything else (a control nested in another component) the trigger forwards them onto the first focusable element in its slot after mount and on every update. When the slot holds no focusable element (plain text, an icon, an `Avatar`, or a `Badge` / `Tag` / `SeverityTag` without slot content), the wrapper itself becomes the control: `role="button"`, `tabindex="0"` (`-1` when disabled), opening on `Enter` / `Space`; for these and for native elements this is in the server HTML too.
- Props: _none_.
- Events: _none_ (the root handles `update:open`).
- Slots: `default` with scope `{ isOpen: boolean }`, the consumer's trigger element. The trigger forwards aria + click; the consumer must not bind those itself.

## Popover.Content

Import: `import PopoverContent from '@aziontech/ui/popover-content'`

renders the floating panel via a single `<Teleport to="body">` + `<Transition>`, with its default slot (`Popover.Header`, the free-form body, `Popover.Footer`) arranged inline as a flex column inside the panel. It owns the panel element and its surface/border/radius/shadow, its anchoring from the injected `panelStyle` (the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback), `role="dialog"` + `aria-modal="false"`, `aria-labelledby` / `aria-describedby` (from injected `titleId`/`descriptionId`), the open/close `animate-popup-scale-in` / `animate-popup-scale-out`, and `data-state` / `data-side` / `data-align`. It assigns the panel element to the injected `panelEl` (function ref) so the root's placement, focus, `Esc`/`Tab` and outside-click logic operate on it. Because the content lives in the same teleported element as the animation, the scale animation carries the whole panel on enter/leave. Its test id falls back to its own name, `popover-content` (the slot wrapper is `popover-content__body`), and a `data-testid` passed to it wins. Every other consumer attribute reaches the panel element: `class` is merged into the panel classes, `id`, `data-*` and listeners are bound before the context-owned `id`, `role` and `aria-*`, so those still win. An `aria-label` names a panel that has no `Popover.Title` (the panel then drops the fallback `aria-labelledby` to the trigger).
- Props: _none_.
- Events: _none_.
- Slots: `default`: the popover anatomy (`Popover.Header`, body content, `Popover.Footer`).

## Popover.Header

Import: `import PopoverHeader from '@aziontech/ui/popover-header'`

full-width header region with a bottom divider and `py var(--spacing-sm)` / `px var(--spacing-md)` padding, laid out as a row with the title/description block on the left and the close affordance on the right.
- Props: _none_.
- Events: _none_.
- Slots: `default`: `Popover.Title`, optional `Popover.Description`, and `Popover.Close`.

## Popover.Title

Import: `import PopoverTitle from '@aziontech/ui/popover-title'`

title text (`.text-title-sm`, `var(--text-default)`). Registers its element id with the injected context so `Popover.Content` can reference it via `aria-labelledby`.
- Props: _none_.
- Events: _none_.
- Slots: `default`: plain-text title.

## Popover.Description

Import: `import PopoverDescription from '@aziontech/ui/popover-description'`

supporting description text (`.text-body-xs`, `var(--text-muted)`). Optional: omit it for a title-only header. Registers its element id with the injected context so `Popover.Content` can reference it via `aria-describedby`.
- Props: _none_.
- Events: _none_.
- Slots: `default`: plain-text description.

## Popover.Close

Import: `import PopoverClose from '@aziontech/ui/popover-close'`

close control. Renders an `IconButton` (`az az-x`, `aria-label="Close"` from the locale catalog) that calls the injected `setOpen(false)` on activation; focus returns to the trigger. Optional: omit when the popover is dismissed only by outside-click / `Esc` / a footer action.
- Props: `ariaLabel?: string` (default `''`): accessible label for the close control, written `aria-label="Close filters"`; empty uses the locale catalog (`Close`). Two popovers on one screen can name their close buttons apart.
- Events: _none_ (root handles `update:open`).
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible label for the close control. Empty uses the locale catalog (`Close`). |

## Popover.Footer

Import: `import PopoverFooter from '@aziontech/ui/popover-footer'`

full-width footer region with a top divider and `py var(--spacing-sm)` / `px var(--spacing-md)` padding. Renders its default slot as a right-aligned button group (`gap var(--spacing-xs)`). Optional.
- Props: _none_.
- Events: _none_.
- Slots: `default`: action buttons (e.g. Cancel / Apply).
