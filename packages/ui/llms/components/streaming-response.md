---
title: "Streaming Response"
description: "Renders a model's Markdown as it streams in (AI Elements Response / Streamdown), safely."
import: "@aziontech/ui/streaming-response"
structure: monolithic
stability: preview
url: https://design.azion.run/components/streaming-response
md_url: https://design.azion.run/components/streaming-response.md
json_url: https://design.azion.run/components/streaming-response.json
---

# Streaming Response

> Renders a model's Markdown as it streams in (AI Elements Response / Streamdown), safely. The content is parsed by a small Markdown parser into a tree and rendered with Vue elements (never `v-html`) so raw HTML in model output shows as text, `javascript:`, `data:` and protocol-relative links are dropped (only `http(s)`, `mailto`, `tel`, relative and `#` links survive, checked by the shared `safeHref`), and images render as their alt text.

- Import: `import StreamingResponse from '@aziontech/ui/streaming-response'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [streaming-response.json](streaming-response.json)

It covers what responses use: paragraphs, headings, bold, italic, inline code, links, lists (nested by indenting an item's lines under it, to any depth), block quotes, GFM tables, rules, fenced code (rendered with `CodeBlock`, copyable, also inside a list item at any depth; the first word after the marker is the language, the rest of the info string is ignored, and the indent of the opening marker is removed from the code) and maths: `$…$` and `\(…\)` inline, `$$…$$` and `\[…\]` as a centred display block, drawn by KaTeX (`htmlAndMathml` output: the visual HTML is `aria-hidden` and the MathML beside it is what a screen reader reads; `trust: false`, so a formula can never add links, classes or styles). A formula draws inside its own box: an inline formula has paint containment and a display formula clips in its scroller, so a kern, `\raisebox` or `\rule` cannot paint over the text or controls around it. KaTeX and its stylesheet are one lazy chunk (`katex-renderer`) that loads the first time a formula mounts, never with the component; until it lands, and in the server render, the formula shows its TeX source in `var(--text-muted)`. A formula KaTeX cannot parse shows its source in `var(--text-danger)` and never throws. A `$` before a digit or a space never opens maths, so prices stay text (`$5 and $10`); `\$` is a literal dollar. Incomplete Markdown is tolerated while streaming: an unclosed `**` renders bold to the end, an unclosed code fence stays a plain `<pre>` until it closes (no highlighting churn), and a half-written link shows its text only. Text renders inside `DocProse`, the library's typography contract: the paragraphs, headings, lists, inline code, links, quotes and rules are plain elements that `DocProse` sets in the Azion type scale and rhythm, so the answer reads like the documentation and carries no type styles of its own. A Markdown table renders as a `DataTable` (bordered, compact header, lines that wrap), loaded the first time a response holds a table so a chat without one never downloads it; the code block and the table carry `data-doc-chrome`, so the prose table and `pre` rules leave them alone. A fenced code block is the standard bordered `CodeBlock` at `size="medium"` (14 px code on 22 px rows), the same frame as every other code sample, with the language and copy in a sticky header (40 px tall, where ChatGPT's is 48 px; the code is 14 px on 22 px rows through `size="medium"`); the open fence draws the same frame and rows, and hides a half-typed closing fence, so nothing moves when it closes. Numbered citations become `Citation` chips resolved against `sources`: `[1]` one chip with the site's mark and name, and a run of markers (`[1][2]`, `[1] [2]`, `[1, 2]`) one chip with `+1` whose card lists both sources. A blinking caret marks the end while `streaming`; the region is `aria-busy` until the stream ends.

## Usage

```vue
<script setup>
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import Sources from '@aziontech/ui/sources'

  const sources = [{ title: 'Real-Time Purge', href: 'https://www.azion.com/en/documentation/' }]
</script>

<template>
  <StreamingResponse
    content="Purge one URL from **Real-Time Purge** [1]."
    :sources="sources"
    :streaming="false"
  />
  <Sources :items="sources" />
