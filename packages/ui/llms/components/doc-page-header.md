# Doc Page Header

> The masthead of a documentation page: where the reader is (the breadcrumb), what the page is (the title), what they can do with it (a Copy Page control that hands the page to an AI tool — or, through the `actions` slot, the consumer's own menu; the trail is likewise slottable, for an application whose crumbs route rather than navigate), the deck that says what they will have by the end, and when the content last changed. It closes on a rule spanning the column, which is what gives every `h2` below it something to be subordinate to.

- Import: `import DocPageHeader from '@aziontech/ui/doc-page-header'`
- Category: docs · Surface: docs · Structure: monolithic
- API as JSON: [doc-page-header.json](doc-page-header.json)

## When to use

- Use DocPageHeader only on documentation pages; console pages use PageHeader.
- At the top of any documentation or changelog page, above `DocProse`.

## Do

- Give every `metaActions` entry a `tip`: two or three words name a control, and only a sentence says what it does.
- Give an entry an `href` when it has a destination, so it is a real link — then prevent the default in `action-click` if the app routes in-page.
- Let `lastUpdated` come from the page's own frontmatter. It is the author's claim that the content changed, not the file's mtime.
- Put the current page last in `breadcrumbs`; it is marked `active` for you.
- Use `title` and `details` for a page ABOUT something (a tool, a product): its mark and maker are a title, and its facts belong between the deck and the meta line.
- Fill the `description` slot only when the deck needs markup: a command the reader copies (`npx @aziontech/ui add <id>`) sits in `code`, a reference is a link. A plain sentence stays the `description` prop.

## Don’t

- For an application screen's title — that is `PageHeader`, which carries console actions rather than a Copy Page control.
- For a section heading inside a page — the content's own `h2` does that, and the masthead's `h1` is chrome.
- The documentation home → use `DocHero` (display title, `Get started` and `CopyPromptButton`), then `DocAgentCard`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocProse` — the body below it. The masthead's `h1` is chrome, so authored content starts at `h2`.
- `DocTableOfContents` — the rail beside the body, which lists those `h2`s.
- `Button` / `Tooltip` / `Separator` — the meta line's entries: a quiet `text` button (an anchor when the entry has an `href`), the sentence its label has no room for, and the rule between two of them.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `''` | false | The page title. |
| `description` | `string` | `''` | false | The deck under the title; plain-text fallback for the description slot. |
| `breadcrumbs` | `BreadcrumbItemData[]` | `[]` | false | Ancestor trail, current page last. |
| `lastUpdated` | `string` | `''` | false | When the page's content last changed. ISO date, or a ready-made string. |
| `metaActions` | `DocPageHeaderAction[]` | `[]` | false | The controls on the meta line, in reading order. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `action-click` | `(event: MouseEvent, item: DocPageHeaderAction)` | Fired when a meta-line control is activated; `item` is the entry that was picked. Event first, per `event-payloads.md`. A link's default navigation is the consumer's to keep or to prevent. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `breadcrumbs` | — | The trail; replaces the built-in `Breadcrumb` fed by the `breadcrumbs` prop. |
| `title` | — | The page's name; replaces the built-in `h1`, for a title that is more than a string. |
| `description` | — | Rich deck content (a link, an inline command in `code`); the `description` prop is its plain-text fallback. |
| `actions` | — | A control on the title's line. Empty by default; the meta line carries the page's actions. |
| `details` | — | Rows between the deck and the meta line — a page's own facts, tags or references. |

## States

- Visual states: `default`. The masthead holds no interactive state of its own; each meta-line entry owns its own hover, focus and tooltip.
- Each region renders only when it has content: no breadcrumb, deck, or meta line appears empty. An unfilled slot with a `v-if`-ed fallback renders no element, so a masthead with no trail pays no gap for the region; an empty `metaActions` with no date renders no meta line at all.
- `data-undated` on the meta line when there is no date: the line then starts with a `text` button, whose label sits one spacing step inside its own box, so the row is pulled left by exactly that padding to keep the ink on the column.
- The rules between entries render from `md` up only. Below that the line wraps per entry, and a rule at the end of a wrapped line has nothing after it.
- Below `sm` a passed `actions` control leaves the title's line and stacks under it at its natural width; from `sm` up the two share one row.
- Below `md` the last-updated line takes its own row and the meta actions wrap under it, each row pulled `-ms-(--spacing-xs)` so every action's glyph starts on the date's edge. A meta action with `target="_blank"` ends with the `az-arrow-up-right` glyph (hidden from assistive technology; the new-tab text is in its accessible name).

## Accessibility

- Visible focus: inherited from `Breadcrumb`, `Button` and `Tooltip`; the masthead adds no focusable element of its own.
- Keyboard map: `Tab` reaches the breadcrumb links and then each meta-line entry in reading order; a `tip` opens on focus, not on hover alone, so a definition is never pointer-only. The separators are `aria-hidden` — three announced separators on the way to three controls is noise.
- ARIA: the root is a `header`. The title is the page's single `h1`, so authored content must start at `h2`. The "last updated" glyph is decorative (`aria-hidden`) because the words "Last updated" sit beside it, and an ISO date is wrapped in `<time datetime>` after the words "Last updated" so the machine-readable value survives formatting; a ready-made string ("Updated this morning") renders alone, with neither the prefix nor a `time` element.
- The ISO date is parsed and rendered in **UTC** on purpose: read as local time, a bare `2026-06-30` becomes the 29th for every reader west of Greenwich.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: each meta-line entry is a standard `small` button (28px) with its own hover surface; nothing else is interactive.
- An action with `target: '_blank'` gets an `aria-label` of its label plus ` (opens in a new tab)` (`common.newTab`), so it announces that it opens a new tab.

## Examples

### Default

```vue
<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
</script>

<template>
  <DocPageHeader
    title="Deploy an application"
    description="Go from a template to a live application in a few clicks."
    :breadcrumbs="[{ label: 'Docs', href: '/docs' }, { label: 'Deploy an application' }]"
    last-updated="2026-06-30"
    :meta-actions="[
      {
        value: 'copy',
        label: 'Copy as Markdown',
        icon: 'az az-copy',
        tip: 'Copy this page as Markdown, ready to paste into an assistant.'
      },
      {
        value: 'markdown',
        label: 'View as Markdown',
        icon: 'az az-eye',
        tip: 'Open this page as plain Markdown in a new tab.'
      },
      {
        value: 'agent-setup',
        label: 'Agent setup',
        icon: 'az az-microchip-ai',
        href: '/docs/agent-setup',
        tip: 'Set up your coding agent to build on Azion.'
      }
    ]"
  />
