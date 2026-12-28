---
title: "Doc Layout"
description: "The documentation chrome, composed once in the app: header, navigation rail, article, outline and footer."
import: "@aziontech/ui/doc-layout"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-layout
md_url: https://design.azion.run/components/doc-layout.md
json_url: https://design.azion.run/components/doc-layout.json
---

# Doc Layout

> The documentation chrome, composed once in the app: header, navigation rail, article, outline and footer.

- Import: `import DocLayout from '@aziontech/ui/doc-layout'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [doc-layout.json](doc-layout.json)

It has a sticky header (at the inline start the compact menu button, the Azion Docs mark and the section links; an empty `AppHeader.Center` spacer; at the inline end `SearchTrigger` and then the app's actions, the way most docs sites end their header with the search), the navigation rail (`Sidebar` + `SidebarMenu`) on the inline start, resizable by dragging its edge and collapsible to a thin edge that brings it back, the article in the layout's `<main>`, the "On this page" rail (`DocTableOfContents`) on the inline end with its own slot below it: filled from the page itself: every `DocHeading` of level 2 or 3 that carries an `anchor`, and every `DocChangelogEntry`, rendered anywhere in the default slot registers with the layout, and the rail lists them in document order, so a page composed once in the app needs no wiring to feed its outline, and the footer under the article. The **document** scrolls: the header and both rails are sticky, so a full-page capture shows the whole article, the browser's find and scroll restoration work, and the dark canvas is painted to the end. The outline follows the reading position, a jump clears the sticky header, and below `lg` the rail moves into a drawer opened from the header. The `Command` palette lists every navigation page. Doc pages are only their article (page bodies with no header, rail or footer of their own), rendered through the default slot.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup lang="ts">
  import DocLayout, { type DocLayoutNavGroup } from '@aziontech/ui/doc-layout'

  const navigation: DocLayoutNavGroup[] = [
    {
      label: 'Get started',
      items: [{ id: 'first-deploy', label: 'First deploy', href: '/get-started/first-deploy' }]
    }
  ]
</script>

<template>
  <DocLayout :navigation="navigation">
    <RouterView />
  </DocLayout>
</template>
```

