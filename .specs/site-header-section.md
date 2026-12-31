---
name: site-header-section
category: section
structure: monolithic
status: implemented
spec_version: 11
created: 2026-11-05
last_updated: 2026-12-31
checksum: 0e091e3c3539c8ed953bef23f64fcfb7d5e2a61a7038f629d9ad2b0e1acbdae2
template: 2
---

# SiteHeaderSection — Component Spec

## Purpose

The marketing site's own navigation: a sticky bar with the Azion mark, the mega-menu triggers and plain links, and the contact, login and sign-up actions, plus the sheet that carries the same tree when the bar is under 78rem wide. It is a page section: the site places it from a `{ _id: 'site-header-section', props }` entry and binds `props` straight onto it, and it composes `app-header`, `brand`, `navigation-menu`, `icon-button`, `search-trigger`, `button`, `drawer`, `panel-header`, `panel-footer`, `scroll-area` and `sidebar-menu`. Each mega-menu lists its panel as columns of groups, and the sheet's drill-down tree is projected from the same menus, so an entry added to a panel is in both. The open state of the sheet, its drill path and the bar's inline inset are local state. Search is the collapsible `search-trigger`, first in the bar's end group (before contact, login and sign-up, so the call to action closes the bar): the section owns no palette, it emits `search` (on a click and on ⌘K / Ctrl K) and the page opens its own `command`, as every header does under `rules/azion-ui-header-search.md`.

## When to use

- Use SiteHeaderSection for the marketing site's top bar (mega-menus and mobile sheet).
- At the top of every marketing page, once.

## When NOT to use

- For the Console's application header: use `app-header` directly.
- For an in-page list of links: use `navigation-menu` or `sidebar-menu` directly.

## Related

- `app-header`: the bar primitive the navigation is rendered in.
- `navigation-menu`: the mega-menu the bar opens when the bar is at least 78rem wide.
- `sidebar-menu`: the drill-down tree the sheet carries in a narrower bar.

## Best practices