</template>
```

### Actions

```vue
<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'

  const onActionClick = (event, action) => action
</script>

<template>
  <DocPageHeader
    title="Deploy an application"
    description="Three entries, three shapes: a button that acts on the page, an in-app link, and a link that leaves the documentation."
    last-updated="2026-06-30"
    :meta-actions="[
      {
        value: 'copy',
        label: 'Copy as Markdown',
        icon: 'az az-copy',
        tip: 'Copy this page as Markdown, ready to paste into an assistant.'
      },
      {
        value: 'agent-setup',
        label: 'Agent setup',
        icon: 'az az-microchip-ai',
        href: '/docs/agent-setup',
        tip: 'Set up your coding agent to build on Azion.'
      },
      {
        value: 'source',
        label: 'Edit this page',
        icon: 'az az-pencil',
        href: 'https://github.com/aziontech/docs',
        target: '_blank',
        tip: 'Open this page in the repository and propose a change.'
      }
    ]"
    @action-click="onActionClick"
  />
</template>
```

### Regions

```vue
<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-2xl)">
    <DocPageHeader
      title="No breadcrumb"
      description="The trail is optional; the masthead closes up rather than leaving a gap."
      last-updated="2026-06-30"
    />
    <DocPageHeader
      title="No deck"
      :breadcrumbs="[{ label: 'Docs', href: '/docs' }, { label: 'No deck' }]"
      last-updated="Updated this morning"
    />
    <DocPageHeader
      title="No date"
      description="Without a date the belt starts the line, and the line is pulled left by one step so the first label lands on the column the title and deck start on."
      :meta-actions="[
        {
          value: 'copy',
          label: 'Copy as Markdown',
          icon: 'az az-copy',
          tip: 'Copy this page as Markdown, ready to paste into an assistant.'
        },
        {
          value: 'markdown',
          label: 'View as Markdown',
          icon: 'az az-eye',
          tip: 'Open this page as plain Markdown in a new tab.'
        }
      ]"
    />
    <DocPageHeader
      title="Nothing to do with it"
      description="No date and no entries: the meta line renders no element at all."
    />
  </div>
</template>
```
