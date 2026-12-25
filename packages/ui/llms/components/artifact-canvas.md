---
title: "Artifact Canvas"
description: "The side panel that shows one generated artifact in full next to the conversation: a SQL file, a configuration, a table of results, a document."
import: "@aziontech/ui/artifact-canvas"
structure: monolithic
stability: preview
url: https://design.azion.run/components/artifact-canvas
md_url: https://design.azion.run/components/artifact-canvas.md
json_url: https://design.azion.run/components/artifact-canvas.json
---

# Artifact Canvas

> The side panel that shows one generated artifact in full next to the conversation: a SQL file, a configuration, a table of results, a document. A header names it (title, meta, Close), a toolbar pages through its versions with `ResponseBranches` and offers Copy and Download (with one version they sit in the header beside Close and no toolbar row is drawn), and the body scrolls on its own. It is the full view behind `ArtifactPreview`'s Open: the preview sits in the message, the canvas beside the thread. The owner places it in a `Resizable` pane, so the reader can widen it, narrow it or collapse it from the keyboard; the canvas fills whatever the pane gives it. Benchmarks: the artifact or canvas panel of chat assistants (a document beside the thread with versions), Cloudscape's split panel (a resizable side region with its own header and close).

- Import: `import ArtifactCanvas from '@aziontech/ui/artifact-canvas'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [artifact-canvas.json](artifact-canvas.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [Sub-components](#sub-components) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import ArtifactCanvas from '@aziontech/ui/artifact-canvas'
  import CodeBlock from '@aziontech/ui/code-block'
  import Resizable from '@aziontech/ui/resizable'
  import { ref } from 'vue'

  const versions = ['SELECT * FROM orders;', 'SELECT id, total FROM orders;']
  const version = ref(1)
  const open = ref(true)
  const width = ref(480)
</script>

<template>
  <Resizable class="h-dvh">
    <Resizable.Pane>
      <p>The conversation.</p>
    </Resizable.Pane>
    <Resizable.Handle
      v-if="open"
      aria-label="Resize the artifact"
    />
    <Resizable.Pane
      v-if="open"
      v-model:basis="width"
      :min="320"
      :max="960"
    >
      <ArtifactCanvas
        v-model:version="version"
        title="top-orders.sql"
        meta="SQL"
        type="code"
        :versions="versions.length"
        :copy-value="versions[version]"
        @close="open = false"
      >
        <CodeBlock
          :code="versions[version]"
          language="sql"
        />
      </ArtifactCanvas>
    </Resizable.Pane>
  </Resizable>
</template>
```

## When to use

- An assistant answer produced something longer than a message can show: a file, a long query, a table, a document the reader will copy or keep.
- The reader asks for changes to that thing and each answer makes a new version to compare with the earlier ones.
- The reader reads the artifact and keeps chatting at the same time.

## When not to use

- A short snippet that fits the message: `CodeBlock` or `ArtifactPreview` inside `ChatMessage`.
- A setting or a form the reader must fill: `Drawer` with the form.
- Help text about the page: `HelpPanel`.
- A narrow screen: show the same canvas in a full-height `Drawer` instead of a side pane (see Responsive).

## Do

- Open the canvas from `ArtifactPreview`'s Open, then call `focus()` so the reader lands on its title; on Close return focus to the Open that opened it.
- Put it in a `Resizable.Pane` with a `min` that keeps the toolbar on one row (about 320 px) and a handle named after the canvas (`Resize the artifact`). The handle is the seam between the thread and the canvas, so the canvas draws no edge rule of its own and never doubles the handle's line.
- Show the newest version when a new one finishes (set `v-model:version` to the last index); while it is generated set `streaming`, which locks the pager and marks the body busy.
- Keep Copy and Download about the version shown; `copyValue` and `downloadHref` change with `version`.
- One canvas at a time. Opening another artifact replaces the content and keeps the pane width.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `type`.

## Related

- [artifact-preview](artifact-preview.md): the card in the message; its Open opens this canvas.
- [response-branches](response-branches.md): the version pager the toolbar reuses.
- [resizable](resizable.md): the split the owner puts the canvas in (pane, handle, collapse).
- [chat-message](chat-message.md), `conversation`: the thread beside the canvas.
- [copy-button](copy-button.md): the Copy control.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** File name or title of the artifact (`top-orders.sql`); names the panel. |
| `meta` | `string` | `''` | Facts that help recognize it, after the title: language, size, rows (`SQL, 12 lines`). |
| `type` | `'code' \| 'table' \| 'document'` | `'document'` | What the artifact is; sets `data-type` and the fallback icon, which a known file extension in `title` overrides. The body is always the owner's slot. |
| `versions` | `number` | `1` | How many versions exist. With more than one, the toolbar shows the `ResponseBranches` pager. |
| `copyValue` | `string` | `''` | Text the Copy control puts on the clipboard, of the version shown. Empty hides Copy. |
| `downloadHref` | `string` | `''` | URL of the version shown, for Download (`download` takes the title). Empty hides Download. |
| `streaming` | `boolean` | `false` | A new version is being generated: the pager locks, the body is `aria-busy` and a polite status says so. |

