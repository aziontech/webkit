---
title: Embed
description: "A responsive `iframe` for third-party content (a demo, a player, a status page, a form) that keeps its aspect ratio at every width and always carries the accessible name an `iframe` needs."
import: "@aziontech/ui/embed"
structure: monolithic
stability: ga
url: https://design.azion.run/components/embed
md_url: https://design.azion.run/components/embed.md
json_url: https://design.azion.run/components/embed.json
---

# Embed

> A responsive `iframe` for third-party content (a demo, a player, a status page, a form) that keeps its aspect ratio at every width and always carries the accessible name an `iframe` needs. It is the one place external content enters a page, so the attributes that are easy to forget are not optional, the full-screen permission a player needs among them.

- Import: `import Embed from '@aziontech/ui/embed'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX), site pages (page JSON)
- API as JSON: [embed.json](embed.json)

## Usage

```vue
<script setup>
  import Embed from '@aziontech/ui/embed'
</script>

<template>
  <Embed
    src="https://demo.azion.com/functions"
    title="An interactive demo of a function responding to a request"
    ratio="video"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). From a docs page it is the `<Embed src="…" title="…" />` tag `DocMarkdown` mounts. From the site's page JSON it is the `Embed` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so no texture sits behind it).

## When to use

- Use Embed for third-party iframe content; for a screenshot in documentation use DocFrame, to run live components use BrowserFrame.
- To embed a video player, live demo, status page or third-party form in a marketing page.
- Whenever content comes from another origin and must sit inside the page's own frame.
- When the embedded thing has a natural aspect ratio the page should preserve while it scales.

## When not to use

- For a screenshot or a clip hosted by us inside documentation: use `doc-frame`, which frames stills and clips and opens them full screen.
- For an image: use a plain `img` inside `registration-frame`; an `iframe` for a picture costs a document load.
- For content we own and could render directly: an embed is a last resort, not a layout tool.

## Do

- The band draws no frame of its own: the rule and the corner marks belong to the `module` or `registration-frame` that the page assembles it into, so a band placed in a framed column never lands a second hairline on the column's own.
- Always write a `title` that says what the embedded thing is. It is the frame's accessible name, and a screen-reader user meets it before the content.
- Pick the `ratio` that matches the source. A `video` ratio around a square form leaves bands of empty frame.
- The frame always loads lazily (`loading="lazy"` is built in, not a prop), because an embed is usually the heaviest thing on a marketing page. Place it below the fold so it costs nothing until the reader reaches it.
- Do not embed something essential. A blocked or failed third-party frame leaves a hole the page cannot fill.

## Related

- [doc-frame](doc-frame.md): the documentation frame for stills and clips, not third-party documents.
- [registration-frame](registration-frame.md): the frame drawn around the embedded document by whatever assembles the page; the embed draws none of its own.
- [media-split](media-split.md): when the embed is one half of a copy-and-media band.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` |  | **Required.** URL of the document to embed. Only an absolute `https` URL is framed; anything else renders the title as text. |
| `title` | `string` |  | **Required.** Accessible name for the embedded document, announced before its content. |
| `ratio` | `'video' \| 'square' \| 'wide'` | `'video'` | Aspect ratio the frame holds while it scales. |

## States

- Visual states: `default`, `unavailable` (the `src` is not an absolute `https` URL: no `iframe`, the `title` shows as muted text in the reserved box)
- `data-ratio` mirrors the `ratio` prop and drives the frame's aspect ratio
- The frame reserves its aspect ratio before the document loads, so the page does not shift when it arrives

## Accessibility

- Keyboard map: `Tab` moves into the embedded document, which owns its own keyboard model. The frame intercepts nothing.
- ARIA: `title` is required and renders as the `iframe`'s `title` attribute, an `iframe` without one is announced as an unnamed frame, which is why the prop is not optional here.
- The frame grants `allow="fullscreen; picture-in-picture; encrypted-media"`, so an embedded player can go full screen (which low-vision readers rely on), float in picture-in-picture and play protected video; the permissions widen no `sandbox` flag.
- Only an absolute `https` `src` is framed, always with a fixed `sandbox` (no top-level navigation); any other `src`, `http:` included, shows the `title` as text.
- The frame is rendered once the component is mounted in the browser, where the page origin is known: a `src` of another origin gets `allow-same-origin` so the embedded page keeps its own storage, while a `src` of the embedding page's own origin is framed without it, because `allow-scripts` with `allow-same-origin` would let a same-origin page remove its own sandbox. A new `src` gets a new frame, so a page never loads under the previous page's sandbox. On the server the reserved box renders empty.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to frame a video or an interactive demo from another site: one frame at the default `video` ratio, around the reserved `example.com` page standing in for a real demo. The frame is always sandboxed (scripts, forms, popups and presentation, no top-level navigation); a page of another origin also keeps its own storage, a page of the app's own origin does not. Change `ratio` and the frame changes shape without the page shifting, because the ratio is reserved before the document loads. `title` has no default on purpose: an `iframe` without one is announced as an unnamed frame, and a screen-reader user meets that name before any content.

File: `examples/embed/default.vue`

### States

#### Unavailable

Shown when the source cannot be framed: only an absolute `https` URL is framed, so an `http:`, `javascript:`, `data:` or relative `src` renders the title as muted text in the reserved box instead.

File: `examples/embed/unavailable.vue`

### Layout

#### Square

Use `ratio="square"` for a source that is square, such as a form or a social post. Pick the ratio the source already has: a `video` frame around a square form leaves bands of empty surface above and below it. The frame keeps its shape at any width; only the height follows.

File: `examples/embed/square.vue`

#### Wide

Use `ratio="wide"` (21:9) for a cinematic video or a wide dashboard. No ratio crops a document that disagrees with it: the document just scrolls inside the frame. Each frame states its own `title`, because every embedded document needs its own name.

File: `examples/embed/wide.vue`

### Compositions

#### Markdown

Use to put an embed in a docs page: `DocMarkdown` turns a `<Embed>` tag into a real `Embed`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/embed/markdown.vue`

#### Page JSON

Use to put an embed on a marketing page with no code: `Embed` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so nothing is painted behind it) and `SitePage` renders the entry.

File: `examples/embed/page-entry.vue`
