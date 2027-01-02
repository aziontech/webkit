---
name: docked-panel
category: layout
structure: monolithic
status: implemented
stability: preview
spec_version: 3
template: 2
checksum: 8a9f010d744ab593a8f784d3da39a5f2d25da48e42fb85b71881ac8e82dd6c4e
created: 2026-12-29
last_updated: 2026-12-30
---

# DockedPanel — Component Spec

## Purpose

A panel docked at the inline end or at the bottom of the app shell, for a companion the reader keeps while moving between pages: an AI chat, the Events of the resource on screen, a terminal. The app renders it once in the `docked-panels` slot of `ConsoleLayout` (or `AppLayout`), outside the page, so its content survives a page change. The reader chooses how it shows: floating over the page like a drawer, or pinned beside it so the page reflows; at the side or at the bottom; wider or taller; full screen. Every choice is a model, so the app can store it.

## When to use

- A companion that stays while the reader changes page: an AI assistant, live events, a console.
- The reader decides where the panel sits (at the side or at the bottom), its size, and whether it stays pinned.
- A resource page opens a log or an activity feed already filtered to that resource, without leaving the page.

## When NOT to use

- A task that belongs to one page and ends there (create, edit, the details of a row): use `drawer`.
- The details of the selected row of a collection, inside the page: use the split panel of `app-layout`.
- A division between two areas of one page: use `resizable`.
- Help text about the page: use the tools region of `console-layout` with a `help-panel`.

## Related

- `drawer`: a panel over the page for one task; it is also what this panel becomes on a compact layout.
- `console-layout`: hosts the panel in its `docked-panels` slot.
- `app-layout`: the frame under `console-layout`, with the same slot.
- `resizable`: panes inside a page; its handle resizes this panel.

## Best practices

- Render each panel once, in the `docked-panels` slot, never inside a page: a page unmounts when the route changes.
- Store `pinned`, `side` and `sizes` when they change, and `open` only while `pinned`: a floating panel starts closed on the next visit.
- Start a first-time visitor with the panel closed.
- Give the control that opens it `aria-expanded`, and close the panel when it is pressed again. When the panel can be pinned, read `shown()` and call `toggle()` there instead of the `open` model: a narrow window hides a pinned panel and leaves `open` true.
- Say the height the content needs with `minSizes`, so the reader never shrinks the panel until nothing shows.
- Put at most two controls in `header-actions`; the panel adds its own four.
- Make the content fill the height and scroll inside itself, and lay it out from its own width (a container query), because the reader changes both.
- At most two panels at a time: one at the side and one at the bottom.

## Usage

```vue
<script setup>
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import DockedPanel from '@aziontech/ui/docked-panel'
  import { ref } from 'vue'

  import AgentConversation from './agent-conversation.vue'

  const open = ref(false)
  const pinned = ref(false)
  const side = ref('end')
</script>

<template>
  <ConsoleLayout>
    <RouterView />

    <template #docked-panels>
      <DockedPanel
        v-model:open="open"
        v-model:pinned="pinned"
        v-model:side="side"
        title="AI assistant"
      >
        <AgentConversation />
      </DockedPanel>
    </template>
  </ConsoleLayout>
</template>
```

## Props

| Prop    | Type     | Default | Required | JSDoc                                                                         |
| ------- | -------- | ------- | -------- | ----------------------------------------------------------------------------- |
| `title` | `string` | —       | true     | Heading of the panel; it also names the panel, its controls and its separator. |
| `minSizes` | `DockedPanelSizes` | `{}` | false | Smallest length in pixels the content works at, at each side. It raises the 360 of the width and the 240 of the height, never past the layout. |

## v-model

Each two-way value is a named `defineModel`, so its `update:*` event is generated, not hand-declared. Unbound, each one keeps its own local state. A block that wraps the panel takes `pinned`, `side` and `sizes` as one `DockedPanelDock` object, so the app stores one value.

