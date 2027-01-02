---
name: alert
category: feedback
structure: monolithic
status: implemented
spec_version: 13
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=478-892
  node_id: 478:892
checksum: dece7d038e995d49e6320f55eae725b9897afacc4de69d39b74b79e4ae9b1ad3
created: 2026-05-22
last_updated: 2026-12-28
---

# Alert — Component Spec

## Purpose

Use Alert for a persistent message on a console page or section (info, warning, error): the answer for 'banner' or 'notice'. A short confirmation after an action that disappears on its own is a Toast.

Inline feedback banner that communicates status, alerts, or progress. Presents a severity-marked box (a neutral box for info, a soft tint for success, warning and danger, always with default text) with a leading icon, an optional bold `title` over the copy, and message copy that may carry inline links, plus an optional secondary action button.

## When to use

- A status, warning or error that belongs to a page, section or form and should stay visible in context.
- A notice with an inline link, or with one follow-up action (`actionLabel` or the `actions` slot).
- A notice that needs a short headline and a sentence of detail (`title` over the copy): "Maintenance scheduled" over the window and what changes.

## When NOT to use

- A transient confirmation of an action: use `toast`.
- Validation feedback under one form field: use `field-error`.
- An admonition inside documentation prose: use `doc-callout`.
- A promotional band between page sections: use `call-to-action` with `variant="announcement"`.

## Related

- `toast`: overlay stack raised imperatively, auto-dismissing and not anchored to content.
- `field-error`: field-level guidance and errors below an input.
- `doc-callout`: docs admonition rendered on the `Alert` surface.
- `empty-state`: a full zero-data block, not a status banner.

## Best practices

- Pick `severity` by meaning. `danger` and `warning` render with `role="alert"`.
- Use `label` for plain copy and the default slot when the copy needs inline links; each link is a `Link` with `inline`.
- Set `title` when the alert says two things: what happened (the title, a few words, no end period) and what it means or what to do (the copy). A one-sentence alert needs no title. A title alone, with no copy, is allowed for a short notice that still wants the heading weight.
- Use either the built-in action (`actionLabel` with `@action`) or the `actions` slot, not both. The slot replaces the button.
- The `life` timer pauses while the pointer is over the alert, while focus is inside it, and while the window is hidden or has lost focus (an alert mounted in a hidden tab starts paused; the shared `use-window-inactive`, as for toasts), and resumes with the time left when none of these holds, so the alert never disappears while it is being read or used. Keep `life` for `info` and `success` status messages.
- Once `closable` or `life` dismisses the message, it stays hidden until it is remounted. Listen to `close` to keep your own state in sync.
- Use `size="small"` inside dense surfaces such as cards and drawers.

## Usage

```vue
<script setup>
  import Alert from '@aziontech/ui/alert'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <!-- Plain copy via the label prop -->
  <Alert
    severity="info"
    label="Deployment finished in 42 seconds."
  />

  <!-- Copy with inline links via the default slot -->
  <Alert severity="warning">
    Your plan is close to its request limit.
    <Link
      inline
      href="/billing"
      >Upgrade the plan</Link
    >
    to avoid throttling.
  </Alert>

  <!-- A bold title over the description -->
  <Alert
    severity="warning"
    title="Maintenance scheduled"
    label="The dashboard is read-only on March 4 from 02:00 to 03:00 UTC."
  />
</template>
```

## Props

| Prop          | Type                                           | Default    | Required | JSDoc                                                                                             |
| ------------- | ---------------------------------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------- |
| `severity`    | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'`   | false    | Visual severity variant.                                                                          |
| `size`        | `'small' \| 'medium'`                          | `'medium'` | false    | Size token. Drives the banner height, inline padding, copy scale, and the trailing control sizes. |
| `label`       | `string`                                       | `''`       | false    | Fallback message copy when the default slot is empty.                                             |
| `title`       | `string`                                       | `''`       | false    | Bold heading above the message copy; hidden when empty.                                           |
| `icon`        | `string`                                       | `''`       | false    | Azion icon class override for the leading icon.                                                   |
| `actionLabel` | `string`                                       | `''`       | false    | Label for the built-in secondary action button; hidden when empty.                                |
| `closable`    | `boolean`                                      | `false`    | false    | When true, shows a close control that dismisses the message.                                      |
| `life`        | `number`                                       | `0`        | false    | Duration in milliseconds before auto-dismiss; `0` disables auto-dismiss.                          |

## Events

