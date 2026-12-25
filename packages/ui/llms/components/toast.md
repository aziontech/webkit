---
title: Toast
description: "Use Toast for a short confirmation after an action that disappears on its own; a persistent message on a page or section (a banner, a notice) is an Alert."
import: "@aziontech/ui/toast"
structure: composition
stability: ga
url: https://design.azion.run/components/toast
md_url: https://design.azion.run/components/toast.md
json_url: https://design.azion.run/components/toast.json
---

# Toast

> Use Toast for a short confirmation after an action that disappears on its own; a persistent message on a page or section (a banner, a notice) is an Alert. A transient, non-blocking notification system: mount the `<Toaster>` region **once** near the application root, then raise notifications imperatively from anywhere via the exported `toast()` function (`toast('Saved')`) and its type shortcuts (`toast.success`, `toast.error`, `toast.info`, `toast.warning`, `toast.loading`, `toast.progress`, `toast.promise`, `toast.dismiss`).

- Import (dot notation): `import Toast from '@aziontech/ui/toast'`
- Root only (tree-shakeable): `import ToastRoot from '@aziontech/ui/toast-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [toast.json](toast.json)

Each notification is a self-dismissing card that stacks in a corner, animates in and out, and is announced to assistive technology: without stealing focus. Unlike the sibling [`Alert`](alert.md), which is an **inline** banner the consumer places in the document flow and controls with `v-model`-style props, Toast is a **transient overlay** stack driven by an imperative call and a shared reactive store, so the call site needs no local visibility state and no markup of its own. The interaction model follows the established mount-once toast pattern (a single anchored region + imperative trigger + auto-dismiss stack that groups collapsed and expands on hover), built on our tokens, our semantic animation utilities, and our composition/compound-API conventions per; nothing is inherited from any external library. Each severity tints only its leading **icon** via the matching `-mark` token (`var(--success-mark)` / `var(--warning-mark)` / `var(--danger-mark)` / `var(--info-mark)`, the status icon on a surface) over the shared `var(--bg-surface-raised)` surface.

## Usage

Two interchangeable usage styles drive the **same** singleton stack: use whichever fits the call site.

**1. Direct**: mount `<Toaster>` once near the app root, then `import { toast }` and call it from anywhere (a component, a Pinia store, a plain util):

```vue
<script setup>
  import { Toaster, toast } from '@aziontech/ui/toast'
  import Button from '@aziontech/ui/button'
</script>

<template>
  
  <Toaster :duration="4000" />

  
  <Button
    label="Save"
    @click="() => toast.success('Saved', { description: 'Your changes are live.' })"
  />
</template>
```

**2. Service (install once in main.js)**: `app.use(ToastPlugin)` mounts the toast region automatically on a dedicated host element (no manual `<Toaster />` needed; the vnode shares the app's context, and the host is torn down on `app.unmount`), registers `<Toaster>` as a global component, and exposes the imperative API as `this.$toast` (Options API / templates) and through `inject`; inside `setup` use `useToast` to get the same API. Region defaults (position, duration, …) ride the plugin options. The plugin's region mounts at install, before any component, so it is the active one; a second `<Toaster />` anywhere else is inert (it renders no region and no live region, and its props, `duration` included, never reach the store, so it cannot change the plugin's defaults), and when the app has no plugin, a page's `Toaster` that mounts before the root one takes the role and drops it on unmount, leaving the app with no region. SSR-safe: without a DOM the auto-mount is skipped, and `toast` / `update` are no-ops on the server, so the module-scope store never holds entries or timers shared across server requests:

```ts
// main.js
import { ToastPlugin } from '@aziontech/ui/toast'
app.use(ToastPlugin, { duration: 6000 })
```

```vue
<script setup>
  import { useToast } from '@aziontech/ui/toast'
  const toast = useToast()