- Keep a panel to one, two or four columns; only the four-column panel is stretched to the page column.
- Stack a short group under another in the same column (Platform under Observe) instead of adding a fifth column.
- Give every entry an `href`; an entry without one is shown as plain, non-interactive text (a disabled row in the sheet), never a dead `#` link.
- Listen to `search` and open the page's `Command` from it (`@search="searchOpen = true"` beside `<Command v-model:open="searchOpen">`); the trigger already carries ⌘K / Ctrl K.
- Leave `secondaryActionOnPhones` off: on a phone the bar keeps the menu button, the mark, search and the call to action, as azion.com does, and Login stays in the sheet footer.
- Keep search in the bar at every width, never only inside the sheet: one tap reaches it on a phone, as on Vercel, Supabase, Stripe, Tailwind and Cloudflare docs.
- Sticky parts further down the page (a plan table's head row) stop under the bar through `--layout-sticky-top`, which defaults to the bar's height.
- The bar is `--layout-header-height` tall: `HeroSection` already takes it out of a screen-filling band; a bare `Hero variant="screen"` takes `offset="var(--layout-header-height)"`, never a literal length.
- Don't wrap the bar, add a second search button beside it, or bind ⌘K yourself.

## Usage

```vue
<script setup>
  import Command from '@aziontech/ui/command'
  import SiteHeaderSection from '@aziontech/ui/site-header-section'
  import { ref } from 'vue'

  const searchOpen = ref(false)
</script>

<template>
  <SiteHeaderSection
    home="/"
    :menus="[
      {
        value: 'developer',
        label: 'Developer',
        columns: [
          [
            {
              label: 'Docs',
              items: [
                {
                  label: 'Azion Docs',
                  description: 'Documentation and technical references',
                  href: '/docs'
                }
              ]
            }
          ]
        ]
      }
    ]"
    :links="[{ label: 'Pricing', href: '/pricing' }]"
    :contact="{ label: 'Contact', href: '/contact' }"
    :primary-action="{ label: 'Start for free', href: '/signup' }"
    :secondary-action="{ label: 'Login', href: '/login' }"
    @search="searchOpen = true"
  />
  <Command v-model:open="searchOpen"><!-- Command.Input, Command.List … --></Command>
</template>
```

## Props

| Prop                      | Type                      | Default     | Required | JSDoc                                                                                                                                                                                                             |
| ------------------------- | ------------------------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `home`                    | `string`                  | `'/'`       | false    | Where the Azion mark links.                                                                                                                                                                                       |
| `menus`                   | `SiteHeaderSectionMenu[]` | `—`         | true     | The mega-menus, in bar order; each is `{ value, label, columns }` where `columns` is an array of columns, each holding groups of `{ label, href?, items }` and each item `{ label, description?, href?, icon? }`. |
| `links`                   | `SiteHeaderSectionLink[]` | `[]`        | false    | Bar entries that open no panel, after the menus; each is `{ label, href }`.                                                                                                                                       |
| `contact`                 | `SiteHeaderSectionLink`   | `undefined` | false    | Contact link set in the bar from 78rem wide and last in the sheet's tree; `{ label, href }`.                                                                                                                         |
| `primaryAction`           | `SiteHeaderSectionLink`   | `undefined` | false    | The sign-up button, filled, in the bar and in the sheet footer; `{ label, href }`.                                                                                                                                |
| `secondaryAction`         | `SiteHeaderSectionLink`   | `undefined` | false    | The login button beside it, outlined so the sign-up button is the one filled action, in the bar from `sm` up and in the sheet footer; `{ label, href }`.                                                          |
| `secondaryActionOnPhones` | `boolean`                 | `false`     | false    | Keeps the login button in the bar below `sm` too; off, it steps out on phones, as on azion.com, and stays in the sheet footer.                                                                                    |

## Events

| Event    | Payload                                | Description                                                                                                                                  |
| -------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `search` | `(event: MouseEvent \| KeyboardEvent)` | Fired when the search trigger is clicked or ⌘K / Ctrl K is pressed with no mounted `Command` claiming it; open the page's `Command` from it. |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`; the sheet is `open` or closed (local state, owned by `drawer`)
- A group with an `href` is a link in both places: its header in the panel, and the first row of the group in the sheet, in place of the header text
- Closing the sheet resets its drill path; following a leaf of the tree closes the sheet
- The sheet closes on its own when the viewport reaches `xl` (80rem), where the bar shows every entry and the menu button is gone
- The bar reads its own inline inset on mount and on resize, so the four-column panel's collision padding lands it on the page column's leading edge
- Each panel's column count is mirrored on `data-columns` and drives its track count; only a four-column panel is stretched to the page column
- An absent `contact`, `primaryAction` or `secondaryAction` is omitted from the bar and the sheet
- The secondary action steps out of the bar below `sm` unless `secondaryActionOnPhones`; the sheet footer always carries it

## Motion & Animations

| Trigger    | Animation / Transition                                         | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ---------- | -------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| mark hover | `transition-opacity duration-fast-02 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region             | Token (TOKENS.md)                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------- |
| focus ring         | `var(--ring-color)`, offset `var(--bg-canvas)`                                            |
| mark link shape    | `var(--shape-control)`                                                                    |
| panel column width | `var(--layout-measure-site-header)`, `var(--layout-boundary-inline)`, `var(--spacing-md)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the mark link draws the ring token; triggers, items and buttons own theirs.
- Keyboard map: `Tab` moves through the bar; ⌘K / Ctrl K fires `search` (a mounted `Command` claims the shortcut first); the mega-menu and the sheet own their keyboard models (arrows, `Enter`, `Esc` closes and restores focus to the trigger).
- ARIA: the bar is the `app-header` landmark named "Azion", so the root is a plain `div`; the mark link is named "Azion home"; the bar's mega-menu navigation is named "Main" and the sheet's tree "Main menu", so no landmark repeats the banner's name; the menu button "Open navigation" is an icon button with a name that declares `aria-haspopup="dialog"` and mirrors the sheet in `aria-expanded`; the search trigger is named "Search" and announces `aria-keyshortcuts` (`Meta+K Control+K`); the sheet is titled "Menu".
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by the composed components.
- `motion-reduce:transition-none` on the mark link; the sheet and the panels own their reduced-motion fallbacks.
- Touch target: the medium buttons and icon buttons are at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer.

## Internationalization

| Key                                | English source  | Override prop |
| ---------------------------------- | --------------- | ------------- |
| `siteHeaderSection.open`           | Open navigation | —             |
| `siteHeaderSection.home`           | Azion home      | —             |
| `siteHeaderSection.search`         | Search          | —             |
| `siteHeaderSection.menu`           | Menu            | —             |
| `siteHeaderSection.navigation`     | Main            | —             |
| `siteHeaderSection.menuNavigation` | Main menu       | —             |

- Formatting: none; menu, link and action labels are the page's own text.
- Mixed languages: a menu, entry, link, contact or action may carry `lang` (a BCP 47 tag) when its `label` is in another language than the page (an English-only area named on a translated site). The bar sets it on the menu trigger, the link trigger, the entry label and the buttons, and the sheet passes it to the `SidebarMenuNode`, so the drawer row and its rail tooltip carry it too.

## Right-to-left

- Layout: logical utilities only; the bar, the panels and the sheet mirror under `dir="rtl"`, and the sheet slides from the end edge as `drawer` places it.
- Icons: the menu, search and arrow glyphs belong to the composed components; the drill-in chevrons mirror as `sidebar-menu` draws them; the mark is not mirrored.
- Keyboard: the mega-menu and the sheet tree own their arrow keys and follow the direction.
- User data: none.

## Responsive

- Container queries: none; the bar switches at viewport breakpoints.
- Narrow (the bar under 78rem, which is every viewport below `xl` and a bar placed in a narrower box on a wide screen): the menus, links and contact leave the bar for the sheet behind the menu button; below `sm` the secondary action steps out unless `secondaryActionOnPhones`. When the bar's content box is under 20rem (a 320 px phone) the AZION wordmark gives way to the reduced "A" mark, so the sign-up button never covers it. Reaching `xl` while the sheet is open closes it.
- Search: the `search-trigger` is first in the end group at every width. While the bar's content box is 47rem (752 px) or wider it is the field: magnifier, `Search` and the `⌘K` keycap (`Ctrl K` off Apple platforms, drawn by `kbd`); narrower (tablet and phone) it folds to a 32 × 32 px magnifier button named "Search", with the label as a tooltip and a 44 px touch area, beside the call to action. It never moves into the sheet. On a touch screen (`pointer: coarse`) the keycap is hidden at every width, since there is no keyboard to press it; the field keeps its label. Every form opens the same palette: the click and ⌘K / Ctrl K both emit `search`.
- Touch: medium buttons and icon buttons extend to 44 × 44 px on a coarse pointer; the home mark carries an invisible `aria-hidden` touch target that extends its hit area to 44×44 px on a coarse pointer; the phone navigation rows are `SidebarMenu` rows (44 px on a coarse pointer); the mega-menu opens on click as well as hover. On a fine pointer the home mark's hit area is 24 × 24 px.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the sheet scrolls inside `scroll-area`.

## Performance

- Bundle budget: the `site-header-section` entry in `.size-limit.json` (it carries `navigation-menu`, `sidebar-menu`, `drawer` and `app-header`).
- Runtime budget: one resize listener and one media query, both removed on dispose.
- Heavy parts: none; the panels render on open.

## Examples

- Default: the site's navigation; `search` opens a `Command` palette on the page, search folds to a magnifier button below 752 px and drops its keycap on touch screens, and Login steps out of the bar on phones.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
