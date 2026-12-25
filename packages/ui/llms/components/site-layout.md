---
title: "Site Layout"
description: "The marketing site's chrome, composed once in the app: `SiteHeaderSection` on top, the page's sections in the layout's `<main>`, `SiteFooterSection` at the foot, and the `Command` search palette wired to the bar's sea…"
import: "@aziontech/ui/site-layout"
structure: monolithic
stability: ga
url: https://design.azion.run/components/site-layout
md_url: https://design.azion.run/components/site-layout.md
json_url: https://design.azion.run/components/site-layout.json
---

# Site Layout

> The marketing site's chrome, composed once in the app: `SiteHeaderSection` on top, the page's sections in the layout's `<main>`, `SiteFooterSection` at the foot, and the `Command` search palette wired to the bar's search button and to ⌘K / Ctrl K. The navigation and the footer are data (the `SiteHeaderSection` and `SiteFooterSection` props), the canvas is painted with the theme tokens so a dark site never shows an unpainted page below the fold, and the palette lists every destination of the navigation by default. Site pages are only their sections, rendered through the default slot; they never repeat the bar or the footer.

- Import: `import SiteLayout from '@aziontech/ui/site-layout'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [site-layout.json](site-layout.json)

## Usage

```vue
<script setup lang="ts">
  import SiteLayout from '@aziontech/ui/site-layout'

  import { footer, navigation } from './site-chrome'
</script>

<template>
  <SiteLayout
    :navigation="navigation"
    :footer="footer"
  >
    <RouterView />
  </SiteLayout>
</template>
```

## When to use

- Use SiteLayout once in the marketing app for the site chrome.
- Every public marketing page (home, product, solution, company, legal): put one `SiteLayout` in the app's root (around `RouterView`) and render each page's sections as its default slot.
- A site that needs the Azion navigation, footer and search palette without hand-composing `AppHeader`, `NavigationMenu`, `Footer`, `SearchTrigger` and `Command`.

## When not to use

- The signed-in console: `ConsoleLayout`. Documentation: `DocLayout`.
- A one-off landing page with no site navigation (a campaign form): render the sections on their own.

## Do

- Compose the layout once, in the app's root; each route renders only its sections. Never add `SiteHeaderSection`, `SiteFooterSection`, `AppHeader` or `Footer` to a page.
- The site is dark: set `data-theme="dark"` on `<html>` (in `index.html`), so the layout, the teleported menus and the palette all resolve the dark tokens.
- Bind the real navigation and footer data once (`navigation`, `footer`); give every navigation item an `href` so it also appears in the search palette.
- Add extra palette groups (articles, docs results) in the `search` slot; listen to `search-select` for them.
- The page renders no `<main>` of its own: the layout owns the landmark.

## Related

- `SiteHeaderSection`: the bar and its mega-menus; `navigation` is bound onto it.
- `SiteFooterSection`: the footer; `footer` is bound onto it. In `variant="site"` it spans the full width like the bar, with no side rules, and opens on a plain full-width rule, the same clean line as the bar's, with no corner marks.
- `Container`, `Spacer`: the frame the page's sections stack in, inside the slot.
- `Command`: the search palette the bar's search button opens.
- `shell/shell-site`: the block that shows this layout with the azion.com navigation and footer.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigation` | `SiteLayoutNavigation` |  | **Required.** The bar, bound onto `SiteHeaderSection`: `{ menus, home?, links?, contact?, primaryAction?, secondaryAction?, secondaryActionOnPhones? }`. |
| `footer` | `SiteLayoutFooter` | `undefined` | The footer, bound onto `SiteFooterSection`: `{ variant?, home?, columns?, socials?, statusLabel?, statusSeverity?, languages? }`; `variant` defaults to `site`. No footer when absent. |
| `searchPlaceholder` | `string` | `''` | Placeholder of the palette's input. Empty uses the locale catalog (`Search the site`). |
| `navOverlay` | `boolean` | `false` | Floats the bar over the page's first band instead of stacking it above; the bar stays sticky over the whole page. |