</script>
```

The root is also reachable through the compound default export (`import Toast from '@aziontech/ui/toast'` > `<Toast>`, `<Toast.Item>`, …) for the per-part composition shown at the end of this section.

**Public API.** Raise toasts with `toast()` (and its shortcuts) from anywhere, or with `useToast()` inside `setup` (it returns the same `toast`); mount the region once with `ToastPlugin` or one `<Toaster>`. That is the whole consumer surface. `toastStore` / `useToastStore` are the internal store the `Toaster` renders from: they stay exported for compatibility, but they are not part of the documented API, and `toast(message, { id })` (update in place) plus `toast.dismiss(id?)` cover every change a consumer needs.

The imperative surface: `toast(message, options?)` returns the toast `id` (a string); the shortcuts share the same signature and the store auto-dismisses each entry after `duration` (per-toast `duration` overrides the Toaster default; `duration: 0` keeps it until dismissed):

```ts
import { toast } from '@aziontech/ui/toast'

const id = toast('Saved') // neutral severity
toast.success('Deployed', { description: 'edge-01 live' }) // typed shortcut
toast.error('Failed', { action: { label: 'Try again', onClick: () => retry() } })
toast.error('Deploy failed', {
  actions: [
    { label: 'Edit', onClick: () => edit() },
    { label: 'Redeploy', onClick: () => redeploy() }
  ]
}) // up to two actions; `actions` wins over `action`
toast.loading('Uploading…', { duration: 0 }) // persists until dismissed
toast('Heads up', { position: 'top-center' }) // anchor this toast to a corner (overrides Toaster)
toast('Saved', { closable: true }) // always-visible close control (overrides Toaster)
toast('Saved', { onClose: () => track('dismissed') }) // callback fired when the toast is dismissed
const upload = toast.progress('Uploading site-assets.zip', 40, {
  description: '19 of 48 MB',
  action: { label: 'Cancel', onClick: () => cancel() }
}) // persists; call again with { id: upload } to move the bar in place
toast.success('site-assets.zip uploaded', { id: upload }) // finishes the same toast
toast.promise(deploy(), { loading: 'Deploying…', success: 'Deployed', error: 'Failed' })
toast.dismiss(id) // dismiss one; toast.dismiss() clears all
```

Each toast can override the Toaster's anchor with its own `position`; the Toaster groups toasts by corner and renders one fixed stack per corner in use.

Each part is also a standalone import (`import ToastItem from '@aziontech/ui/toast-item'`, …): the tree-shaking path. Consumers rarely compose the item parts by hand; the `Toaster` renders them from the store. The sub-components are exposed for advanced cases that render a bespoke toast body via the `Toaster`'s `default` slot.

```vue
<script setup>
  import Toast from '@aziontech/ui/toast'
</script>

<template>
  <Toast position="top-center">
    <template #default="{ toast: t, dismiss }">
      <Toast.Item :severity="t.severity">
        <Toast.Title>{{ t.message }}</Toast.Title>
        <Toast.Description v-if="t.description">{{ t.description }}</Toast.Description>
        <div
          v-if="t.action"
          class="flex flex-wrap gap-(--spacing-2xs)"
        >
          <Toast.Action
            :label="t.action.label"
            @click="t.action.onClick"
          />
        </div>
        <template #trailing>
          <Toast.Close @click="dismiss" />
        </template>
      </Toast.Item>
    </template>
  </Toast>
