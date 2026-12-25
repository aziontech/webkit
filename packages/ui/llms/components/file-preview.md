---
title: "File Preview"
description: "The preview of one stored file in a storage or object browser, or of a document in an AI conversation (a PDF the reader attaches or a model returns): a header with the file's glyph, name, type and size, a Download act…"
import: "@aziontech/ui/file-preview"
structure: monolithic
stability: ga
url: https://design.azion.run/components/file-preview
md_url: https://design.azion.run/components/file-preview.md
json_url: https://design.azion.run/components/file-preview.json
---

# File Preview

> The preview of one stored file in a storage or object browser, or of a document in an AI conversation (a PDF the reader attaches or a model returns): a header with the file's glyph, name, type and size, a Download action, and a body that shows the file the way it can be read. An image renders as the image, a PDF in the browser's own PDF viewer, text as wrapped monospace text, JSON pretty-printed, and any other type a no-preview state that points at Download.

- Import: `import FilePreview from '@aziontech/ui/file-preview'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [file-preview.json](file-preview.json)

Audio and video files are recognized (their glyph and type) and show the file card with Download; this component plays nothing. Long text is cut at `maxLength` characters with a note that says so. The file comes as a URL (`src`), as text (`content`) or as base64 bytes (`base64`, the shape a chat message carries); it renders what the app hands it and fetches nothing from the network (a `blob:` or `data:` PDF is read locally to check its type).

## Usage

```vue
<script setup>
  import FilePreview from '@aziontech/ui/file-preview'

  const onDownload = (event) => {}
</script>

<template>
  <FilePreview
    file-name="settings.json"
    mime-type="application/json"
    :bytes="182"
    content='{"name":"acme-store","cache":{"ttl":3600}}'
    @download="onDownload"
  />
</template>
```

## When to use

- The detail pane or drawer of a file browser when a row is opened (`view/view-file-browser`, an Object Storage bucket, a KV value).
- Showing an uploaded object before it is published or replaced.
- A document part or an attachment in an AI conversation: a PDF, a text file or an image, from a URL or from base64 bytes.
- Any screen that shows one file and needs a type-aware fallback for files it cannot draw.

## When not to use

- Editing a file: use `CodeEditor`.
- Highlighted source code with tabs and copy: use `CodeBlock`.
- A list of files with upload progress: use `FileTokenGroup` or `UploadProgress`.
- A log stream: use `LogViewer`.
- Playing audio or video: this component shows those files as a card with Download, not a player.

## Do

- Pass `mimeType` from the object's `Content-Type`; leave it empty and the file name's extension decides.
- Fetch only the first part of a large text file (a ranged request) and pass `bytes` with the full size, so the header shows the real size while the body shows the first part.
- Handle `download` with the app's own signed or authorized URL; the component never builds one.
- Pass an object URL (`URL.createObjectURL`) or a short-lived signed URL as `src`; revoke an object URL when the preview closes.
- `src` goes through `safeHref` (file schemes allowed): `javascript:`, `file:`, a protocol-relative `//host` URL and any other scheme draw nothing, as every other URL-taking component does. An image or PDF URL loads with no click, so an app that shows URLs a model or a tool returned should allow only its own origins before it passes them, or show a click-to-load placeholder. A `Content-Security-Policy` with `object-src 'none'` blocks the PDF viewer; allow `object-src 'self' blob:` where PDFs are previewed.
- When the app holds the bytes rather than a URL (a chat message part with base64 data), pass them as `base64` with `mimeType`; the component makes its own object URL for an image or PDF and revokes it when the source changes or the preview unmounts. Text and JSON are decoded into the body.
- A PDF is drawn by the browser's own viewer; where there is none (most phones, a viewer turned off), the body shows the no-preview state and Download stays.

## Related

