---
title: "App Layout"
description: "The frame every signed-in product page renders inside."
import: "@aziontech/ui/app-layout"
structure: monolithic
stability: ga
url: https://design.azion.run/components/app-layout
md_url: https://design.azion.run/components/app-layout.md
json_url: https://design.azion.run/components/app-layout.json
---

# App Layout

> The frame every signed-in product page renders inside. It places named regions: navigation, header, notifications, breadcrumbs, content, tools (the help panel) and the split panel, and owns how they open, close, resize and remember their state. It responds to its **own** width, not the viewport's: below `compactBelow` pixels the navigation and the tools turn into drawers and the split panel moves to the bottom. The regions are slots, so the shell (the `shell/shell-console` block) keeps its own `Sidebar`, `AppHeader` and page content and only hands the frame to `AppLayout`.

- Import: `import AppLayout from '@aziontech/ui/app-layout'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [app-layout.json](app-layout.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import AppLayout from '@aziontech/ui/app-layout'
  import AppHeader from '@aziontech/ui/app-header'
  import HelpPanel from '@aziontech/ui/help-panel'
  import IconButton from '@aziontech/ui/icon-button'
  import Sidebar from '@aziontech/ui/sidebar'
  import { ref } from 'vue'

  const toolsOpen = ref(false)
  const splitPanelOpen = ref(true)
</script>

<template>
  <AppLayout
    v-model:tools-open="toolsOpen"
    v-model:split-panel-open="splitPanelOpen"
    split-panel-title="web-app-prod"
    storage-key="resources-layout"
  >
    <template #navigation="{ drawer }">
      <Sidebar
        aria-label="Main navigation"
        :resizable="!drawer"
      />
    </template>
    <template #header="{ compact, openNavigation, toggleTools }">
      <AppHeader aria-label="Console">
        <AppHeader.Start>
          <IconButton
            v-if="compact"
            icon="az az-menu"
            aria-label="Open navigation"
            variant="outline"
            size="medium"
            @click="openNavigation"
          />
        </AppHeader.Start>
        <AppHeader.End>
          <IconButton
            icon="az az-circle-help"
            aria-label="Help"
            variant="outline"
            size="medium"
            @click="toggleTools"
          />
        </AppHeader.End>
      </AppHeader>
    </template>
    <template #notifications>…</template>
    <template #breadcrumbs>…</template>
    <main>…</main>
    <template #split-panel>…</template>
    <template #tools>
      <HelpPanel>…</HelpPanel>
    </template>
  </AppLayout>
</template>
```

## When to use

- Use AppLayout only to build a signed-in app shell other than the console; the console uses ConsoleLayout.
- A product shell needs a navigation rail, a global header and a scrolling content area that turn into a drawer-based layout on phones.
- A page offers contextual help beside the work (`HelpPanel` in the tools region) that the reader opens and closes.
- A list or table needs a resizable detail panel under it or beside it (the split panel), showing the selected item without leaving the page.
- Page-level flash messages (`Alert`) must sit above the content and stay visible while the content scrolls.

## When not to use

- A single resizable split inside a page, with no shell around it: use `resizable`.
- A navigation rail on its own (resize, collapse, footer): use `sidebar`; put it in the `navigation` slot.
- A one-off overlay for a task (a create form, a detail preview): use `drawer`.
- Marketing and documentation pages: use the `shell/shell-site` and `shell/shell-docs` blocks.

## Do

- One `AppLayout` per page, at the root. Do not nest them.
- Keep the navigation in the `navigation` slot and read its `drawer` scope flag to drop rail-only controls (resize, collapse) when it renders inside the drawer; call `closeNavigation` from the scope when an item is chosen in the drawer.
- Put the control that opens the navigation drawer in the header, and show it only when the header scope's `compact` is true.
- Put a help button in the header that calls `toggleTools`; the tools region carries its own close button. In the console, `ConsoleLayout` wraps this layout and a page opens its own help from `ConsoleLayout.ToolsTrigger`, the `Info` link after the page title.
- Use the split panel for the selected item of a collection. Close it when the selection clears.
- Put a companion that must survive a page change (an AI chat, live events) in `docked-panels` as a `DockedPanel`; the split panel belongs to the page and closes with it.
- Pass `storageKey` when the reader's choices (split panel size and position, navigation and tools open) should survive a reload.
- Flash notifications belong in the `notifications` slot, one `Alert` per message, dismissible. Use toasts for results of actions that finish in the background.
- Give the page body the page's side inset (`layout-boundary`, or `px-(--layout-boundary-inline)` on the `<main>`), so it starts on the same edge as the notifications, the breadcrumbs and the header.
- A page body that fills the screen (an empty state, a centred form) is `<main class="flex min-h-full flex-col">` in the default slot. Its height is what is left under the breadcrumbs, so it never scrolls by the breadcrumb row; do not subtract the breadcrumbs yourself.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `navigationLabel` is now `navigationAriaLabel`.

## Related

