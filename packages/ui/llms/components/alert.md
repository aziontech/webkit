# Alert

> Use Alert for a persistent message on a console page or section (info, warning, error): the answer for 'banner' or 'notice'. A short confirmation after an action that disappears on its own is a Toast. Inline feedback banner that communicates status, alerts, or progress. Presents a severity-marked box (a neutral box for info, a soft tint for success, warning and danger, always with default text) with a leading icon, an optional bold `title` over the copy, and message copy that may carry inline links, plus an optional secondary action button.

- Import: `import Alert from '@aziontech/ui/alert'`
- Category: feedback · Surface: app · Structure: monolithic
- API as JSON: [alert.json](alert.json)

## When to use

- A status, warning or error that belongs to a page, section or form and should stay visible in context.
- A notice with an inline link, or with one follow-up action (`actionLabel` or the `actions` slot).
- A notice that needs a short headline and a sentence of detail (`title` over the copy): "Maintenance scheduled" over the window and what changes.

## Do

- Pick `severity` by meaning. `danger` and `warning` render with `role="alert"`.
- Use `label` for plain copy and the default slot when the copy needs inline links; each link is a `Link` with `inline`.
- Set `title` when the alert says two things: what happened (the title, a few words, no end period) and what it means or what to do (the copy). A one-sentence alert needs no title. A title alone, with no copy, is allowed for a short notice that still wants the heading weight.
- Use either the built-in action (`actionLabel` with `@action`) or the `actions` slot, not both. The slot replaces the button.
- The `life` timer pauses while the pointer is over the alert, while focus is inside it, and while the window is hidden or has lost focus (an alert mounted in a hidden tab starts paused; the shared `use-window-inactive`, as for toasts), and resumes with the time left when none of these holds, so the alert never disappears while it is being read or used. Keep `life` for `info` and `success` status messages.
- Once `closable` or `life` dismisses the message, it stays hidden until it is remounted. Listen to `close` to keep your own state in sync.
- Use `size="small"` inside dense surfaces such as cards and drawers.

## Don’t

- A transient confirmation of an action: use `toast`.
- Validation feedback under one form field: use `field-error`.
- An admonition inside documentation prose: use `doc-callout`.
- A promotional band between page sections: use `call-to-action` with `variant="announcement"`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [toast](toast.md): overlay stack raised imperatively, auto-dismissing and not anchored to content.
- `field-error`: field-level guidance and errors below an input.
- [doc-callout](doc-callout.md): docs admonition rendered on the `Alert` surface.
- [empty-state](empty-state.md): a full zero-data block, not a status banner.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `severity` | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'` | false | Visual severity variant. |
| `size` | `'small' \| 'medium'` | `'medium'` | false | Size token. Drives the banner height, inline padding, copy scale, and the trailing control sizes. |
| `label` | `string` | `''` | false | Fallback message copy when the default slot is empty. |
| `title` | `string` | `''` | false | Bold heading above the message copy; hidden when empty. |
| `icon` | `string` | `''` | false | Azion icon class override for the leading icon. |
| `actionLabel` | `string` | `''` | false | Label for the built-in secondary action button; hidden when empty. |
| `closable` | `boolean` | `false` | false | When true, shows a close control that dismisses the message. |
| `life` | `number` | `0` | false | Duration in milliseconds before auto-dismiss; `0` disables auto-dismiss. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `action` | `MouseEvent` | Emitted when the built-in action button is clicked. |
| `close` | `(event: Event)` | Emitted when the message is dismissed, after the fade. Carries the originating event: the close button's `MouseEvent`, the `Escape` `KeyboardEvent`, or an `Event` of type `timeout` after `life` expires. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `actions` | — | Custom action control; replaces the built-in Button when provided. |
| `default` | — | Alert copy. Inline content — plain text plus anchors, which the message region styles with the `.text-link` token — or flow content such as paragraphs and a list. The copy region is a flow container (a `div`, not a `p`), so block markup arriving from a server render stays inside it instead of being closed out beside the copy. Falls back to `label` when empty. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: default (per severity)
- `data-titled` on the root mirrors a non-empty `title`: the title renders above the copy in `.text-title-sm` (`__title`), and the copy keeps its size below it. With a title and no copy (no default slot, empty `label`), only the title renders.
- Responsive: the root is the `@container/alert`. Below `@sm` of its box the action (built-in or the `actions` slot, wrapped in `[data-slot=alert-actions]`) moves to its own line under the message while the close button stays on the message line.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Tab` focuses inline links in the message copy, then the action and close controls when present; `Enter` follows a link, `Enter`/`Space` activates the controls; `Escape` dismisses when `closable` is true.
- ARIA: root uses `role="alert"` for danger/warning severities and `role="status"` for info/success; a consumer `role` attribute wins over that computed role (`DocCallout` passes `role="note"` for a static note, OD-1129-2). The title is text inside the live region, read before the copy; it is not a document heading, so it does not enter the page outline.
- Inline links are underlined, not colour-only, so they stay distinguishable against every severity surface (WCAG 1.4.1); the `.text-link` token supplies the focus outline.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none` on the dismiss fade; nothing sets the transition inline.
- Touch target ≥40×40 px where the control is interactive.