- `CodeBlock`: syntax-highlighted code; heavier, for a code sample rather than a stored object.
- `EmptyState`: the no-preview and error states inside this component.
- `Skeleton`: the loading placeholder inside this component.
- `DataTable`: the file list a preview opens from.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `fileName` | `string` |  | **Required.** Name of the file, shown in the header and used as the image's alternative text. |
| `mimeType` | `string` | `''` | Media type of the file (`image/png`, `application/json`). Empty reads the type from the file extension. |
| `bytes` | `number` | `undefined` | Size of the whole file in bytes, shown beside the type. Unset hides the size. |
| `src` | `string` | `''` | URL of an image or PDF file to draw: https, http, blob, data or a relative path; any other scheme draws nothing. A blob or data PDF draws only when its bytes are typed application/pdf. Set, it wins over `base64`. |
| `base64` | `string` | `''` | Base64 bytes of the file, for an app that holds the file rather than a URL. Text and JSON are decoded into the body when `content` is empty; an image or PDF with no `src` is drawn from them. |
| `content` | `string` | `''` | Text of a text or JSON file. JSON that parses is pretty-printed; JSON that does not shows as text. Set, it wins over `base64`. |
| `maxLength` | `number` | `20000` | Characters of text shown before the rest is cut, with a note that says how much is shown. |
| `deferRemote` | `boolean` | `false` | Holds an http or https `src` from another origin behind a Load button, so the browser fetches nothing until the reader asks. Set it when the file comes from model or tool output, or any source the page does not control. |
| `loading` | `boolean` | `false` | Shows a placeholder in the body while the app fetches the file; the header stays. |
| `error` | `string` | `''` | Why the preview could not load. Set, the body shows the error state with this text. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `download` | `MouseEvent` | The Download button was pressed; the app starts the download. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `actions` | — | More actions in the header, before Download (copy link, delete); pass them `size="small"` so they match Download's height. |

## States

