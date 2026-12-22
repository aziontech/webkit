---
title: "Doc Table Of Contents"
description: "The \"On this page\" rail: the page's own headings, the active one lit, nested headings indented under their parent, followed by the rail's complementary groups (the repository, the community)."
import: "@aziontech/ui/doc-table-of-contents"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-table-of-contents
md_url: https://design.azion.run/components/doc-table-of-contents.md
json_url: https://design.azion.run/components/doc-table-of-contents.json
---

# Doc Table Of Contents

> The "On this page" rail: the page's own headings, the active one lit, nested headings indented under their parent, followed by the rail's complementary groups (the repository, the community). The rail is a single path that bends inward as the outline nests, and the active marker is a dash cut from that same path, so moving between headings slides the marker **along** the line, through the bends, rather than jumping a separate bar between two positions.

- Import: `import DocTableOfContents from '@aziontech/ui/doc-table-of-contents'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [doc-table-of-contents.json](doc-table-of-contents.json)

## Usage

```vue
<script setup>
  import DocTableOfContents from '@aziontech/ui/doc-table-of-contents'
</script>

<template>
  <DocTableOfContents
    :items="[
      { id: 'deploy', text: 'Deploy an application', depth: 2 },
      { id: 'what-you-get', text: 'What you get', depth: 3 }
    ]"
    :active-key="activeHeading"
    :groups="[
      {
        label: 'Repository',
        links: [
          { label: 'View source', href: 'https://github.com/aziontech', icon: 'az az-github' }
        ]
      }
    ]"
    @select="(event, item) => scrollToHeading(item.id)"
  />
</template>
```

## When to use

- Beside the body of a long documentation page, as in-page navigation over its `h2`/`h3` outline.
- To carry a page's peer links (repository, community) under the outline, each as its own named group.

## When not to use

- Expecting it to track scroll. It is presentation only: `activeKey` is a prop, because the page owns the scroll container and therefore owns which heading is active.
- For navigation _between_ pages: that is `DocPreviousNext` at the foot, or the sidebar.
- For an outline deeper than a couple of levels; the indent is legible for two, not for five.

## Do

- Feed it depth 2 and 3 only (a deeper entry is drawn as 3); the rail indents each level by 8px and a third level reads as noise.
- Own the active heading in the page (a scroll-spy) and pass it down; do not expect the rail to guess.
- Keep the complementary groups to peers of the page, never sections of it: a reader must not read "Join us on Discord" as part of what they are reading.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `activeId` is now `activeKey`.

## Related

- `DocPageHeader`: the masthead above the body, whose `h1` is chrome, so the outline starts at `h2`.
- `DocPreviousNext`: navigation between documents, where this is navigation within one.
- `use-heading-navigation`: the composable a page uses to receive a rail activation and scroll its own container.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `DocTableOfContentsItem[]` | `[]` | The headings, in document order. |
| `activeKey` | `string` | `''` | The id of the heading currently in view. |
| `title` | `string` | `''` | The rail's own heading. Empty uses the locale catalog (`On this page`). |
| `groups` | `DocTableOfContentsGroup[]` | `[]` | Complementary groups rendered below the outline, in order. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent, item: DocTableOfContentsItem)` | Fired when a rail entry is activated; the page decides what scrolling means. Event first, per `event-payloads.md`. |

## States

- Visual states: `default`, `hover` (a morphing highlight follows the pointer), and the active entry
- The active entry carries `aria-current="location"`; the marker is a dash cut from the rail path, positioned by measured length rather than by an index
- The complementary groups are deliberately drawn as peers: no rail, no indent, no active marker
- An external group link (opening a new tab) ends with the `az-arrow-up-right` glyph (mirrored in right-to-left), hidden from assistive technology, next to its visually hidden new-tab text, like `DocCard` and `DocItem`.

## Accessibility

- Keyboard map: `Tab` moves through the entries and then through each group's links; `Enter` activates. The rail owns no arrow-key model: it is a list of links, not a widget.
- ARIA: the outline is a `nav` named by `title`, and **each complementary group is its own named `nav`**, so the three read as three landmarks rather than one long list. Entries are `li` children of a `ul` (the axe `list` rule requires that), and the active entry carries `aria-current="location"`. The rail path and the group glyphs are decorative (`aria-hidden`). Under `dir="rtl"` the rail svg is mirrored (`rtl:-scale-x-100`), so its depth bends step toward the inline end like the entries they follow.
- The marker is never the only signal: the active entry also changes ink and carries `aria-current`, so the state does not depend on seeing the dash.
- A link that opens a new tab (every external `href` in a link group) carries a visually hidden ` (opens in a new tab)` (`common.newTab`) inside its accessible name, the same words `DocMarkdown` adds to external prose links.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it beside an article as the On this page outline. Set `activeKey` to the section in view, and listen to `select` to scroll to the heading the reader picks. When `activeKey` changes the marker travels along the rail rather than jumps: it is a dash cut from the same path the rail draws.

File: `examples/doc-table-of-contents/default.vue`

### Nesting

Use it for an outline with sub-sections, and add `groups` for links that sit beside the outline. The rail bends between levels as the outline nests, and each level change is split into two half-curves meeting exactly on the boundary, which is what makes the marker measurable to the pixel. The complementary groups below are drawn as peers of the outline, not entries in it: no rail, no indent, no marker, and each its own named landmark, so a reader never reads "Discord" as a section of the page.

File: `examples/doc-table-of-contents/nesting.vue`
