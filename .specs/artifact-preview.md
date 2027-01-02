---
name: artifact-preview
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 10
template: 2
created: 2026-11-11
last_updated: 2026-12-28
checksum: 938cedade67c3d2cf2907ce0c067c3a6f7147f316fae3018aa22a662997df897
---

# ArtifactPreview — Component Spec

## Purpose

A card for something the assistant generated: a file, a code snippet, a table, a configuration
(Cloudscape artifact previews, AI Elements Artifact). The header names it (title, description,
metadata such as size or format, a file-type icon) and carries its actions: Copy (when `copyValue` is
set), Download (when `downloadHref` is set) and Open (when `openable`, emitting `open` so the owner
shows the full artifact in a side panel: Cloudscape's canvas preview). The body holds a short inline
preview (Cloudscape's inline preview): the first lines of code, the first rows of a table.

## When to use

- The assistant produced an artifact the reader may copy, download or open: a rules file, a CSV export, a command, a generated function.

## When NOT to use

- Short code inside the prose of a response: fenced code in `StreamingResponse` (rendered as `CodeBlock`).
- A resource that already exists in the product: link to its page; this card is for generated content.
- Uploads the reader attached: `file-dropzone` items or chips in `PromptInput`'s attachments.

## Related

- `code-block`: the usual inline preview body.
- `drawer`: where an `open` artifact is shown in full.
- `chat-message`: artifacts stack under the response, not inside its bubble.

## Best practices

- Stack artifacts below the message text, one card each; do not nest them in the bubble.
- Keep artifact actions in the card and message actions in `ChatMessage.Actions`.
- Express sizes in KB, MB or GB in `meta`.
- Pick the `icon` for what the file is, never a generic one when a specific glyph exists: `az az-sql` for a SQL query (`az az-sql-database` only when it means the Azion SQL Database product), `az az-json` for JSON, `az az-table` for a CSV export or table data, `az az-markdown` for a Markdown document, `az az-file` for any other written document, `az az-code` for source code, `az az-terminal` for a shell command, `az az-image` for an image and `az az-file-pdf` for a PDF.
- Long or editable content opens (canvas); the inline body stays a preview.

## Usage

```vue
<script setup>
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import CodeBlock from '@aziontech/ui/code-block'

  import { ref } from 'vue'

  const rules = '{ "ttl": 3600 }'
  const drawerOpen = ref(false)

  function showInDrawer() {
    drawerOpen.value = true
  }
</script>

<template>
  <ArtifactPreview
    title="cache-rules.json"
    meta="1 KB, JSON"
    icon="az az-json"
    :copy-value="rules"
    openable
    @open="showInDrawer"
  >
    <CodeBlock
      :tabs="[{ label: 'JSON', value: 'json', code: rules, language: 'json' }]"
      :show-line-numbers="false"
      :bordered="false"
    />
  </ArtifactPreview>
</template>
```

## Sub-components

Exports: `"./artifact-preview"`. Composed DS components: `button` (Open), `copy-button`,
`icon-button` (Download).

Extension points: the root `article` carries `data-slot="artifact-preview"` and the `data-testid` fallback `artifact-preview` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`. The typed surface is the exported `ArtifactPreviewProps`.

## Props

| Prop           | Type      | Default        | Required | JSDoc                                                                                                           |
| -------------- | --------- | -------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `title`        | `string`  | —              | true     | File name or title of what was generated (`cache-rules.json`).                                                  |
| `description`  | `string`  | `''`           | false    | One line on what it is or does.                                                                                 |
| `meta`         | `string`  | `''`           | false    | Facts that help recognize it: size, rows, language (`2.4 KB, JSON`).                                            |
| `icon`         | `string`  | `'az az-file'` | false    | Icon class for the file type.                                                                                   |
| `copyValue`    | `string`  | `''`           | false    | Text the Copy control puts on the clipboard. Empty hides Copy.                                                  |
| `downloadHref` | `string`  | `''`           | false    | URL of the file for the Download control. Empty hides Download.                                                 |
| `openable`     | `boolean` | `false`        | false    | Shows Open, which emits `open` so the owner shows the full artifact in a side panel or page (a canvas preview). |

## Events

| Event  | Payload                              | When                    |
| ------ | ------------------------------------ | ----------------------- |
| `open` | `(event: MouseEvent)`                | Open pressed.           |
| `copy` | `(event: MouseEvent, value: string)` | The content was copied. |

## Slots

| Slot      | Scope | Notes                                                |
| --------- | ----- | ---------------------------------------------------- |
| `default` | —     | The inline preview; scrolls inside a 20 rem body.    |
| `actions` | —     | Extra icon actions, placed before Copy and Download. |

## States

- `data-openable`; body rendered only when the default slot is used.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly` and `invalid`. The card shows an artifact that already exists, so it holds no pending data, value or validation; a generation in progress is `ResponseLoading` (or `ArtifactCanvas` with `streaming`), and the controls' own `disabled` belongs to the controls. Nothing opens or closes in the card itself (`openable` asks the owner to), so it has no open or closed attribute.

## Motion & Animations

_No motion of its own._

## Tokens

| Region      | Token                                                                   |
| ----------- | ----------------------------------------------------------------------- |
| frame       | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-card)`       |
| icon tile   | `var(--bg-surface-raised)`, `var(--shape-control)`, `var(--text-muted)` |
| title       | `.text-label-md`, `var(--text-default)`                                 |
| description | `.text-body-xs`, `var(--text-muted)`                                    |
| padding     | `var(--spacing-sm)`, `var(--spacing-xs)`                                |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: controls carry their own rings; the scrollable body is focusable with an inset ring.
- Keyboard map: `Tab` through the header actions, then into the body.
- Contrast, documented pairs only (`rules/azion-ui-tokens.md` § Contrast): the title in `--text-default` and the description and meta in `--text-muted` on `--bg-surface`; the icon in `--text-muted` on `--bg-surface-raised` (the tile). The frame and the body divider are `--border-default`.
- ARIA: `<article aria-labelledby>` its `h3` title; Copy, Download and Open are named with the title (`Copy cache-rules.json`); the icon tile is `aria-hidden`; the visible `Open` text is contained in its accessible name.

## Internationalization

| Key                         | English source     | Override prop |
| --------------------------- | ------------------ | ------------- |
| `artifactPreview.open`      | `Open`             | —             |
| `artifactPreview.openLabel` | `Open {title}`     | —             |
| `artifactPreview.copy`      | `Copy {title}`     | —             |
| `artifactPreview.download`  | `Download {title}` | —             |

- Formatting: the owner formats `meta` (sizes with `Intl.NumberFormat`). The joiner between the description and the meta is the separator `Intl.ListFormat` (`type: 'unit'`, `style: 'short'`) puts between the items of a list in the active locale (`, ` in English, Portuguese and Spanish), not a hard-coded comma.

## Right-to-left

- Layout: logical utilities; actions at the inline end.
- Icons: maximize (Open, which opens the in-page canvas, not a new tab) and download are not mirrored.
- Keyboard: none.
- User data: the title text (a file name) is isolated in `bdi`; the heading follows the page direction, so it stays beside the icon in right-to-left.
- The description and meta line (`description, meta`) is one `bdi` (`dir="auto"`): a size reads `1 KB, JSON`, never `KB, JSON 1`, on a right-to-left page, and the description truncates at the end of its own text while the meta keeps its width.

## Responsive

- Container queries: none.
- Narrow: title and description truncate; actions stay.
- Touch: actions are `IconButton` / small `Button` (44 px on coarse pointers). They sit `--spacing-md` apart on a coarse pointer.
- Reflow: the body scrolls inside the card.

## Performance

- Bundle budget: the `artifact-preview` entry in `.size-limit.json` (`entryOnly`); the lazy `CopyButton` and `Button` chunks are not counted.
- Runtime budget: static.
- Heavy parts: none (preview content is the owner's).

## Examples

Examples in `packages/ui/examples/artifact-preview/`:

- Default (`default.vue`): a generated JSON configuration with the JSON icon, a code preview, Copy and Open.
- Table (`table.vue`): a generated CSV export with the table icon, its first rows as the preview and Download. Justified: `downloadHref` (the Download control) and a `Table` as the preview body appear in no other example.
- File formats (`file-formats.vue`): header-only cards for a SQL query, a JSON file, a CSV table, a Markdown document, TypeScript code, a PNG image and a PDF, each with the icon of its format. Justified: `icon` is free text, so the example is the reference for which glyph names which file, and it shows the card with no preview body.
- With actions (`with-actions.vue`): a SQL query with a Run action in the `actions` slot before Copy, and a status line for the `copy` event and the action. Justified: the `actions` slot and the `copy` event are not shown elsewhere.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
