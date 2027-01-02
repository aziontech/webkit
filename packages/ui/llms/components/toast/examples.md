# Toast examples

> Every example of [Toast](../toast.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Severities

### Default

A neutral toast with a title, a description and an inline Undo action, raised with a single `toast()` call. Use it to confirm an action the person just took. Neutral draws no icon; every other severity has its own icon and copy that fits it. The trigger buttons share one neutral look, so they do not suggest the toast colours.

File: `examples/toast/default.vue`

### Info

`toast.info` for news the person should know about but need not act on, such as planned maintenance.

File: `examples/toast/info.vue`

### Success

`toast.success` for an operation that finished well, such as a deployment.

File: `examples/toast/success.vue`

### Warning

`toast.warning` for something that needs attention soon, such as a request limit close to its cap.

File: `examples/toast/warning.vue`

### Danger

`toast.error` raises a `danger` toast for an operation that failed, such as a deploy. It interrupts the screen reader; every other severity waits its turn.

File: `examples/toast/danger.vue`

## States

### Loading

`toast.loading` for an operation whose end is not known yet: a spinner replaces the icon and the toast stays until you dismiss or update it.

File: `examples/toast/loading.vue`

### Progress

Use `toast.progress(message, value, { id })` to follow an upload in place when its percentage is known: it draws a progress bar and its percentage under the copy, with a Cancel action. Calling it again with the same `id` updates the same toast, and `toast.success` with that `id` finishes it.

File: `examples/toast/progress.vue`

## Content

### With description

A two-line body, a title plus a supporting `description` line, raised with a single `toast()` call. Use it when the title alone does not say what happens next.

File: `examples/toast/with-description.vue`

### With action

An inline Undo action, a label plus an `onClick` handler, raised with a single `toast()` call. Use it when the person can reverse what they just did.

File: `examples/toast/with-action.vue`

## Layout

### Positions

Anchor a toast to any of the four corners or the two edge centres with the per-toast `position` option (`toast(msg, { position })`); it overrides the Toaster default.

File: `examples/toast/positions.vue`

## Behavior

### Closable

Use the `closable` Toaster prop to give every toast an always-visible close control; a per-toast `closable` option overrides it. It is off by default.

File: `examples/toast/closable.vue`
