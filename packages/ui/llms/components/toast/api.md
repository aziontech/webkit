# Toast API

> The sections of [Toast](../toast.md) this page holds in full: how it works, props, events and slots, the API of each part.

## Overview

Each notification is a self-dismissing card that stacks in a corner, animates in and out, and is announced to assistive technology: without stealing focus. Unlike the sibling [`Alert`](../alert.md), which is an **inline** banner the consumer places in the document flow and controls with `v-model`-style props, Toast is a **transient overlay** stack driven by an imperative call and a shared reactive store, so the call site needs no local visibility state and no markup of its own. The interaction model follows the established mount-once toast pattern (a single anchored region + imperative trigger + auto-dismiss stack that groups collapsed and expands on hover), built on our tokens, our semantic animation utilities, and our composition conventions; nothing is inherited from any external library. Each severity tints only its leading **icon** via the matching `-mark` token (`var(--success-mark)` / `var(--warning-mark)` / `var(--danger-mark)` / `var(--info-mark)`, the status icon on a surface) over the shared `var(--bg-surface-raised)` surface.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `'top-start' \| 'top-center' \| 'top-end' \| 'bottom-start' \| 'bottom-center' \| 'bottom-end'` | `'bottom-end'` | Corner (or edge-center) the stack is anchored to; `start` and `end` follow the reading direction. |
| `duration` | `number` | `4000` | Default auto-dismiss time in ms each toast inherits; a per-toast `duration` overrides it, and `0` keeps the toast until dismissed. |
| `max` | `number` | `3` | Maximum simultaneously visible toasts per corner before the rest queue behind. |
| `expand` | `boolean` | `false` | Lay the stack out fully expanded with a gap; when `false` the resting stack overlaps into a peek. |
| `closable` | `boolean` | `false` | Show an always-visible close control on every toast; a per-toast `closable` option overrides it. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | { toast, dismiss } | Optional override for a single toast's body. `toast` is the store entry (`{ id, severity, loading?, message, description?, action?, actions?, duration, progress? }`); `dismiss` dismisses that entry. When omitted, the `Toaster` composes `ToastItem` + `Title`/`Description`/`Action`/`Close` from the entry, rendering one `Action` per entry of `actions` (the first two) or the single `action` in a row under the message and description (`data-testid` `${testId}__actions`, absent when the entry has no action), a `Progress` row when the entry has `progress`, and the `Close` control alone in `ToastItem`'s `trailing` slot when the toast is closable. The card's height is re-measured whenever it resizes, so the stack never overlaps a card whose content grows after it appears. |

- `toast.vue`: the mount-once region, at the component root. `<Teleport to="body">` + a fixed-positioned, `position`-anchored container that renders the live `<TransitionGroup>` stack of `ToastItem`s from the injected store; a region for each of the six positions is in the DOM (empty, zero height) before the first toast. The visible regions are not live regions: next to them the Toaster keeps two visually hidden live regions, `__live-polite` (`role="status"`, `aria-live="polite"`) and `__live-assertive` (`role="alert"`, `aria-live="assertive"`), both `aria-atomic="true"` and in the DOM before the first toast. When a toast arrives, or its message, description or severity changes, its text (message, then description) is written to `__live-assertive` for `danger` and to `__live-polite` for every other severity; progress steps and other in-place updates are not announced. A region that holds toasts is `role="region"` named `Notifications (Alt+T)` from the locale catalog (`toast.region`); an empty one has no role, so empty corners add no landmarks. Props `position?: ToastPosition` (default `'bottom-end'`), `duration?: number` (default `4000`, ms: the stack-wide default each toast inherits unless its own `duration` overrides), `max?: number` (cap the number of simultaneously visible toasts; the rest queue behind until a slot frees), `expand?: boolean` (when `false`, the default, stacked toasts overlap into a peek; when `true`, they lay out fully expanded with a gap), `closable?: boolean` (default `false`; when `true`, every toast shows an always-visible close control unless its own `closable` option overrides). Exposes a scoped `default` slot (`{ toast, dismiss }`) for a bespoke body; falls back to composing `ToastItem` from the store entry. This is the public root attached to the compound as `Toast`.