</template>
```

## When to use

- Confirming the result of an action that finished out of view or in the background: saved, deployed, copied.
- Following an async operation from start to finish with `toast.promise`, or `toast.loading` plus a dismiss by id.
- Following an operation whose completion is known (an upload, an import, a migration) with `toast.progress`: a bar and its percentage, updated in place by id, with a Cancel action.
- A short notice that is not tied to one place on the page and can disappear on its own.

## When not to use

- The message must stay visible next to the content it concerns: use `alert`.
- The user must decide something before continuing: use `dialog`.
- Validation feedback for a single field: use `field-error`.

## Do

- Mount `Toaster` once at the app root (in `App.vue`, before the layout or `RouterView`), or install `ToastPlugin`. Never render a `Toaster` in a page, a view or a page-body block: only the first `Toaster` to mount is active and it gives the role up when it unmounts, so a page's copy is either inert or, when it mounted first, silences every toast in the app once the user leaves that page. A page only imports `toast`. A full page routed outside the console layout is still a route of the same app, not a root. `check:blocks` fails a block outside `blocks/shells/` that renders one.
- Leave the stack at the default `bottom-end` corner (bottom right in a left-to-right page, bottom left in right-to-left). It is the corner a reader reaches last, so a toast never covers the page title, the navigation, the primary action or the text being read, and every Azion app, the docs site included, puts toasts in the same place so the user learns where to look. Don't set `position` on the `Toaster` or the plugin to move the whole stack; a single toast may take another corner only when it must sit next to what it reports.
- Use the typed shortcuts (`toast.success`, `toast.error`, …). The type sets the icon and how it is announced: `toast.error` (severity `danger`) interrupts the screen reader through the Toaster's assertive live region, every other type waits its turn in the polite one. Both regions are fixed, so no region ever switches between polite and assertive (switching made screen readers drop or repeat the stack).
- Keep the message text to one line and move detail to `description`. Offer at most two actions: one `action`, or `actions` with two entries when a failure has two ways forward (**Edit** and **Redeploy**). The card shows its actions in a row under the message and the description, starting at the text's edge, and keeps only the close control at the top end, so no label length, language or action count narrows the message.
- A toast with an `action` (or `actions`) stays at least 10 s unless it sets its own `duration`, so a keyboard or screen-reader user has time to reach the action.
- `duration: 0` keeps a toast until it is dismissed. Keep the returned id and call `toast.dismiss(id)`, or pass the same `id` to update the toast in place.
- `toast.promise` keeps its loading toast until the promise settles; `duration` (or the 10 s minimum with an action) counts from the outcome.
- Use `toast.progress(message, value, { id })` when the percentage is known; keep calling it with the same `id` as the value moves (the card updates in place, no new announcement per step), and finish with `toast.success` or `toast.error` on that `id`. Use `toast.loading` when it is not known. Give a long operation a Cancel `action`.
- Don't make a toast the only path to an important action. It auto-dismisses and never takes focus.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `position` values: `top-left` → `top-start`, `top-right` → `top-end`, `bottom-left` → `bottom-start`, `bottom-right` → `bottom-end`.
- On `Toast.Item`: `type` is now `severity`; values: `error` → `danger`, `default` → `neutral`.

## Related

- [alert](alert.md): inline severity banner placed in the page flow; it stays until it is closed.
- [dialog](dialog.md): blocking modal for decisions and confirmations.
- [spinner](spinner.md): rendered while a toast is `loading`.
- [progress](progress.md): rendered under the copy of a `toast.progress` toast.

## API

Props, events and slots, with their types and defaults: [toast/api.md](toast/api.md).

- Props: `position`, `duration`, `max`, `expand`, `closable`
- Slots: `default`

### Parts

- `Toast.Item`: `@aziontech/ui/toast-item`
- `Toast.Title`: `@aziontech/ui/toast-title`
- `Toast.Description`: `@aziontech/ui/toast-description`
- `Toast.Action`: `@aziontech/ui/toast-action`
- `Toast.Close`: `@aziontech/ui/toast-close`

## Setup

One-time app-level wiring before the first toast() call — service (recommended): import { ToastPlugin } from '@aziontech/ui/toast' and chain .use(ToastPlugin) onto createApp() in the app entry; the plugin mounts the toast region automatically. Alternative: mount a Toaster component once near the app root. `azion-ui doctor` flags toast usage with no wired region.

## States

- `data-severity` on `ToastItem` (and mirrored on the `Toaster`'s items): `neutral` | `info` | `success` | `warning` | `danger`. Drives the leading icon and its severity color (the `-mark` icon token).
- `data-loading` on `ToastItem` while the toast is `loading` (`toast.loading`, a pending `toast.promise`); the spinner replaces the icon.
- `toast.error()` keeps its Sonner-style name and raises a `danger` toast.
- `data-removing` on a `Toaster` item while its exit transition runs (switches the transition to the exit token).
- Progress: an entry with `progress` (set by `toast.progress(message, value, options?)`, which defaults `duration` to `0`) renders `__progress` under the copy: a rounded `Progress` bar named by the toast message (`role="progressbar"`, `aria-valuenow` clamped to 0–100) and the percentage formatted with `Intl.NumberFormat` (`style: 'percent'`) in the provider's locale, `aria-hidden` so the region does not announce every step. A later call with the same `id` replaces the entry in place; a typed toast with that `id` drops the bar.
- `data-position` on the `Toaster` container: one of the six `position` values; drives the fixed anchoring (`top`/`bottom` × `start`/`center`/`end`, where `start` is the left edge under `ltr` and the right edge under `rtl`) and the enter/leave translate direction.
- `data-state="open|closed"` on each `Toaster` region: `open` while the stack is laid out expanded (the `expand` prop, hover or focus), `closed` while it overlaps into a peek.
- The dismiss control (`ToastClose`) renders, and is **always visible**, only when `closable` is set: the per-toast `closable` option, or the Toaster's `closable` default (the per-toast option overrides). When unset, no close control is shown.
- Announcements go through the two hidden live regions: `danger` to `__live-assertive`, every other severity to `__live-polite`; items inside a Toaster carry no role of their own and the visible regions are not live, so each toast is announced once and never twice. A `ToastItem` rendered outside a Toaster keeps `role="status"` (or `role="alert"` for `danger`). Focus is never stolen (the region is not focused on mount).
- Visual states on interactive controls (`ToastAction`, `ToastClose`): `default`, `hover`, `focus-visible`, `active` (inherited from `Button` / `IconButton`).
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false` (the root provider's value when the plugin mounts the region outside it), `Alt+T` does not move focus to the region, and the region is named `Notifications` (`toast.regionName`) instead of `Notifications (Alt+T)`.

## Accessibility

- Keyboard map: `Alt+T` (the Sonner hotkey, matched on `event.code` so it works on every layout) moves focus to the front toast's first control (its action, else its close control, else the card itself); `Alt+T` again, from inside the toasts, returns focus to where it came from; `Escape` while focus is inside a toast dismisses that toast and moves focus to the next toast, or, after the last one, back to the control that had it before `Alt+T` (the close control, a custom slot's `dismiss`, and an action that dismisses its own toast do the same when focus is inside the toast that leaves, unless the action moved focus itself); a toast queued behind `max` and a toast that is leaving are `inert`, except that a toast holding focus stays shown when newer ones push it past `max`; `Tab` reaches the action then the close control of each visible toast, and `Tab` on the last control of a region, or on a toast without controls (which `Alt+T` focuses itself), returns focus to where `Alt+T` took it from (when focus came by `Tab`, it moves on as usual); `Enter`/`Space` activates them. The region itself is not a focus trap and is not focused on mount, so toasts never steal focus from the current task.
- Timing (WCAG 2.2.1): auto-dismiss pauses while the pointer is over a region, while focus is inside it, and while the window is hidden or has lost focus (a Toaster mounted in a hidden tab starts paused), and resumes when none of these holds (a toast raised during a pause starts its time when the pause ends; a hold whose focused control or hovered toast was removed with its toast is released once the toast unmounts, since Firefox and Safari fire no `focusout` for a removed element); `useToastStore.pause` and `resume` take an optional reason (`'interaction'`, the default, or `'window'`) so the holds do not release each other. a toast with an action stays at least 10 s unless it sets its own `duration`.
- ARIA: `danger` toasts are announced assertively (`__live-assertive`, `role="alert"`), every other severity politely (`__live-polite`, `role="status"`); items inside a Toaster have no role (a standalone `ToastItem` is `role="status"`, or `role="alert"` for `danger`); the close control has an `aria-label`; the severity icon is `aria-hidden="true"`.
- Progress: the bar is a `progressbar` named by the toast message; only the toast's arrival is announced, not each percentage step (the visible percentage is `aria-hidden`; the bar's value is read when the user reaches it).
- Teleported content: each teleported toaster region binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.

## Right-to-left

- Icons: severity glyphs and the close `×` are not mirrored.

## Responsive

- Container queries: none; each region is 356 px wide, capped at `100vw` minus the edge inset.
- Narrow (≤ 640 px or a narrow container): the card fills the capped width; the copy wraps and the progress bar narrows.
- Touch: the action and close keep the `Button` / `IconButton` `small` sizes; the stack expands on hover and stays readable without it.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `toast.close` | `Close notification` | — |
| `toast.region` | `Notifications ({hotkey})` | — |
| `toast.regionName` | `Notifications` | — |

- Formatting: the `toast.progress` percentage uses `Intl.NumberFormat` (`style: 'percent'`, no decimals) with the locale from `ConfigProvider`; messages, descriptions and action labels come from the consumer.

## Examples

11 examples: Default, Info, Success, Warning, Danger, Loading, Progress, With description, With action, Positions, Closable. Each one with its summary and code: [toast/examples.md](toast/examples.md).