Two-way values (`v-model:searchOpen`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent \| KeyboardEvent, page: SiteLayoutPage)` | Fired when a navigation destination is chosen in the palette (`{ label, href }`); the layout then follows it (with the app's router for an in-site path). Event first. |
| `search-select` | `(event: MouseEvent \| KeyboardEvent, value: string \| number)` | Fired when a palette item from the `search` slot is chosen. Event first. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The page's sections, rendered inside the layout's `<main>`. |
| `search` | { query: string } | Extra `Command.Group`s listed before the navigation destinations. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:search-open` | `boolean` | `false` | `update:searchOpen` | Whether the search palette is open; the bar's search button and ⌘K / Ctrl K set it. |

## States

- Visual states: `default`; the palette `open` / `closed`; the bar's sheet and mega-menus own their states (`SiteHeaderSection`).
- `navOverlay` (mirrored on `data-nav-overlay`): the root becomes a one-column grid where the bar and the main landmark share the first row, so the first band runs under the bar (a home page whose hero art fills the top); the bar stays sticky to the end of the page and the footer takes the second row.
- Unsafe `href` on a navigation row, crumb, section or palette page (`javascript:`, `data:`, any non-web scheme, `//host`): the row renders with no link and choosing it, by pointer or keyboard, follows nothing; `navigate` still fires, so the handler decides.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid` (the sections own their states).

## Accessibility

- Landmarks: the bar is the `SiteHeaderSection` banner named "Azion"; the sections are inside the layout's single `<main>`; the footer is the `SiteFooterSection` `contentinfo`. A page must not render a second `<main>`.
- Skip link: the first `Tab` stop is a `SkipLink` (`Skip to content`, visible on focus); it moves focus to the `<main>` (given a generated `id`), past the bar.
- Keyboard map: `Tab` runs skip link: bar: page: footer; `⌘K` / `Ctrl K` opens the palette (owned by `Command`); in the palette `ArrowUp` / `ArrowDown` move, `Enter` chooses, `Escape` closes and returns focus. The bar's menus and sheet own their keyboard models.
- Route announcement: after an in-site route change remounts the `<main>`, the layout focuses the first `h1` of the new page one frame after render (after the palette returned focus), adding `tabindex="-1"` when missing; that `h1` draws no focus ring. A late `h1` is awaited and focused unless focus moved. Never on the first render, a query or hash change, or when the page took focus itself. Pages never focus their own `h1`.

## Right-to-left

- Icons: none of its own.
- Keyboard: arrow handling is `Command`'s and `SiteHeaderSection`'s, both direction-aware.
- User data: destination labels render inside `Command.Item` with `dir="auto"`.

## Responsive

- Container queries: none of its own; `SiteHeaderSection` switches to its sheet below `xl` and `SiteFooterSection` reflows its rows.
- Narrow: the main column is full width; the sections own their measure (`Container`).
- Touch: owned by the composed components.
- Reflow: no horizontal scroll at 320 px; the page scrolls the document (no inner scroll area), so a full-page capture shows the whole page.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `siteLayout.searchPlaceholder` | `Search the site` | `searchPlaceholder` |
| `siteLayout.noMatch` | `No page matches your search.` | — |
| `siteLayout.pages` | `Pages` | — |

- Formatting: none. Navigation and footer text is consumer data.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for the chrome around a marketing page of sections: SiteHeaderSection with a mega-menu and the account actions, the hero and a framed section in the slot, and SiteFooterSection closing the frame. The bar's search opens the ⌘K palette with every navigation destination.

File: `examples/site-layout/default.vue`

### Navigation overlay

Use `nav-overlay` on a home page whose hero fills the top of the window: the bar floats over the first band instead of stacking above it, stays sticky to the end of the page, and the footer still closes it.

File: `examples/site-layout/navigation-overlay.vue`