- [sidebar](sidebar.md): the navigation rail that goes in the `navigation` slot; it owns its own width, resize and collapse.
- [app-header](app-header.md): the bar that goes in the `header` slot.
- [help-panel](help-panel.md): the content of the tools region.
- [docked-panel](docked-panel.md): what goes in the `docked-panels` slot, a companion that outlives the page.
- [drawer](drawer.md): what the navigation and tools regions become below `compactBelow`.
- [resizable](resizable.md): a split between panes inside a page, without the shell.
- [alert](alert.md): the flash messages composed into the `notifications` slot.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigationAriaLabel` | `string` | `''` | Accessible name of the navigation drawer. Empty uses the locale catalog (`Navigation`). |
| `toolsLabel` | `string` | `''` | Title of the tools region, shown in its header. Empty uses the locale catalog (`Help`). |
| `toolsWidth` | `number` | `320` | Width of the tools region in pixels while not compact. |
| `splitPanelTitle` | `string` | `''` | Title of the split panel, shown in its header. Empty uses the locale catalog (`Details`). |
| `storageKey` | `string` | `''` | When set, the split panel size and position and the navigation and tools open state are kept in `localStorage` under it. |
| `compactBelow` | `number` | `768` | Width of the layout itself, in pixels, under which navigation and tools become drawers and the split panel moves down. |

Two-way values (`v-model:navigationOpen`, `v-model:toolsOpen`, `v-model:splitPanelOpen`, `v-model:splitPanelPosition`, `v-model:splitPanelSize`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The page content (the consumer's `<main>`). Fills the content region under the breadcrumbs, so a full-height body (`min-h-full`) takes the rest of the height without overflowing; taller content scrolls. |
| `navigation` | { drawer: boolean, closeNavigation: () => void } | The navigation rail. Rendered once: beside the content, or inside the navigation drawer when compact. `closeNavigation` closes the drawer, e.g. after an item is chosen. |
| `navigation-panel` | — | A second navigation level under the header, at the inline start of the content, tools and split panel (the sidebar beside an icon bar in `navigation`). It owns its width. Not rendered while compact: render the same content in `navigation` when its `drawer` flag is true. |
| `header` | { compact: boolean, openNavigation: () => void, toggleNavigation: () => void, toggleTools: () => void } | The global header, above content, tools and split panel. |
| `notifications` | — | Flash messages (`Alert`) above the breadcrumbs and the content; stays in place while content scrolls. |
| `breadcrumbs` | — | Breadcrumbs above the content, inside the scroll area; the page body fills the height left under them. |
| `tools` | — | The tools region's body, usually a `HelpPanel`. |
| `split-panel` | — | The split panel's body. |
| `docked-panels` | — | One or two `DockedPanel`s, outside the page: at the inline end over the full height, or at the bottom under the header, the content, the tools and the split panel. Pinned, they take their size from the layout; floating, they sit over it. |

## v-model

Each two-way value is a named `defineModel`, so its `update:*` event is generated, not hand-declared. Unbound, each one keeps its own local state.

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:navigation-open` | `boolean` | `true` | `update:navigationOpen` | Whether the navigation region shows beside the content. Not used while compact, where navigation is a drawer. Same name on `ConsoleLayout`. |
| `v-model:tools-open` | `boolean` | `false` | `update:toolsOpen` | Whether the tools region (help) is open; while compact it drives the tools drawer. |
| `v-model:split-panel-open` | `boolean` | `false` | `update:splitPanelOpen` | Whether the split panel is open. |
| `v-model:split-panel-position` | `'bottom' \| 'side'` | `'bottom'` | `update:splitPanelPosition` | Where the split panel sits: under the content or beside it. Bottom while compact. |
| `v-model:split-panel-size` | `number` | `320` | `update:splitPanelSize` | Height (bottom) or width (side) of the split panel in pixels; emitted on every step. |

## States

- Visual states: `default`, `compact`; per region `open` / `closed`; the split separator `focus-visible` and `resizing`.
- `data-compact` on the root while the layout is narrower than `compactBelow`.
- `data-navigation`, `data-tools`, `data-split-panel` on the root: `open` | `closed`.
- `data-split-panel-position` on the root: `bottom` | `side` (always `bottom` while compact).
- `data-resizing` on the split separator while it is dragged.
- Fill: while the body holds an element with `data-layout-fill`, the body is a `flex flex-col min-h-0` item of the content region, so a page that fills (a chat, an editor) gets the exact height under the header and scrolls inside itself instead of scrolling the content region.
- Docked panels: a `DockedPanel` in full screen makes the navigation and the page column `inert`. Each layout measures itself for its own panels; one nested in the page changes nothing for the panels of the outer one.
- First render (server and client) is the wide layout; the compact layout applies after mount, once the layout has measured itself.

## Accessibility