| Event    | Payload          | Notes                                                                                                                                                                                                      |
| -------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action` | `MouseEvent`     | Emitted when the built-in action button is clicked.                                                                                                                                                        |
| `close`  | `(event: Event)` | Emitted when the message is dismissed, after the fade. Carries the originating event: the close button's `MouseEvent`, the `Escape` `KeyboardEvent`, or an `Event` of type `timeout` after `life` expires. |

## Slots

| Slot      | Scope | Notes                                                                                                                                                                                                                                                                                                                                                                     |
| --------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions` | —     | Custom action control; replaces the built-in Button when provided.                                                                                                                                                                                                                                                                                                        |
| `default` | —     | Alert copy. Inline content — plain text plus anchors, which the message region styles with the `.text-link` token — or flow content such as paragraphs and a list. The copy region is a flow container (a `div`, not a `p`), so block markup arriving from a server render stays inside it instead of being closed out beside the copy. Falls back to `label` when empty. |

## States

- Visual states: default (per severity)
- `data-titled` on the root mirrors a non-empty `title`: the title renders above the copy in `.text-title-sm` (`__title`), and the copy keeps its size below it. With a title and no copy (no default slot, empty `label`), only the title renders.
- Responsive: the root is the `@container/alert`. Below `@sm` of its box the action (built-in or the `actions` slot, wrapped in `[data-slot=alert-actions]`) moves to its own line under the message while the close button stays on the message line.

## Motion & Animations

| Trigger | Animation / Transition                                                                                                                          | Token                                                           | Reduced-motion fallback         |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------- |
| dismiss | `transition-opacity duration-fast-02 ease-productive-exit` on the leave-active class (no inline `transition`, so the reduced-motion class wins) | `duration['fast-02']` · `curve['productive-exit']` (animate.js) | `motion-reduce:transition-none` |

## Tokens

| Region                                                | Token (TOKENS.md)                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| message typography (small)                            | `.text-label-sm` — 12px                                                                                                                                                                                                                                                               |
| message typography (medium)                           | `.text-label-md` — 14px                                                                                                                                                                                                                                                               |
| title typography                                      | `.text-title-sm` — a flat 14px medium-weight title at both sizes, so the title stands out from the copy by weight                                                                                                                                                                     |
| title text                                            | `var(--text-default)`                                                                                                                                                                                                                                                                 |
| spacing (title to copy)                               | `var(--spacing-2xs)` — 4px                                                                                                                                                                                                                                                            |
| inline link (anchor inside the message)               | `.text-link` with its color set to `currentColor` (the message copy color), told apart by the underline, so it keeps AA contrast on every severity surface                                                                                                                            |
| leading icon glyph                                    | `.text-label-md` — 14px at both sizes; the icon does not scale with the banner                                                                                                                                                                                                        |
| leading icon box                                      | `size-3.5` — 14px, matching the glyph so the row height is stable                                                                                                                                                                                                                     |
| leading icon alignment                                | the icon and the copy share an `items-start` block, and the icon rides an alignment box the height of the copy's line box (`h-5.25` medium / `h-4.5` small) — so it centers on the **first** line and stays there when the copy wraps, instead of drifting to the middle of the block |
| action typography                                     | `.text-button-md` — both Button sizes use this step                                                                                                                                                                                                                                   |
| action size | tracks `size`: `small` → Button `small` (28px), `medium` → Button `medium` (32px) |
| action surface                                        | `var(--secondary)` — the built-in action is a `secondary` Button, so it reads as a control against every severity surface rather than as body copy                                                                                                                                    |
| action text                                           | `var(--secondary-foreground)`                                                                                                                                                                                                                                                         |
| close control size | tracks `size`: `small` → IconButton `small` (28px), `medium` → IconButton `medium` (32px) |
| close control surface                                 | transparent — the close is a `ghost` IconButton, so the severity surface shows through and the glyph does not compete with the action                                                                                                                                                 |
| close control glyph                                   | `var(--text-default)`                                                                                                                                                                                                                                                                 |
| surface (info)                                        | `var(--bg-surface-raised)`; info stays on screen, so it is a calm neutral box                                                                                                                                                                                                         |
| surface (success)                                     | `var(--success-mask)`, a soft tint                                                                                                                                                                                                                                                    |
| surface (warning)                                     | `var(--warning-mask)`, a soft tint                                                                                                                                                                                                                                                    |
| surface (danger)                                      | `var(--danger-mask)`, a soft tint                                                                                                                                                                                                                                                     |
| border (info)                                         | `var(--border-default)`                                                                                                                                                                                                                                                               |
| border (success)                                      | `var(--success-border)`                                                                                                                                                                                                                                                               |
| border (warning)                                      | `var(--warning-border)`                                                                                                                                                                                                                                                               |
| border (danger)                                       | `var(--danger-border)`                                                                                                                                                                                                                                                                |
| icon (info)                                           | `var(--info-mark)`                                                                                                                                                                                                                                                                    |
| icon (success)                                        | `var(--success-mark)`                                                                                                                                                                                                                                                                 |
| icon (warning)                                        | `var(--warning-mark)`                                                                                                                                                                                                                                                                 |
| icon (danger)                                         | `var(--danger-mark)`                                                                                                                                                                                                                                                                  |
| text                                                  | `var(--text-default)`                                                                                                                                                                                                                                                                 |
| muted text                                            | `var(--text-muted)`                                                                                                                                                                                                                                                                   |
| spacing (padding block)                               | `py-1.5` — 6px; no semantic token sits between `--spacing-2xs` (4px) and `--spacing-xs` (8px)                                                                                                                                                                                         |
| spacing (padding inline, small)                       | `var(--spacing-xs)` — 8px                                                                                                                                                                                                                                                             |
| spacing (padding inline, medium)                      | `var(--spacing-sm)` — 12px                                                                                                                                                                                                                                                            |
| spacing (padding inline end, with a trailing control) | `var(--spacing-xs)` — 8px, tightened; the trailing action/close control carries its own padding                                                                                                                                                                                       |
| spacing (gap)                                         | `var(--spacing-sm)` — 12px at every breakpoint; only the `lg`/`xl`/`2xl` steps scale responsively                                                                                                                                                                                     |
| shape                                                 | `var(--shape-button)` — 6px, identical to `rounded-md`                                                                                                                                                                                                                                |
| shadow                                                | `var(--shadow-xs)`                                                                                                                                                                                                                                                                    |
| ring                                                  | `var(--ring-color)`                                                                                                                                                                                                                                                                   |
| height (small)                                        | `--height-control-md` — 32px floor; grows with wrapped copy or a trailing control                                                                                                                                                                                                                 |
| height (medium)                                       | `--height-control-md` — 32px floor; grows with wrapped copy or a trailing control                                                                                                                                                                                                                 |

