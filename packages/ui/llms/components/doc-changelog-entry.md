---
title: "Doc Changelog Entry"
description: "One entry in a changelog: what shipped, when, and under which version."
import: "@aziontech/ui/doc-changelog-entry"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-changelog-entry
md_url: https://design.azion.run/components/doc-changelog-entry.md
json_url: https://design.azion.run/components/doc-changelog-entry.json
---

# Doc Changelog Entry

> One entry in a changelog: what shipped, when, and under which version. The release's identity sits in a left column (the date, the version under it, the tags under that) the notes sit on the right, and a rule runs between them for the length of the entry and bridges the block gap to the next one, so a set of entries reads as one continuous timeline rather than a stack of boxes. The label is an `h2` and a link to its own id, because every entry is a URL somebody sends: the id is the label slugified, unless an explicit `anchor` overrides it. Given a `title`, the entry becomes a release: the label turns into a plain date beside a node on the rule, and the title takes the `h2`, the anchor and the tags, sized above every heading the notes carry.

- Import: `import DocChangelogEntry from '@aziontech/ui/doc-changelog-entry'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX)
- API as JSON: [doc-changelog-entry.json](doc-changelog-entry.json)

## Usage

```vue
<script setup>
  import DocChangelogEntry from '@aziontech/ui/doc-changelog-entry'
</script>

<template>
  <DocChangelogEntry
    label="August 19, 2026"
    description="v2.4.0"
    :tags="['Console', 'Functions']"
  >
    <p>
      Rules Engine conditions now match on request headers, so a rule can branch on anything the
      client sends without a function in the path.
    </p>
  </DocChangelogEntry>
</template>
```

## When to use

- A changelog or release-notes page: one `DocChangelogEntry` per release, newest first, inside `DocProse`.
- Any dated series a reader scans by its left edge: announcements, incident retrospectives, versioned API changes.

## When not to use

- For a single dated aside inside a guide: that is a `DocCallout`, not a timeline entry.
- As a styled row inside another section. The label is an `h2`, so every entry claims a slot in the page outline; nesting one under a deeper heading breaks the outline.
- To generate a feed. Mintlify's `rss` prop is deliberately absent: this layer renders pages and generates nothing, so the prop would be inert.

## Do

- Put the date (or release name) in `label` and the version in `description`: the left edge is what a reader scans, so the label carries the identity.
- Give each release its own entry with a `title` when one date ships several things: one title per entry, the date repeated, rather than several product headings inside one entry.
- Keep headings inside an entry one level below the heading: the label (or the `title`, when set) is the entry's `h2`.
- Set `anchor` only when two entries share a label; otherwise let the id derive from the label so shared links match what readers see.

## Related

- `DocProse`: the contract around it: `data-doc-block` takes the block rung of the spacing ladder, and `data-doc-chrome` keeps prose rules off the label column.
- `Tag`: renders the entry's tags row (`severity="neutral"`): small in the label column, medium under a `title`.
- `use-heading-navigation`: the composable the label anchor calls. A page that owns its scroll container provides a scroller-aware handler with `provideHeadingNavigation`; rendered outside a provider, the injected default is a no-op (never a throw) and the browser's native hash navigation takes over.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | The entry's name — a date, a release name. Also its anchor. |
| `title` | `string` | `''` | The release's heading, shown above the notes. The label becomes the date beside it. |
| `description` | `string` | `''` | Secondary line under the label; usually the version. |
| `tags` | `string[]` | `[]` | Short labels categorising the entry: a product, an area, a kind of change. |
| `anchor` | `string` | `''` | Anchor override; wins over the slug derived from the label. Set it when two entries share a label. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The release notes: prose, lists, code, or any documentation component. |

## States

- Visual states: `default`, plus `hover` / `focus-visible` on the label anchor, the label underlines and the chain glyph fades in
- Anchor derivation: an explicit `anchor` prop wins; otherwise the id is the `label` slugified (inline markup stripped, Latin accents folded, letters of other scripts kept, lowercased, kebab-cased; a label with no letter or digit takes a generated id), or the `label` and `title` slugified together when a `title` is set, so entries sharing a date stay distinct. The `h2` takes the same id with a `-label` suffix, and the section's `aria-labelledby` points at it
- Heading navigation degrades gracefully: the anchor calls the handler a page provided via `provideHeadingNavigation`; outside a provider the injected default is a no-op: activation never throws, and native hash navigation handles the jump
- `data-doc-block` + `data-doc-changelog-entry` mark the entry for `DocProse` block rhythm and let an entry that follows another bridge the rule through the block gap; `data-doc-chrome` keeps prose rules off the label column
- Below `md` the columns stack and the rule drops; from `md` up the label column sticks (`md:sticky`) while the notes scroll past
- Titled (`title` set, `data-titled` on the root and notes column): the label renders as a date, not a heading, centred on the title's first line; a decorative node sits on the rule at the same line (`md` up), centred on the rule in both directions (`-translate-x-1/2`, `rtl:translate-x-1/2`); the title is the `h2` and self-link, the tags move under it, and consecutive titled entries are padded apart below the notes

## Accessibility

- The label is a real `h2` inside a `section` whose `aria-labelledby` points at it, so every entry is a named region and joins the page outline; inside `DocLayout` it registers itself (through `useHeadingOutline`) as a level 2 entry of the "On this page" rail, named by its title, or its label without one. With a `title`, the title is that `h2` and the date is plain text, so the region is named by what shipped.
- The titled node on the rule is decorative (`aria-hidden`).
- Keyboard map: `Tab` reaches the heading anchor (the label, or the title when set); `Enter` follows it: through the page's provided heading-navigation handler, or native hash navigation without one. Nothing else in the entry's chrome is interactive.
- The chain glyph is decorative (`aria-hidden`) and revealed on `focus-visible` as well as hover, so the self-link affordance is not pointer-only.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use one entry per change: label, version, tags, notes. Hovering the label reveals the chain glyph, which links to the entry's own id, slugified from the label.

File: `examples/doc-changelog-entry/default.vue`

### Content

#### Releases

Give each entry a title when it stands for a release. The date sits beside a node on the rule, centred on the first line of the title; the title carries the tags and is sized above every heading in the notes. Two entries that share a date still get distinct anchors, because a titled entry slugifies its label and title together.

File: `examples/doc-changelog-entry/releases.vue`

### Compositions

#### Changelog

Stack entries newest first to build a changelog page. The rule between the columns runs through the 24px block gap, so consecutive entries read as one continuous timeline; the first entry does not extend upward, which keeps the line from starting above the changelog. Below `md` the layout stacks and the rule drops, because a phone has no room for a second column.

File: `examples/doc-changelog-entry/changelog.vue`