## Right-to-left

- Layout: logical utilities only (`pe-`, `gap`, flex order), so the icon leads and the controls trail under `dir="rtl"`.
- Icons: severity glyphs and the close `×` are not mirrored.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

| Key           | English source  | Override prop |
| ------------- | --------------- | ------------- |
| `alert.close` | `Close message` | —             |

- Formatting: none; `title`, `label` and the slot copy come from the consumer.

## Responsive

- Container queries: the root is `@container/alert`; below `@sm` the action moves to its own line under the message.
- Narrow (≤ 640 px or a narrow container): the title and copy wrap; the close button stays on the first line.
- Touch: the action and close take Button / IconButton sizes (28 or 32 px); no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long words break (`break-words`).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Severities

#### Default

A neutral note the person should read, such as a finished deploy: `severity="info"`, the default, with a leading icon, one line of copy and an action.

File: `examples/alert/default.vue`

#### Success

`severity="success"` when something the person started worked, such as an issued certificate.

File: `examples/alert/success.vue`

#### Warning

`severity="warning"` when something needs attention before it fails, such as a function close to its time limit.

File: `examples/alert/warning.vue`

#### Danger

`severity="danger"` when something failed, such as a deploy that never reached the edge. Pair it with an action that leads to the cause.

File: `examples/alert/danger.vue`

### Sizes

#### Sizes

Both size tokens side by side. Use `small` (a 32px banner with 8px inline padding and `.text-label-sm` copy) in dense panels; `medium` (the default) is 36px with 12px inline padding and `.text-label-md`. Block padding stays 6px in both, and the leading icon is 14px at either size. A trailing action or close control tightens the end edge to 8px, takes the matching Button/IconButton size, and lets the banner grow past the floor.

File: `examples/alert/sizes.vue`

### Content

#### With title

Use a bold `title` over the copy when the message needs a headline: the title says what happened, the copy says what it means or what to do. It works at every severity, with `label` or the default slot, an action and the close control.

File: `examples/alert/with-title.vue`

#### With links

Use the default slot when the copy needs inline links. The message region styles every descendant `a` with the `.text-link` token, underlined, token-colored and focusable, so a plain `<a href>` needs no wrapper component.

File: `examples/alert/with-links.vue`

### Behavior

#### Closable

Add `closable` when the person may dismiss the message: a close control sits on the trailing edge.

File: `examples/alert/closable.vue`

#### Auto dismiss

Set `life` above zero for a passing confirmation that leaves on its own, here after 5 seconds.

File: `examples/alert/auto-dismiss.vue`