- Skip link: the first focusable element is a `SkipLink` (`Skip to content`, from its locale catalog), visually hidden until focused; activating it moves focus to the content region (`app-layout__content`, which takes `tabindex="-1"` for the jump), past the navigation and the header. Every layout built on `AppLayout` (`ConsoleLayout`) gets it by construction.
- Focus when a region closes: when the tools region or the split panel closes with focus inside it, focus returns to the control that was focused when it opened, or to the content region (`tabindex="-1"` until it blurs, no scroll) when that control is gone, hidden or never was (a region open from the start or from storage). Moving the split panel to the other side with focus inside it puts focus on the moved panel's position button. Focus outside the closing region is left alone.
- Keyboard map: `Tab` reaches the region controls in DOM order (navigation, header, content, split panel, tools). On the split separator: `ArrowUp` / `ArrowDown` grow and shrink a bottom panel; `ArrowLeft` / `ArrowRight` grow and shrink a side panel (mirrored under RTL); `Shift` makes the step 64 px instead of 16 px; `Home` / `End` go to the minimum / maximum. `Escape` closes a compact drawer (from `Drawer`) and returns focus to the control that opened it. The split panel and tools bodies are `role="group"` named by their heading, and each is a tab stop (`tabindex="0"`) only while it overflows and holds no control `Tab` reaches, the scroll-region rule of `ScrollArea` (the shared `use-holds-tabbable`), so a keyboard reader can scroll a body with no control and a body that fits or holds links and fields adds no empty stop.
- Single clicks (WCAG 2.5.7): a click on the split separator, or `Space` on it, opens the [handle menu](dropdown-menu.md) (`app-layout__split-menu`) with Wider and Narrower for a side panel, Taller and Shorter for a bottom one.
- ARIA: the tools region and the split panel are `<section aria-labelledby>` their header title (`<h2>`); the separator is `role="separator"` with `aria-orientation`, `aria-valuenow` / `aria-valuemin` / `aria-valuemax` in pixels, `aria-controls` the split panel and an accessible name from the catalog. The compact drawers are named by `navigationAriaLabel` and `toolsLabel`. The layout adds no landmark of its own around the content; the consumer's `<main>` and `Sidebar` `<nav>` are the landmarks.

## Right-to-left

- Icons: the position toggle icons (`az az-app-window` family) are not mirrored; close is not mirrored.
- Keyboard: on a side split panel, the arrow that points away from the panel grows it, `ArrowLeft` in LTR, `ArrowRight` in RTL.

## Responsive

- Container queries: the root is `@container/app-layout`; a `ResizeObserver` on the root switches to compact when its own width is under `compactBelow` (768 px by default), so the layout also goes compact inside a narrow host, not only on a narrow viewport.
- First paint: with the default `compactBelow` (768 px) the navigation rail and the tools region also carry a container query (`@max-3xl/app-layout:hidden`), so a server-rendered page never paints the rail on a phone before the script measures the root.
- Narrow (compact): navigation renders in a `Drawer` from the inline end, the tools in a `Drawer`, the split panel is forced to the bottom and its position toggle hides; the split panel's maximum is 70 % of the layout height.
- Touch: region buttons are `IconButton`; the separator has a 44 px hit area on a coarse pointer and pointer drag works with touch (pointer events).
- Reflow: the content scrolls on its own; no horizontal scroll at 320 px.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `appLayout.navigation` | Navigation | `navigationAriaLabel` |
| `appLayout.tools` | Help | `toolsLabel` |
| `appLayout.closeTools` | Close help | — |
| `appLayout.splitPanel` | Details | `splitPanelTitle` |
| `appLayout.closeSplitPanel` | Close panel | — |
| `appLayout.resizeSplitPanel` | Resize panel | — |
| `appLayout.showAtSide` | Show beside the content | — |
| `appLayout.showAtBottom` | Show under the content | — |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use as the frame of a console screen: every region at once. The navigation rail, the global header with a help button, a flash message, the breadcrumbs, the page, the split panel under it with the selected service, and a help button that opens the help panel in the tools region.

File: `examples/app-layout/default.vue`

### Content

#### Notifications

Use to tell the person about something that happened or will happen to the whole page: two flash alerts stacked in the notifications region above the breadcrumbs; each one closes on its own.

File: `examples/app-layout/notifications.vue`

### Layout

#### Full height page

Use when the page body must fill the screen, such as an empty state: breadcrumbs over a main that is min-h-full and centres the empty state in the height left under the breadcrumbs, with no scroll.

File: `examples/app-layout/full-height-page.vue`

#### Split panel side

Use for a list whose selected row opens its details beside it: the split panel sits at the side. Its position and size are kept under a storage key, so the reader finds the panel where they left it after a reload.

File: `examples/app-layout/split-panel-side.vue`

#### Compact

Use when the frame sits in a narrow host, such as a phone or a side frame: the layout measures its own width, so the navigation and the help turn into drawers opened from the header, and the split panel stays at the bottom.

File: `examples/app-layout/compact.vue`

### Behavior

#### Help open

Use when a page opens with its help showing: when the layout is at least 768px wide (its compact width), the tools region opens with a help panel for the page; the help button in the header closes and reopens it. On a narrower layout the help starts closed and the same button opens it as a drawer.

File: `examples/app-layout/help-open.vue`