Two-way values (`v-model:version`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `close` | `(event: MouseEvent \| KeyboardEvent)` |  |
| `copy` | `(event: MouseEvent, value: string)` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | { version: number } | The artifact of the version shown: a `CodeBlock`, a `TableRoot`, prose. Scrolls inside. |
| `actions` | — | Extra icon actions before Copy and Download (Insert into editor, Run), in the toolbar or, with one version, the header. |

## Sub-components

_none_: monolithic. The split and the handle are `Resizable`'s; the pager is `ResponseBranches`. Exposes `focus()`, which moves focus to the panel title (`tabindex="-1"`) for the owner to call after opening.

Extension points: the root `section` carries `data-slot="artifact-canvas"` and the `data-testid` fallback `artifact-canvas` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`. The typed surface is the exported `ArtifactCanvasProps` and `ArtifactCanvasType`. The Copy / Download group is a private part and is not exported.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:version` | `number` | `0` | `update:version` | Zero-based index of the version shown, clamped by `ResponseBranches`. |

## States

- `data-type` on the root (`code`, `table`, `document`); `data-streaming` while a version is generated.
- Icon: `type` gives the icon of its kind (`code` → `az az-code`, `table` → `az az-table`, `document` → `az az-file`), and a known file extension at the end of `title` names the format more precisely, so the icon matches what the artifact is: `.sql` → `az az-sql`, `.json` → `az az-json`, `.md`, `.mdx` and `.markdown` → `az az-markdown`, `.html` and `.htm` → `az az-html`, `.sh` → `az az-terminal`, `.csv` and `.tsv` → `az az-table`, `.xlsx` → `az az-file-excel`, `.pdf` → `az az-file-pdf`, `.doc` and `.docx` → `az az-file-word`, and `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg` → `az az-image`. The map lives in the component's `lib/`; a title with no known extension keeps the icon of its `type`.
- One version: no pager and no toolbar row; Copy, Download and the `actions` slot sit in the header before Close.
- `streaming`: the pager is disabled, the body has `aria-busy="true"`, the type icon pulses (`data-streaming`, `animate-status-pulse`) so sighted users see the version is on its way, and the status reads `Generating a new version`.
- No `copyValue` / `downloadHref`: that control is not drawn.
- Not applicable: `empty`, `error`, `disabled`, `readonly` and `invalid`. The canvas is filled by the owner's slot and holds no value, data or validation; `streaming` is its loading state, and a failed generation is the owner's to show in the slot or beside the canvas. Nothing in it opens or closes (the owner's pane or `Drawer` does), so it has no open or closed attribute.

## Accessibility

- The root is a `section` named by its title (`aria-labelledby`), so it is a region landmark (`top-orders.sql`). The title is an `h2` with `tabindex="-1"`, the target of `focus()`.
- Close is an `IconButton` named `Close <title>`; Copy `Copy <title>`; Download `Download <title>`. The pager is `ResponseBranches` (`Artifact versions`, `Previous version`, `Next version`, a polite `2 of 3`).
- The body is a focusable scroll region named `<title> content`, so keyboard readers can scroll a long artifact; it is `aria-busy` while streaming.
- Keyboard: `Tab` order is the header actions and Close, then the toolbar, then the body; `Escape` anywhere inside closes the panel unless an inner control already handled it (`defaultPrevented`), a tooltip, hover card or suggestion list is open (that `Escape` closes it, the next one the panel) or text is being composed. Resizing is `Resizable.Handle`'s (arrow keys, Home, End).
- The streaming status is announced once when generation starts, through the page's one polite live region (`useAnnouncer`).
- Focus: the title, the body region and every control draw the theme focus ring (`focus-ring`, `focus-ring-inset` on the scroll region).

## Right-to-left

- Icons: the pager chevrons mirror through `ResponseBranches`; the other icons are not directional.
- Keyboard: none beyond the inner controls.
- User data: code bodies keep their own direction (`CodeBlock` is LTR); the title text is isolated in `bdi`; the heading itself follows the page direction.

## Responsive

- Container queries: none; the canvas fills its pane (`h-full w-full`), and the toolbar wraps.
- Narrow: under the `md` breakpoint the owner shows the canvas in a full-height `Drawer` instead of a pane; the component is the same.
- Touch: icon controls are `IconButton` small, drawn 28 px; on a coarse pointer its invisible touch-target span makes the hit area 44 × 44 px. The `Close`, `Copy` and `Download` controls and the pager inherit it. The header actions sit `--spacing-md` apart on a coarse pointer.
- Reflow: no horizontal page scroll at 320 px; wide content scrolls inside the body.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `artifactCanvas.close` | `Close {title}` | — |
| `artifactCanvas.copy` | `Copy {title}` | — |
| `artifactCanvas.download` | `Download {title}` | — |
| `artifactCanvas.versions` | `Artifact versions` | — |
| `artifactCanvas.content` | `{title} content` | — |
| `artifactCanvas.streaming` | `Generating a new version` | — |

- The title and the meta are the owner's text; the title sits in page direction and its text is wrapped in `bdi`, so it stays beside the icon in right-to-left while a left-to-right file name keeps its own order.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to show a generated file in full beside the conversation. A generated SQL query with three versions in a resizable side pane next to the conversation, both marked with the SQL icon: the pager switches versions, Copy copies the version shown, Close hides the pane and Open in the message brings it back with focus on its title.

File: `examples/artifact-canvas/default.vue`

### Types

#### Table

Use `type="table"` for generated data the reader may download. A generated CSV table with one version, so Download sits in the header; Regenerate marks the canvas as streaming, which pulses the type icon and marks the body busy until the new version arrives.

File: `examples/artifact-canvas/table.vue`

#### Document

Use `type="document"` for a generated report read as prose. A generated Markdown report with two versions: the Markdown icon, Copy and Download of the version shown, an Edit action in the actions slot, and a status line for the copy event and the action.

File: `examples/artifact-canvas/document.vue`