</template>
```

## When to use

- Use StreamingResponse for model Markdown that arrives while it renders; a whole documentation page written in MDX uses DocMarkdown.
- The content of every assistant `ChatMessage`.
- Any generated text on a page (an explanation, a summary) that arrives token by token.

## When not to use

- Authored documentation prose: `doc-prose`.
- Code alone: `code-block`.
- Trusted HTML from your own CMS: render it with your CMS pipeline; this component deliberately renders no HTML.

## Do

- Pass the accumulated text on every chunk; the parser is cheap and the output is keyed by block.
- Keep `streaming` true until the stream closes, then false (removes the caret, highlights an open fence).
- Pass the response and its `Sources` the same array, so `[n]` is item `n` in both.
- Do not post-process model output into HTML; there is no HTML path.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `anchor` was removed: citations open a card over the source and the Sources pill opens a panel, so no in-page anchor is needed; drop the prop.

## Related

- [chat-message](chat-message.md): the host of a response.
- [citation](citation.md), `sources`: inline references and the panel that lists every source.
- [code-block](code-block.md): what fenced code renders as.
- [response-loading](response-loading.md): the loading text before the first token, or a bar where a table is coming.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `string` | `''` | The model's Markdown so far. Parsed into elements, never injected as HTML: raw tags render as text and only http(s), mailto, tel, relative and hash links survive. |
| `streaming` | `boolean` | `false` | Tokens are still arriving: shows the caret, marks the region busy and keeps an unclosed code fence as plain text until it closes. |
| `sources` | `SourcesItem[]` | `[]` | Sources the `[n]`, `[n][m]` and `[n, m]` citations in the content resolve against: each becomes a chip with the site's favicon and name that opens a card of the sources it cites. |

## States

- `data-streaming` and `aria-busy="true"` while `streaming`.
- `data-slot="streaming-response"` on the root marks the answer text, which `ChatMessage.Actions` Read aloud speaks.
- Caret: inside the last paragraph or heading, else after the last block; only while `streaming`.
- Maths: `data-slot="math"` on each formula (`span` inline, `div` with `data-display` for a block), `data-drawn` once KaTeX drew it; an open `$$` block while streaming shows its source in `…__pending-math` until it closes.
- Table with no rows (its divider row is still streaming, or the answer has only a header): the header row alone (`data-header-only`), with no rule under it beside the frame and no empty state.
- Not applicable: `disabled`, `readonly`, `invalid`, `loading` (before the first token the `ChatMessage` shows `ResponseLoading`), `empty` (no content renders nothing) and `error`.
- Lists: a nested list carries `data-nested` (an unordered one uses circles); `data-ordered` switches to decimals.

## Accessibility

- Keyboard map: `Tab` reaches links, citations, the copy control of each code block and a table's own controls (`DataTable`).
- ARIA: `aria-busy` while streaming (screen readers wait); the caret is `aria-hidden`; headings start at `h3` (`#` > `h3`) so a response never outranks the page; a table is a `DataTable`, with its own header cells and grid semantics. Announcing the finished text is the `Conversation`'s job.
- External links open in a new tab with `rel="noopener noreferrer"`, followed by an `aria-hidden` `az-external-link` glyph and the sr-only `common.newTab` text, so the new tab is seen and heard.
- Extension points: the root carries `data-slot="streaming-response"` and the `data-testid` fallback `streaming-response` (a consumer `data-testid` wins; the prose is `__prose`); a consumer `class` is merged onto the root with `cn`. Each formula carries `data-slot="math"`. `StreamingResponseProps` is exported; the parsing helpers stay private to `ai/lib`.
- Maths: KaTeX's MathML is kept for screen readers and its HTML is `aria-hidden`; a display formula is a focusable (`tabindex="0"`) horizontal scroller with the ring, like a table, so a wide formula is reachable by keyboard.

## Right-to-left

- Layout: logical utilities (`ps-` list indent, `border-s` quotes, `text-start` cells).
- Icons: none of its own.
- Keyboard: none.
- User data: code blocks, inline code and formulas are `dir="ltr"`; prose follows the document.

## Responsive

- Container queries: the open-fence card (`parts/streaming-response-pending-code.vue`) is a `@container`; its code rows widen their inline padding from `var(--spacing-sm)` to `var(--spacing-lg)` at `@sm`. Nothing else queries a container.
- Narrow: tables, code and display formulas scroll horizontally inside their own scroller; prose wraps (`break-words`).
- Touch: no hover-only affordance; inline links are exempt from the 44 px target as inline text (WCAG 2.5.8), and the code copy control and the `Citation` chips carry their own 44 px coarse-pointer targets.
- Reflow: no page-level horizontal scroll at 320 px; tables are the exception, inside their scroller.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `common.newTab` | `(opens in a new tab)` | — |

`common.newTab` is the one built-in string: the renderer prints it, visually hidden, after an external link (a link that opens in a new tab). The content is the model's; `Citation` and `CodeBlock` carry their own strings.

- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a finished assistant answer in Markdown: a heading, bold and inline code, a numbered list with a nested list, a table and a quote. The CLI command it offers is an artifact, so it follows the text in an ArtifactPreview with its copy action.

File: `examples/streaming-response/default.vue`

### States

#### Streaming

Use `streaming` while tokens arrive: the text grows every few milliseconds with a blinking caret at the end and the region is busy. The purge command arrives as plain code under a Shell header until its fence closes, then renders as a highlighted CodeBlock. Once the text is done, the cache rules it wrote follow in an ArtifactPreview. Replay restarts it.

File: `examples/streaming-response/streaming.vue`

### Content

#### With citations

Use `sources` when the answer cites the pages it read: each `[n]` becomes a chip with the site's mark and name, and a run such as `[2][3]` one chip with `+1`. A chip opens a card that lists every source it cites, each with its mark, linked title, and site, publisher and date; the Sources list under the response holds them all.

File: `examples/streaming-response/with-citations.vue`

#### Maths

Use for an answer with maths: inline `$…$` and `\\(…\\)` in a sentence and a centred `$$` display block, drawn with KaTeX once a formula appears (the KaTeX chunk and its stylesheet load only then; MathML stays for screen readers).

File: `examples/streaming-response/maths.vue`

### Behavior

#### Unsafe input

Shows what happens to unsafe model output: a script tag, an inline event handler and a javascript: link render as plain text with the unsafe link dropped; nothing is injected as HTML. Raw model text is safe to pass as `content`.

File: `examples/streaming-response/unsafe-input.vue`
