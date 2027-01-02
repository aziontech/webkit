---
title: "Platform Directory Section"
description: "A directory of Azion's products under a section title: one column per product group (Build, Store, Secure, Observe), each row an icon, a product name and one line about it, linking to that product."
import: "@aziontech/ui/platform-directory-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/platform-directory-section
md_url: https://design.azion.run/components/platform-directory-section.md
json_url: https://design.azion.run/components/platform-directory-section.json
---

# Platform Directory Section

> A directory of Azion's products under a section title: one column per product group (Build, Store, Secure, Observe), each row an icon, a product name and one line about it, linking to that product. It is a page section (the site places it from a `{ _id: 'platform-directory-section', props }` entry and binds `props` straight onto it) so its whole API is the props below, and it composes `module`, `module-header`, `registration-frame` and `link-directory` rather than owning any anatomy of its own.

- Import: `import PlatformDirectorySection from '@aziontech/ui/platform-directory-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [platform-directory-section.json](platform-directory-section.json)

## Usage

```vue
<script setup>
  import PlatformDirectorySection from '@aziontech/ui/platform-directory-section'
</script>

<template>
  <PlatformDirectorySection
    anchor="products"
    eyebrow="Platform"
    title="Everything you need to build and run applications"
    description="Build, store, secure and observe applications on one platform."
    aria-label="Azion products"
    :groups="[
      {
        title: 'Build',
        items: [
          {
            icon: 'az az-functions',
            title: 'Functions',
            description: 'Run code globally with no cold starts',
            href: '/products/functions'
          }
        ]
      },
      {
        title: 'Store',
        items: [
          {
            icon: 'az az-kv-store',
            title: 'KV Store',
            description: 'Store key-value data with low latency',
            href: '/products/kv-store'
          }
        ]
      }
    ]"
  />
</template>
```

## When to use

- Use PlatformDirectorySection for the Azion products directory band.
- On Home, right under the hero, to show every product the platform offers at a glance.
- On a solution, product or pricing page that repeats the full product map.

## When not to use

- For a handful of icon-led use cases: use `customer-use-cases-section`.
- For a site-wide navigation menu: use `navigation-menu`.
- Inside another band's cell: compose `link-directory` directly.

## Do

- Keep to four groups or fewer; the directory fans out to one column per group at the large breakpoint, up to four, so one, two or three groups never leave an empty cell.
- Give each item an `href`; an item without a title or a link is skipped, and a group left with no items is skipped too.
- Set `ariaLabel` so the directory's navigation landmark is told apart from the site navigation; left empty, the landmark takes the `title`.
- Use `eyebrow` for the short label above the headline (the page's name for the product map) and `description` for one sentence under it.
- Give the band an `anchor` when a page links to it with a `#hash`.

## Related

- [link-directory](link-directory.md): the named navigation landmark whose columns and rows this band fills.
- [module-header](module-header.md): the headline over the directory.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Short label above the headline; shown only with a title. |
| `title` | `string` | `''` | Headline over the directory, rendered by the section title as its `h2`; the band renders no header, eyebrow or description when empty. |
| `description` | `string` | `''` | One sentence under the headline; shown only with a title. |
| `ariaLabel` | `string` | `''` | Accessible name of the directory's navigation landmark; empty uses the title. |
| `groups` | `PlatformDirectorySectionGroup[]` | `[]` | The columns, in order; each is `{ title, items }` where every item is `{ icon, title, description, href }`. Items without a title or an `href` are skipped, and so are groups left empty. |

## States

- One column per group from the large breakpoint, up to four (`link-directory`'s `columns` is 2, 3 or 4), one column below the small one; the column layout is `link-directory`'s own
- No empty cell: a single group spans the whole row (`data-span="full"`), and with three groups the third spans both columns between the small and the large breakpoints (`data-span="pair"`), so the rule colour never shows through a missing column
- Header: with a `title`, the section title renders the eyebrow and the description that are set around the headline; without one, no header renders
- Anchor: the root carries `id` = `anchor` when set, with a scroll margin so a `#hash` jump clears a sticky header
- Empty: when no group carries a linked item the band renders nothing, not the header, not the frame

## Accessibility

- Keyboard map: `Tab` moves through the product links in reading order; `Enter` follows one. Nothing else in the band is interactive.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the directory is `link-directory`'s `nav`, named by `ariaLabel` (or the title when `ariaLabel` is empty), and each column's overline heading names its list of rows.

## Right-to-left

- Layout: logical utilities and the composed components' own mirroring, so the directory cells fill from the inline start.
- Icons: the band draws none of its own; an item's `icon` renders in `link-directory`.

## Responsive

- One cell per row on phones (`mobileColumns: 1`); from the grid's breakpoints the cells fill the computed track count, a lone column spans every track, and the third of three columns spans two tracks from `sm` and one from `lg`.
- No horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the directory to list every product of the platform by group, as Home places it: the section title over four product groups, framed with corner marks. Items without a title or a link are skipped, and a band with no linked item renders nothing at all.

File: `examples/platform-directory-section/default.vue`

### Content

#### With header

Add an eyebrow, the headline and one sentence under it when the directory needs its own introduction, and an anchor so a page can link to the band with a #hash.

File: `examples/platform-directory-section/with-header.vue`

### Layout

#### Three groups

Check the layout for an odd number of groups: three groups fan out to three columns; between the small and the large breakpoints the third spans the row, so no empty cell shows the rule colour.

File: `examples/platform-directory-section/three-groups.vue`