## Theme gaps

| Figma variable    | Temporary primitive                       | Follow-up                                                                                                                                                                                          |
| ----------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| block padding 6px | `py-1.5` (`calc(var(--spacing) * 1.5)`)   | Add a 6px semantic spacing step if a second component needs it; today only this banner does.                                                                                                       |
| icon box 14px     | `size-3.5` (`calc(var(--spacing) * 3.5)`) | The theme has no icon-size scale, so the box is spacing-derived while the glyph rides the `.text-label-md` font-size token. Add an icon-size scale when a second component needs a non-16px glyph. |

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-ring-offset`
- Keyboard map: `Tab` focuses inline links in the message copy, then the action and close controls when present; `Enter` follows a link, `Enter`/`Space` activates the controls; `Escape` dismisses when `closable` is true: the alert handles that key press, so a dialog or drawer around it stays open, and it leaves alone an `Escape` a control inside it already handled.
- ARIA: root uses `role="alert"` for danger/warning severities and `role="status"` for info/success; a consumer `role` attribute wins over that computed role (`DocCallout` passes `role="note"` for a static note). The title is text inside the live region, read before the copy; it is not a document heading, so it does not enter the page outline.
- Inline links are underlined, not colour-only, so they stay distinguishable against every severity surface (WCAG 1.4.1); the `.text-link` token supplies the focus outline.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none` on the dismiss fade; nothing sets the transition inline.
- Touch target: the action and close controls are `Button` / `IconButton`, at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer.

## Internationalization

| Key           | English source  | Override prop |
| ------------- | --------------- | ------------- |
| `alert.close` | `Close message` | —             |

- Formatting: none; `title`, `label` and the slot copy come from the consumer.

## Right-to-left

- Layout: logical utilities only (`pe-`, `gap`, flex order), so the icon leads and the controls trail under `dir="rtl"`.
- Icons: severity glyphs and the close `×` are not mirrored.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Responsive

- Container queries: the root is `@container/alert`; below `@sm` the action moves to its own line under the message.
- Narrow (≤ 640 px or a narrow container): the title and copy wrap; the close button stays on the first line.
- Touch: the action and close take Button / IconButton sizes (28 or 32 px); no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long words break (`break-words`).

## Performance

- Bundle budget: the `alert` entry in `.size-limit.json`.
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default: `severity="info"`, the default.
- Success, Warning, Danger: one example per remaining `severity` value.
- Sizes
- WithTitle: justified: `title` adds a second text level (a bold heading over the copy) that none of the other examples shows; a headline and a sentence of detail with an inline link, an action and the close control.
- WithLinks: the inline-link anatomy is the reason this component was reshaped; the default slot's link handling is not reachable from any prop-driven example, so it needs its own example.
- Closable
- AutoDismiss

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