| Model                 | Type                | Default | Emits               | Notes                                                                                                                            |
| --------------------- | ------------------- | ------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open`        | `boolean`           | `false` | `update:open`       | Whether the panel is open. Closing hides the content and keeps it mounted. It stays true while a narrow layout hides a pinned panel. |
| `v-model:pinned`      | `boolean`           | `false` | `update:pinned`     | Whether the page reflows beside the panel. False floats it over the page, and a page change closes it.                           |
| `v-model:side`        | `'end' \| 'bottom'` | `'end'` | `update:side`       | Edge of the layout the panel sits at.                                                                                            |
| `v-model:sizes`       | `DockedPanelSizes`  | `{}`    | `update:sizes`      | Length in pixels at each side, `{ end?, bottom? }`: the width at the end (400; 360 to 760, leaving the layout at least 560) and the height at the bottom (360; at least 240, leaving the layout at least 200). `minSizes` raises both minimums. A length that is not a finite number counts as not set, and an unknown `side` as `end`. |
| `v-model:full-screen` | `boolean`           | `false` | `update:fullScreen` | Whether the panel covers the whole layout. A page change ends it.                                                                |

## Exposed

| Method      | Type                   | Notes                                                                                                                                              |
| ----------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `maxSize()` | `() => number \| null` | Largest length the layout leaves at the current side, in pixels; `null` while the panel is a drawer. It follows the window inside a `computed`. |
| `shown()`   | `() => boolean`        | Whether the reader sees the panel: open, and not hidden by a narrow layout. For the `aria-expanded` of the control that opens it. |
| `toggle()`  | `() => void`           | Closes the panel when it shows; otherwise opens it, also when it is hidden by a narrow layout. |

`maxSize` is for content that asks for more room than it has: compare it with the length the content needs before setting `sizes`.

## Events

| _none_ | — | — |

The only events are the `update:*` of the models above.

## Slots

| Slot             | Scope | Notes                                                                                                      |
| ---------------- | ----- | ---------------------------------------------------------------------------------------------------------- |
| `default`        | —     | The content, in a column that fills the height under the header. It mounts on the first opening and stays, docked or as a drawer. |
| `title-trailing` | —     | A short mark after the title, such as a Preview tag.                                                       |
| `header-actions` | —     | The content's own controls (New chat, a link to the full page), before the panel's controls.               |

## States

- `data-state` on the root: `open` | `closed`.
- `data-side`: `end` | `bottom`.
- `data-pinned` while pinned; without it the panel floats: over the page, with a shadow and no backdrop, and the page stays usable.
- `data-full-screen` while it covers the layout: the rest of the layout is `inert`, and the separator, the side control and the pin are hidden. One panel covers at a time: when another panel opens or takes the full screen, the first one goes back to its place, so no panel is left out of reach behind it.
- Two panels: one per side. Opening a panel on a side, or moving it there, closes the panel that was on it; the closed panel keeps its content and opens again as it was. With one at each side, the panel at the end keeps the full height and the one at the bottom ends where it starts, pinned or floating, so neither covers the other.
- Page change (the current page of the app's router): a floating panel closes, a pinned one stays, and full screen ends.
- Narrow console: while a pinned panel at the end leaves `console-layout` under 1024 px, its navigation shows as the icon bar (see [`console-layout`](./console-layout.md)).
- Compact layout, or no layout around it: the panel is a `Drawer` at the end, with no pin, side or resize control. Nothing opens by itself there: a floating panel that is open when the layout becomes compact, or on a layout that starts compact, closes; a pinned one is hidden, keeps `open` true and comes back in its place when the layout is wide again. The reader opens either as a drawer; a page change closes the drawer of a floating panel and hides the pinned one again.
- Closed, hidden, docked or a drawer, the content is the same mounted element, moved from place to place. A closed drawer gives up its scroll position; everything else in the content stays.
- First render: nothing shows until the layout has measured itself, so a stored open panel never flashes on a phone.

## Motion & Animations

| Trigger                                     | Animation / Transition                         | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback      |
| ------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------ | ---------------------------- |
| a floating panel opens at the end           | `animate-slide-in-end`                         | catalog                                                | `motion-reduce:animate-none` |
| a floating panel opens at the bottom        | `animate-fade-in`                              | catalog                                                | `motion-reduce:animate-none` |
| a floating panel closes at the end          | `animate-slide-out-end`                        | catalog                                                | `motion-reduce:animate-none` |
| a floating panel closes at the bottom       | `animate-fade-out`                             | catalog                                                | `motion-reduce:animate-none` |
| a pinned panel opens or closes              | none: the page reflows at once                 | —                                                      | —                            |
| pin, move, resize, full screen              | none: the page reflows at once                 | —                                                      | —                            |
| separator hover / focus / drag              | `ResizableHandle` (owns its colour transition) | component                                              | handled by `ResizableHandle` |

## Tokens

| Region                | Token (TOKENS.md)                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| surface               | `var(--bg-surface)`                                                                                                     |
| header                | `PanelHeader`: `bar-lg`, `var(--border-muted)`                                                                          |
| title                 | `.text-title-md`                                                                                                        |
| floating elevation    | `var(--shadow-2xl)`                                                                                                     |
| edge                  | `var(--border-default)`; `ResizableHandle` colours it on hover, focus and drag                                                               |
| controls              | `IconButton` `ghost` `medium`; the pin is `outline` while pinned                                                      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- ARIA: the panel is a `<section aria-labelledby>` its `<h2>`, so it is a region of the page with one heading. Full screen turns it into `role="dialog"` with `aria-modal="true"` and makes the rest of the layout `inert`. As a drawer it carries the roles of `Drawer`.
- Names: each control says what it does and to which panel (`Pin AI assistant`, `Move AI assistant to the bottom`), and shows the same words in a tooltip. The words change with the state, so no control carries `aria-pressed`.
- Focus on opening: when the reader opens it, focus moves to the panel, unless its content took focus first. A panel open from the start takes no focus.
- Focus on closing: with focus inside, it returns to the control that opened the panel, or, when that control is gone, to the nearest control to its place, else to the content region. Focus outside the panel is left alone.
- Pinning, moving, resizing and full screen keep the same element mounted, so focus stays on the control that was pressed; when the new width takes the focused control away, focus goes to the panel.
- Keyboard map: `Tab` reaches the separator, the content's own controls, the panel's controls and then the content. `Escape`, with focus inside: first closes any menu or list open over it, then leaves full screen, then closes a floating panel. It never closes a pinned panel, and it never reaches the page behind (`use-escape-to-cancel`).
- Resize: the separator of [`resizable`](./resizable.md), named `Resize <title>`: arrows, `Shift` + arrows, `Home` and `End`, and a click for the menu with Wider and Narrower, or Taller and Shorter (WCAG 2.5.7).
- Visible focus: the controls show the ring of `IconButton`; the panel shows `focus-ring-inset` when a keyboard opened it.
- High contrast: the edge is a border, which forced colours draw.
- `motion-reduce:animate-none` on the entrance.
- Touch target: `IconButton` answers over 44 px on a coarse pointer.

## Internationalization

| Key                          | English source                   | Override prop |
| ---------------------------- | -------------------------------- | ------------- |
| `dockedPanel.close`          | Close {title}                    | —             |
| `dockedPanel.pin`            | Pin {title}                      | —             |
| `dockedPanel.unpin`          | Unpin {title}                    | —             |
| `dockedPanel.moveToBottom`   | Move {title} to the bottom       | —             |
| `dockedPanel.moveToSide`     | Move {title} to the side         | —             |
| `dockedPanel.fullScreen`     | Show {title} in full screen      | —             |
| `dockedPanel.exitFullScreen` | Exit full screen                 | —             |
| `dockedPanel.resize`         | Resize {title}                   | —             |

- Formatting: none.

## Right-to-left

- Layout: logical utilities only; the side panel sits at the inline end, on the left in `rtl`.
- Icons: the side control mirrors under `rtl`; pin, full screen and close do not.
- Keyboard: `ResizableHandle` moves the separator the way the arrow points.
- User data: `title` is the app's text.

## Responsive

- The layout decides, not the viewport: below the `compactBelow` of the layout (1024 px in `console-layout`) the panel is a drawer.
- As a drawer it is modal, `medium` wide, and covers the screen under 640 px; from 640 px it offers full screen.
- The limits of the width and the height follow the layout, so a stored size from a larger screen is held to what fits and is not overwritten.
- Reflow: the header truncates the title before any control leaves the panel.

## Performance

- Bundle budget: its own entry in `.size-limit.json`; the `Drawer` loads with it.
- Runtime budget: no observer of its own (the layout measures); a resize writes one inline size per pointer move.
- Heavy parts: the content mounts on the first opening.

## Examples

- Default: a floating panel over a page, opened from a button in it.
- FullScreen: the panel over the whole layout.
- Pinned: the page reflows beside the panel. Justified: `pinned` is the main choice of the component.
- Bottom: `side="bottom"`.
- TwoPanels: one at the side and one at the bottom. Justified: it shows the rule for two panels.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.

- Do not mount or unmount the content when the side, the pin or full screen changes: the same element changes place.
- Do not write `open` when a narrow layout hides a pinned panel: a stored choice would be lost.
- Do not share the measurements of a layout with an `AppLayout` nested in its page: only `console-layout` and its own `app-layout` share them.
- Do not write to storage. The models are the app's to keep.