- `data-type`: `image` | `pdf` | `audio` | `video` | `text` | `json` | `unknown`, the kind of file the body draws (derived from `mimeType`, then the extension: `application/pdf` or `.pdf`, `audio/*` or an audio extension, `video/*` or a video extension).
- Header glyph per type: `image` `az az-image`, `pdf` `az az-file-pdf`, `audio` `az az-headphones`, `video` `az az-video`, `json` `az az-json`, `text` and `unknown` `az az-file`.
- A PDF with a source is an `object` (`type="application/pdf"`) in the browser's PDF viewer. An http(s) or relative source is drawn as given; a `blob:` or `data:` source is read and drawn only when its bytes are typed `application/pdf`, through the component's own PDF-typed copy (revoked like the base64 one), and base64 bytes always become a PDF-typed object URL, so an HTML or SVG file never runs as a document under a `.pdf` name or a PDF `mimeType` (no script runs with the page's origin, with or without a Content-Security-Policy). The `object` is `var(--container-lg)` tall, with the ring token on keyboard focus; its fallback content is the no-preview state. Where the browser reports no PDF viewer (`navigator.pdfViewerEnabled` is `false`), or the PDF has no source, `data-type` stays `pdf` (glyph and type in the header) and only the body shows the no-preview state.
- Server render: `navigator` and `URL.createObjectURL` exist only in the browser, so the server and the first client render show a PDF's body as the no-preview state, and an image or PDF given only as `base64` with no source yet. After mount the component makes the object URL from `base64` and swaps the PDF `object` in when a viewer exists and a source resolves.
- An audio or video file keeps its `data-type` and glyph and shows the no-preview body; no player.
- `base64` is plain base64 or a base64 data URL (`data:application/pdf;base64,…`, the prefix is dropped). Image bytes take their type from an `image/*` `mimeType`, else from the data URL's prefix, else `image/svg+xml` for a `.svg` name. Text is decoded as UTF-8. `base64` that does not decode draws nothing: an image falls back to the no-preview state, a PDF shows the no-preview body, text shows the empty-file line.
- Held remote file: with `deferRemote`, an `src` that is http or https on another origin than the page draws no image or PDF; the body is a small `EmptyState` (shield glyph) that names the host (`This file loads from media.example.org`) with a Load preview button, and the file loads only when it is pressed. A relative, `blob:` or `data:` source, a same-origin URL and `base64` never wait. The page origin is read after mount, so the server and the first client render hold any absolute http(s) URL. A new `src` waits again. This keeps model or tool output from making the browser call an outside address on render; a Content-Security-Policy is the second line: list the media hosts the page trusts in `img-src` and `object-src` (or `default-src`), and `'self'` plus `data:` and `blob:` for files the app holds.
- `data-loading` mirrors `loading`; the body is a `Skeleton` in a `role="status"` region and `aria-busy` is set.
- `error` set: the body is an `EmptyState` with the error text; Download stays available.
- An image that fails to load, or has no source, falls back to the no-preview state.
- Text over `maxLength` sets `data-truncated` and shows the truncation note.
- JSON that parses is only re-indented (2 spaces): its strings, numbers and duplicate keys show exactly as the file has them.
- A text or JSON file with no content shows the empty-file line.

## Accessibility

- The root is a `section` named by the file name (`aria-labelledby`).
- The image's `alt` is the file name.
- The PDF `object` is named `Preview of <file>` (`title` and `aria-label`), so a screen reader announces the embedded document; the browser's viewer owns the keyboard inside it.
- The text body is a focusable, scrollable region (`tabindex="0"`, `role="region"`, named `Contents of <file>`) so a keyboard user can scroll it.
- Loading is a `role="status"` region named `Loading preview`; the root has `aria-busy`.
- A held remote file's Load preview is a real `Button` with a visible label, and the host it names is plain text in the empty state. When the pressed button held focus, focus moves to the root (`tabindex="-1"`, named by the file) as the button leaves.
- Download is a real `Button` with a visible label; the glyph is decorative (`aria-hidden`).
- Keyboard: `Tab` reaches the `actions` slot, Download, the text body and the PDF viewer; arrow keys scroll the text body.

## Right-to-left

- Icons: none mirrored (file glyphs, download).
- The PDF viewer is the browser's; it follows the document's own direction.
- Keyboard: unchanged.
- User data: the file name is in `<bdi>`; the text body is `dir="auto"` so code keeps its order on a right-to-left page.

## Responsive

- Container queries: none; it fills its column or drawer.
- Narrow (≤ 640 px): the name truncates with an ellipsis, the meta line stays under it, the Download label stays. On the meta line the type truncates first and the size never does, so a phone reads `application/js… · 182 B`.
- Touch: the Download button and the `actions` slot keep the `Button` touch target.
- Reflow: no horizontal page scroll at 320 px; long text lines wrap, an image scales down to the body width, and the PDF viewer fills the body width at a fixed height.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `filePreview.download` | `Download` | — |
| `filePreview.loading` | `Loading preview` | — |
| `filePreview.contents` | `Contents of {name}` | — |
| `filePreview.noPreview` | `No preview for this file type` | — |
| `filePreview.noPreviewDetail` | `Download the file to open it.` | — |
| `filePreview.error` | `The preview could not load` | `error` |
| `filePreview.empty` | `This file is empty.` | — |
| `filePreview.document` | `Preview of {name}` | — |
| `filePreview.remote` | `This file loads from {host}` | — |
| `filePreview.remoteDetail` | `Loading it sends a request to that site.` | — |
| `filePreview.load` | `Load preview` | — |
| `filePreview.truncated` | `Showing the first {shown} characters. Download the file to see all of it.` | — |

- Formatting: `formatFileSize` (`Intl.NumberFormat` units, the byte step as `B`: `182 B`, then `kB`, `MB`) for `bytes`, `formatNumber` for the truncation count, both with the `ConfigProvider` locale.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to show a JSON file a chat or a tool returned. The object is pretty-printed, with its type, size and the Download action in the header.

File: `examples/file-preview/default.vue`

### Types

#### Image

Use for an image file the app has a URL for: it is drawn from `src`, and its name is the alternative text.

File: `examples/file-preview/image.vue`

#### Pdf

Use for a PDF, such as an invoice, handed over as base64 bytes, the shape a chat document part carries. It is drawn in the browser's own PDF viewer; where the browser has none, the no-preview state points at Download.

File: `examples/file-preview/pdf.vue`

#### Text

Use for a long text file such as a log. The text is cut at `max-length`, with a note that says how much is shown.

File: `examples/file-preview/text.vue`

#### Unknown

Use for a file the browser cannot draw, such as a binary archive. The no-preview state points at Download, and a copy-link action sits in the `actions` slot.

File: `examples/file-preview/unknown.vue`

### States

#### Loading

Use while the app fetches the file. A placeholder fills the body; the header and Download stay.

File: `examples/file-preview/loading.vue`

#### Empty

Use when a text file has no content. The body says the file is empty; the header and Download stay.

File: `examples/file-preview/empty.vue`

#### Error

Use when the preview could not load. The app's message fills the body, and Download is still available.

File: `examples/file-preview/error.vue`

### Behavior

#### Remote

Use for a file whose `src` is on another site, such as an image from a model or tool answer. With `defer-remote` it waits behind Load preview, so the browser calls that host only when the reader asks.

File: `examples/file-preview/remote.vue`