The imperative API is backed by a small reactive store composable, declared here (undeclared composables are forbidden):

- `composables/use-toast-store.ts`: a singleton reactive store (one module-level reactive list of toast entries) exposing `add(entry)`, `update(id, patch)`, `dismiss(id?)`, and the reactive `toasts` list. The exported `toast()` function and its shortcuts (`success`/`error`/`info`/`warning`/`loading`/`progress`/`promise`/`dismiss`) are thin wrappers over `add`/`update`/`dismiss`; the `Toaster` injects the same store to render the stack. Lives in the component's `composables/` folder, beside `injection-key.ts`.

**Context export.** `./toast` also exports `useToastContext` and the `ToastContext` type (the toast store the `Toaster` provides), so an app can write its own context-aware part without a fork; the composable throws a clear error outside the `Toaster`.

## Toast.Item

Import: `import ToastItem from '@aziontech/ui/toast-item'`

a single notification card (outer flex row, `items-start` so the content column and its `trailing` close control start on the title's line; the leading icon and the content column sit in an inner `items-start` group, and the icon box is one line tall (`h-[1lh]`) so the typed icon or the `loading` `Spinner` centres on the title's line: its single line on a one-line toast, the first line on a multi-line one. The `trailing` region carries a negative block margin (`-my-(--spacing-2xs)`) so the 28px close control does not inflate a one-line card, and a negative inline-end margin (`-me-(--spacing-xs)`) so the control sits optically flush with the card's padding; height adapts to content). All typography and spacing come from tokens (`text-title-sm` / `text-body-xs`, `var(--spacing-*)`), no raw sizes or line-heights. An optional leading severity icon: an Azion glyph by `severity` sized with the `text-label-md` token (14px, the title's size) (`az az-check` / `az az-circle-info` / `az az-triangle-alert` / `az az-circle-alert`); the `neutral` severity has **no** icon, and a `loading` toast renders a `Spinner` in its place. Followed by a content column (`Title` + optional `Description`) in the `default` slot, and an end-aligned `trailing` slot for the `Close` control (the `Toaster` puts the actions in a row under the description). `role="status"` (or `role="alert"` for `danger`). Props `severity?: ToastSeverity` (`'neutral' | 'info' | 'success' | 'warning' | 'danger'`, default `'neutral'`) and `loading?: boolean` (default `false`; a spinner replaces the leading icon, `aria-busy`). Slots: `default` (title, description, progress and the actions row) and `trailing` (close); the `Toaster` fills both, standalone it renders just the shell. Reflects `data-severity` and `data-loading`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'neutral'` | Colour meaning; drives the leading icon and its color. |
| `loading` | `boolean` | `false` | Work in progress: a spinner replaces the leading icon. |

## Toast.Title

Import: `import ToastTitle from '@aziontech/ui/toast-title'`

the primary line of a toast (`text-body-xs` `var(--text-default)`). Renders its default slot as the title text; standalone markup + testId justify the part.

## Toast.Description

Import: `import ToastDescription from '@aziontech/ui/toast-description'`

the supporting line below the title (`text-body-xs` `var(--text-muted)`). Renders its default slot; standalone markup + testId justify the part.

## Toast.Action

Import: `import ToastAction from '@aziontech/ui/toast-action'`

the inline action control, rendered as the Azion UI `Button` (`variant="ghost"`, `size="small"`). Prop `label: string`. Emits `click: [event: MouseEvent]`. Justified because it owns the button wiring + a11y for the action affordance.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` |  | **Required.** Visible label of the action control. |

## Toast.Close

Import: `import ToastClose from '@aziontech/ui/toast-close'`

the dismiss control, rendered as the Azion UI `IconButton` (`az az-x`, `variant="ghost"`, `size="small"`, `aria-label="Close notification"`). Emits `click: [event: MouseEvent]`. Justified because it owns its glyph, touch target, focus ring, and a11y label.