A page (the route's component) is only its article; its anchored headings fill the outline:

```vue
<script setup lang="ts">
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocProse from '@aziontech/ui/doc-prose'
</script>

<template>
  <article class="layout-column-content layout-boundary-inline">
    <DocPageHeader title="First deploy" />
    <DocProse>
      <DocHeading anchor="before-you-start">Before you start</DocHeading>
      <p>An Azion account.</p>
    </DocProse>
  </article>
</template>
```

## When to use

- Every documentation page (guide, reference, legal, changelog): put one `DocLayout` in the app's root (around `RouterView`) and render each page's article as its default slot.
- A docs site that needs the navigation rail, the outline and the search palette without hand-composing `AppHeader`, `Sidebar`, `SidebarMenu`, `DocTableOfContents`, `Drawer` and `Command`.

## When not to use

- The signed-in console: `ConsoleLayout`. Marketing pages: `SiteLayout`.
- Never as part of a page: a page body is only its article, so it never renders `DocLayout`. A docs home with no outline rail is still a page inside the one layout: its headings carry no `anchor`, so nothing registers and the end rail is not rendered.

## Do

- Compose the layout once, in the app's root; each route renders only its article. Never put a header, a rail or an inner scroll area in a page.
- Give every navigation row an `id` and an `href` (an in-app path is followed with the router; never `to`); leave `activeKey` empty so the current page follows the route.
- Never hand the outline to the layout: give each section heading a `DocHeading` with an `anchor` and the layout lists it, in document order, with the heading's own text, and tracks which one is in view. A heading without `anchor` stays out of the outline.
- Put the theme switch in `navigation-footer`, the GitHub and Console links in `actions`, a call to action (`DocCallToAction`) in `aside`, and the site footer (`Footer variant="content"`) in `footer`. The `aside` content shows only on pages with an outline, so a shared call to action never lands on the docs home.
- The page renders no `<main>` and no `ScrollArea` around the article: the document scrolls.
- Bind `v-model:navigation-open` and `v-model:navigation-width` to state the app persists (local storage, a cookie) so the rail keeps the reader's size and collapsed state across pages and reloads; leave them unbound and the rail resets on each mount.
- A drill row (`type: 'drill'`) opens its level in place; the rail's Back then reads `Back to Docs` at the first level. Set `rootLabel` when the tree is not the whole docs (`Back to API reference`); never add a hand-made Back row to `navigation`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `navigationExpanded` is now `navigationOpen`.
- `outline` was removed: delete the prop: give each section DocHeading an anchor (level 2 or 3) inside the page and the layout lists it in the On this page rail by itself; a page with no anchored heading shows no outline rail.
- `activeId` is now `activeKey`.

## Related

- `DocTableOfContents`: the outline rail; the registered headings and `outlineGroups` are bound onto it.
- `DocHeading`: headings whose anchor links the layout scrolls to, clearing the sticky header; an anchored level 2 or 3 heading registers itself as an outline entry.
- `DocChangelogEntry`: each entry registers itself as a level 2 outline entry.
- `useHeadingOutline` (`@aziontech/ui/use-heading-navigation`): the registration a custom heading calls to join the outline.
- `DocPageHeader`, `DocProse`, `DocPreviousNext`: the article parts rendered in the default slot.
- `Sidebar`, `SidebarMenu`: the navigation rail; `navigation` is mapped onto `SidebarMenu` groups.
- `SearchTrigger`, `Command`: the header search and the palette it opens.
- `shell/shell-docs`: the block that shows this layout with a sample docs tree.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigation` | `DocLayoutNavGroup[]` | `[]` | The docs tree: groups of rows, each `{ id, label, icon?, href?, tagValue?, disabled?, type?, defaultOpen?, children? }`; an in-app `href` is followed with the router. |
| `activeKey` | `string` | `''` | Id of the current row. Empty matches the current route against each row's `href`. |
| `sections` | `DocLayoutSection[]` | `[]` | The header's section links (`Reference`, `Guides`), each `{ label, href? }`; shown from `lg`. |
| `home` | `string` | `'/'` | Where the Azion Docs mark links. |
| `outlineGroups` | `DocTableOfContentsGroup[]` | `[]` | Complementary link groups under the outline (GitHub, Community). |
| `ariaLabel` | `string` | `''` | Accessible name of the navigation landmark. Empty uses the locale catalog (`Documentation`). |
| `rootLabel` | `string` | `''` | Names the top of the docs tree in the rail's Back button on the first drill level (`Back to Docs`); deeper levels name their parent row. Empty uses the locale catalog (`Docs`). |

Two-way values (`v-model:searchOpen`, `v-model:navigationOpen`, `v-model:navigationWidth`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent \| KeyboardEvent, item: DocLayoutNavItem)` | Fired when a navigation row or a palette page is chosen; the layout then follows its `href` (an in-app path with the router). Event first. |
| `search-select` | `(event: MouseEvent \| KeyboardEvent, value: string \| number)` | Fired when a palette item from the `search` slot is chosen. Event first. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The article, rendered inside the layout's `<main>`. |
| `actions` | — | The header's end actions after the search (GitHub, Console). |
| `navigation-footer` | — | The foot of the navigation rail and of the drawer (the theme switch). |
| `aside` | — | Content under the outline in the end rail (a `DocCallToAction`). |
| `footer` | — | The footer under the article (`Footer variant="content"`). |
| `search` | { query: string } | Extra `Command.Group`s listed before the navigation pages. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:search-open` | `boolean` | `false` | `update:searchOpen` | Whether the search palette is open; the header search and ⌘K / Ctrl K set it. |
| `v-model:navigation-open` | `boolean` | `true` | `update:navigationOpen` | Whether the navigation rail is open from `lg`; `false` collapses it to the edge affordance that brings it back. No effect below `lg`, where the rail is a drawer. |
| `v-model:navigation-width` | `number \| null` | `null` | `update:navigationWidth` | The rail's width in px after the reader drags its edge; `null` uses the natural width (`var(--container-2xs)`). Clamped by `Sidebar` between `var(--container-3xs)` and `var(--container-sm)`. |

## States

- Visual states: `default`; from `lg` the rail is `expanded` or `collapsed` (`Sidebar` `data-collapsed`, the edge affordance shown) and `resizing` while dragged; below `lg` the rail is a drawer (`open` / `closed`) opened from the header, with the menu button shown when the layout has any of `navigation`, `sections` or the `navigation-footer` slot; the end rail shows from `xl` when the page registered at least one heading (the `aside` slot renders under the outline, never on its own); below `xl` the same outline is a collapsed "On this page" disclosure (a native `details`, `open` / closed) above the article that closes when an entry is chosen, and the `aside` content renders under the article; the palette `open` / `closed`.
- Outline: built from the headings the page registers, in document order, updated as a page mounts, changes or leaves (a route change swaps the entries); no heading registers on the server, so the server render and the first client render carry no outline rail and it appears once the page mounts. The entry of the heading nearest the top of the viewport (under the header) carries `aria-current="location"`; choosing an entry or a heading anchor scrolls the heading under the header and updates the address hash; a click with a modifier key (⌘ or Ctrl, Shift, Alt) is left to the browser, so it opens the section in a new tab.
- Unsafe `href` on a navigation row, crumb, section or palette page (`javascript:`, `data:`, any non-web scheme, `//host`): the row renders with no link and choosing it, by pointer or keyboard, follows nothing; `navigate` still fires, so the handler decides.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid` (the article owns its states).

## Accessibility

- Landmarks: the header is `AppHeader` (`<header>` named by the catalog `Documentation sections` on its section links); the rail is the `Sidebar` `<nav>` named by `ariaLabel`; the article is inside the single `<main>`; the end rail is an `<aside>` holding the `DocTableOfContents` navigation landmarks. A page must not render a second `<main>`.
- Skip link: the first `Tab` stop is a `SkipLink` (`Skip to content`, visible on focus); it moves focus to the `<main>` (given a generated `id`), past the header and the rail.
- Keyboard map: `Tab` runs skip link: header: rail: article: end rail: footer; the rail's resize handle is a focusable `separator` (`Resize navigation`) moved with `ArrowLeft` / `ArrowRight`, its collapse button (`Collapse navigation`) folds the rail and the edge affordance's button (`Expand navigation`) brings it back, all owned by `Sidebar`; `⌘K` / `Ctrl K` opens the palette (`Command`); the compact menu button opens the drawer, `Escape` closes it and returns focus. Choosing an outline entry moves focus to its heading (made focusable with `tabindex="-1"`).
- Focus in sight: the page pads its scroll by the height of the sticky header, so a control reached by keyboard never ends up under it (WCAG 2.4.11).
- Names: the mark link (`Azion Docs home`), the compact menu button (`Open documentation navigation`) and the search (`Search docs`) come from the locale catalog.

## Right-to-left

- Resize: dragging and the arrow keys follow the inline direction (`Sidebar` mirrors them under `dir="rtl"`); the collapse and expand glyphs mirror.
- Icons: the mark is not mirrored; `SidebarMenu` and `DocTableOfContents` mirror their own glyphs.
- Keyboard: arrow handling is `SidebarMenu`'s and `Command`'s, both direction-aware.
- User data: labels follow the page direction in `SidebarMenu`, `DocTableOfContents` and `Command`; none sets a `dir` of its own.

## Responsive

- Breakpoints (viewport, because the layout is the page): the navigation rail shows from `lg`, resizable and collapsible, and is a drawer below (no resize or collapse there); the outline rail shows from `xl`, and below it the outline is a collapsed "On this page" disclosure above the article; the section links show from `lg`. Under a header narrower than `24rem` (the header's `@container`) the `Docs` badge beside the mark is hidden, so it never slides under the search button. The header is an `@container`, so `SearchTrigger collapsible` folds to the magnifier on a narrow header.
- Header: the search and the `actions` slot always sit at the inline end, pushed there by an empty `AppHeader.Center`; at every width the mark stays at the start and the search never moves next to it. The start region keeps its content's width and the end region gives way instead: when the header runs out of room (a tablet width with a long `actions` slot), the unfolded search field shrinks first, so it never paints over the mark or its badge.
- Narrow: the article takes the full width; the outline opens from the "On this page" disclosure above it, and the end rail content (`aside`) renders once under the article, before the footer, so a call to action never disappears on a tablet or a phone.
- Touch: menu button and search are 32 px controls, 44 px on coarse pointers through their components.
- Reflow: no horizontal scroll at 320 px; the document scrolls, never an inner region.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `docLayout.navigation` | `Documentation` | `ariaLabel` |
| `docLayout.sections` | `Documentation sections` | — |
| `docLayout.home` | `Azion Docs home` | — |
| `docLayout.badge` | `Docs` | — |
| `docLayout.openNavigation` | `Open documentation navigation` | — |
| `docLayout.search` | `Search docs` | — |
| `docLayout.noMatch` | `No page matches your search.` | — |
| `docLayout.pages` | `Pages` | — |
| `docLayout.root` | `Docs` | `rootLabel` |
| `docLayout.collapseNavigation` | `Collapse navigation` | — |
| `docLayout.expandNavigation` | `Expand navigation` | — |
| `docLayout.resizeNavigation` | `Resize navigation` | — |

- Formatting: none. Navigation and outline text is consumer data.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it as the docs chrome around an article: section links and search in the sticky header, the docs tree with the theme switch at its foot, the article in the slot, whose anchored DocHeadings fill and drive the On this page rail on their own, a call to action under the rail and the footer under the article. The document scrolls; the header and both rails stay in view.

File: `examples/doc-layout/default.vue`

### Persisted rail

Use `v-model:navigation-open` and `v-model:navigation-width` when the rail should keep its size and state across reloads. The navigation rail is resized by dragging its edge (or the arrow keys on its handle) and collapsed from the button at its foot; here both models are saved to local storage.

File: `examples/doc-layout/persisted-rail.vue`
