---
title: "Artifact Preview"
description: "A card for something the assistant generated: a file, a code snippet, a table, a configuration (Cloudscape artifact previews, AI Elements Artifact)."
import: "@aziontech/ui/artifact-preview"
structure: monolithic
stability: preview
url: https://design.azion.run/components/artifact-preview
md_url: https://design.azion.run/components/artifact-preview.md
json_url: https://design.azion.run/components/artifact-preview.json
---

# Artifact Preview

> A card for something the assistant generated: a file, a code snippet, a table, a configuration (Cloudscape artifact previews, AI Elements Artifact). The header names it (title, description, metadata such as size or format, a file-type icon) and carries its actions: Copy (when `copyValue` is set), Download (when `downloadHref` is set) and Open (when `openable`, emitting `open` so the owner shows the full artifact in a side panel: Cloudscape's canvas preview). The body holds a short inline preview (Cloudscape's inline preview): the first lines of code, the first rows of a table.

- Import: `import ArtifactPreview from '@aziontech/ui/artifact-preview'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [artifact-preview.json](artifact-preview.json)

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

## When to use

- The assistant produced an artifact the reader may copy, download or open: a rules file, a CSV export, a command, a generated function.

## When not to use

- Short code inside the prose of a response: fenced code in `StreamingResponse` (rendered as `CodeBlock`).
- A resource that already exists in the product: link to its page; this card is for generated content.
- Uploads the reader attached: `file-dropzone` items or chips in `PromptInput`'s attachments.

## Do

- Stack artifacts below the message text, one card each; do not nest them in the bubble.
- Keep artifact actions in the card and message actions in `ChatMessage.Actions`.
- Express sizes in KB, MB or GB in `meta`.
- Pick the `icon` for what the file is, never a generic one when a specific glyph exists: `az az-sql` for a SQL query (`az az-sql-database` only when it means the Azion SQL Database product), `az az-json` for JSON, `az az-table` for a CSV export or table data, `az az-markdown` for a Markdown document, `az az-file` for any other written document, `az az-code` for source code, `az az-terminal` for a shell command, `az az-image` for an image and `az az-file-pdf` for a PDF.
- Long or editable content opens (canvas); the inline body stays a preview.

## Related

- [code-block](code-block.md): the usual inline preview body.
- [drawer](drawer.md): where an `open` artifact is shown in full.
- [chat-message](chat-message.md): artifacts stack under the response, not inside its bubble.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** File name or title of what was generated (`cache-rules.json`). |
| `description` | `string` | `''` | One line on what it is or does. |
| `meta` | `string` | `''` | Facts that help recognize it: size, rows, language (`2.4 KB, JSON`). |
| `icon` | `string` | `'az az-file'` | Icon class for the file type. |
| `copyValue` | `string` | `''` | Text the Copy control puts on the clipboard. Empty hides Copy. |
| `downloadHref` | `string` | `''` | URL of the file for the Download control. Empty hides Download. |
| `openable` | `boolean` | `false` | Shows Open, which emits `open` so the owner shows the full artifact in a side panel or page (a canvas preview). |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `open` | `(event: MouseEvent)` |  |
| `copy` | `(event: MouseEvent, value: string)` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The inline preview; scrolls inside a 20 rem body. |
| `actions` | — | Extra icon actions, placed before Copy and Download. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## Sub-components

_None. Exports: `"./artifact-preview"`. Composed DS components: `button` (Open), `copy-button`, `icon-button` (Download)._

Extension points: the root `article` carries `data-slot="artifact-preview"` and the `data-testid` fallback `artifact-preview` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`. The typed surface is the exported `ArtifactPreviewProps`.

## States

- `data-openable`; body rendered only when the default slot is used.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly` and `invalid`. The card shows an artifact that already exists, so it holds no pending data, value or validation; a generation in progress is `ResponseLoading` (or `ArtifactCanvas` with `streaming`), and the controls' own `disabled` belongs to the controls. Nothing opens or closes in the card itself (`openable` asks the owner to), so it has no open or closed attribute.

## Accessibility

- Keyboard map: `Tab` through the header actions, then into the body.
- ARIA: `<article aria-labelledby>` its `h3` title; Copy, Download and Open are named with the title (`Copy cache-rules.json`); the icon tile is `aria-hidden`; the visible `Open` text is contained in its accessible name.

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

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `artifactPreview.open` | `Open` | — |
| `artifactPreview.openLabel` | `Open {title}` | — |
| `artifactPreview.copy` | `Copy {title}` | — |
| `artifactPreview.download` | `Download {title}` | — |

- Formatting: the owner formats `meta` (sizes with `Intl.NumberFormat`). The joiner between the description and the meta is the separator `Intl.ListFormat` (`type: 'unit'`, `style: 'short'`) puts between the items of a list in the active locale (`, ` in English, Portuguese and Spanish), not a hard-coded comma.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it in a message to show a generated file the reader can copy or open in full. A generated configuration file: the JSON icon, name, description, size and format, a short code preview, Copy and Open; Open is where the owner shows the full file in a side panel.

File: `examples/artifact-preview/default.vue`

### Types

#### Table

Use it for a generated export the reader downloads. A generated CSV export with the table icon, its first rows as an inline table preview and a Download control.

File: `examples/artifact-preview/table.vue`

### Icons

#### File formats

Use `icon` to name a generated file's format at a glance. Header-only previews of seven generated files, each with the icon that matches its format: SQL, JSON, CSV table, Markdown document, TypeScript code, PNG image and PDF, and a Download control.

File: `examples/artifact-preview/file-formats.vue`

### Content

#### With actions

Use the `actions` slot for what the app can do with the file. A generated SQL query with a Run action before Copy; a status line shows the copy event and the action.

File: `examples/artifact-preview/with-actions.vue`
