---
name: streaming-response
category: ai
structure: monolithic
status: implemented
checksum: be700e87071c2f673cd7681a8a2c5023ef8a953a70dd7f08bbe74c844f4289e9
stability: preview
spec_version: 19
template: 2
created: 2026-11-11
last_updated: 2026-12-22
---

# StreamingResponse — Component Spec

## Purpose

Renders a model's Markdown as it streams in (AI Elements Response / Streamdown), safely. The content
is parsed by a small Markdown parser into a tree and rendered with Vue elements (never `v-html`) so
raw HTML in model output shows as text, `javascript:`, `data:` and protocol-relative links are dropped (only `http(s)`,
`mailto`, `tel`, relative and `#` links survive, checked by the shared `safeHref`), and images render as their alt text. It covers what
responses use: paragraphs, headings, bold, italic, inline code, links, lists (nested by indenting an
item's lines under it, to any depth), block quotes, GFM tables, rules, fenced code (rendered with
`CodeBlock`, copyable, also inside a list item at any depth; the first word after the marker is the language, the rest of the info string is ignored, and the indent of the opening marker is removed from the code) and maths (OD-1129-16): `$…$` and `\(…\)` inline, `$$…$$` and `\[…\]` as a
centred display block, drawn by KaTeX (`htmlAndMathml` output: the visual HTML is `aria-hidden` and the MathML beside it is what a screen reader reads; `trust: false`, so a formula can never add links, classes or styles). A formula draws inside its own box: an inline formula has paint containment and a display formula clips in its scroller, so a kern, `\raisebox` or `\rule` cannot paint over the text or controls around it. KaTeX and its stylesheet are one lazy chunk (`katex-renderer`) that loads the first time a formula mounts, never with the component; until it lands, and in the server render, the formula shows its TeX source in `var(--text-muted)`. A formula KaTeX cannot parse shows its source in `var(--text-danger)` and never throws. A `$` before a digit or a space never opens maths, so prices stay text (`$5 and $10`); `\$` is a literal dollar. Incomplete Markdown is tolerated while
streaming: an unclosed `**` renders bold to the end, an unclosed code fence stays a plain `<pre>`
until it closes (no highlighting churn), and a half-written link shows its text only.

Text renders inside `DocProse`, the library's typography contract: the paragraphs, headings, lists, inline code, links, quotes and rules are plain elements that `DocProse` sets in the Azion type scale and rhythm, so the answer reads like the documentation and carries no type styles of its own. A Markdown table renders as a `DataTable` (bordered, compact header, lines that wrap), loaded the first time a response holds a table so a chat without one never downloads it; the code block and the table carry `data-doc-chrome`, so the prose table and `pre` rules leave them alone. A
fenced code block is the standard bordered `CodeBlock` at `size="medium"` (14 px code on 22 px rows,
OD-1129-14), the same frame as every other code sample, with the language and copy in a sticky header (40 px tall, where ChatGPT's is 48 px; the code is 14 px on 22 px rows through `size="medium"`); the open fence draws the same frame and rows, and hides a half-typed closing fence, so nothing moves when it closes. Numbered citations become `Citation` chips resolved
against `sources`: `[1]` one chip with the site's mark and name, and a run of markers (`[1][2]`,
`[1] [2]`, `[1, 2]`) one chip with `+1` whose card lists both sources. A blinking caret marks the end while
`streaming`; the region is `aria-busy` until the stream ends.

## When to use

- Use StreamingResponse for model Markdown that arrives while it renders; a whole documentation page written in MDX uses DocMarkdown.
- The content of every assistant `ChatMessage`.
- Any generated text on a page (an explanation, a summary) that arrives token by token.

## When NOT to use

- Authored documentation prose: `doc-prose`.
- Code alone: `code-block`.
- Trusted HTML from your own CMS: render it with your CMS pipeline; this component deliberately renders no HTML.

## Related

- `chat-message`: the host of a response.
- `citation`, `sources`: inline references and the panel that lists every source.
- `code-block`: what fenced code renders as.
- `response-loading`: the loading text before the first token, or a bar where a table is coming.

## Best practices

- Pass the accumulated text on every chunk; the parser is cheap and the output is keyed by block.
- Keep `streaming` true until the stream closes, then false (removes the caret, highlights an open fence).
- Pass the response and its `Sources` the same array, so `[n]` is item `n` in both.
- Do not post-process model output into HTML; there is no HTML path.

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

## Props

_None public. Internals shared by the AI family in `src/components/ai/lib/`: `parse-markdown.ts`
(`parseMarkdown`, `parseInline`, `safeHref`, `plainText`), `markdown-inline.ts` (recursive inline
renderer, also used by `ToolApproval` and `AgentQuestion`, where a citation marker stays plain `[n]` text),
`markdown-inline-cited.ts` (the same renderer with `Citation` chips, used here) and `markdown-list.ts`
(recursive list renderer: nested lists, fenced code and the text after it render inside their item; it takes the code block through a `code` slot), `parse-list.ts` and `read-fence.ts` (the list and fence readers of the parser). Exports: `"./streaming-response"`. Composed DS
components: `doc-prose` (the typography of every block), `data-table` (each Markdown table, loaded lazily, in the private part `parts/streaming-response-table.vue`), `code-block`, `citation`._

| Prop        | Type            | Default | Required | JSDoc                                                                                                                                                                              |
| ----------- | --------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `content`   | `string`        | `''`    | false    | The model's Markdown so far. Parsed into elements, never injected as HTML: raw tags render as text and only http(s), mailto, tel, relative and hash links survive.                 |
| `streaming` | `boolean`       | `false` | false    | Tokens are still arriving: shows the caret, marks the region busy and keeps an unclosed code fence as plain text until it closes.                                                  |
| `sources`   | `SourcesItem[]` | `[]`    | false    | Sources the `[n]`, `[n][m]` and `[n, m]` citations in the content resolve against: each becomes a chip with the site's favicon and name that opens a card of the sources it cites. |

## Events

_No events._

## Slots

_No slots: the content is the `content` string._

## States

- `data-streaming` and `aria-busy="true"` while `streaming`.
- `data-slot="streaming-response"` on the root marks the answer text, which `ChatMessage.Actions` Read aloud speaks.
- Caret: inside the last paragraph or heading, else after the last block; only while `streaming`.
- Open fence while streaming: the card `data-testid="…__pending-code"` (language header over a `<pre>`; the header shows the same glyph the finished `CodeBlock` label shows for that language, `az az-terminal` for Bash, `az az-json` for JSON, `az az-code` when the language has none, so nothing changes when the fence closes); closed fence or stream ended: `CodeBlock` with `show-label`, `size="medium"`, its own border and no height cap (`--code-block-max-height: none`). While the fence is open, a last line that is only the start of its closing marker (`` ` ``, ` `` `) and a trailing empty line are not shown.
- Maths: `data-slot="math"` on each formula (`span` inline, `div` with `data-display` for a block), `data-drawn` once KaTeX drew it; an open `$$` block while streaming shows its source in `…__pending-math` until it closes.
- Table with no rows (its divider row is still streaming, or the answer has only a header): the header row alone (`data-header-only`), with no rule under it beside the frame and no empty state.
- Not applicable: `disabled`, `readonly`, `invalid`, `loading` (before the first token the `ChatMessage` shows `ResponseLoading`), `empty` (no content renders nothing) and `error`.
- Lists: a nested list carries `data-nested` (an unordered one uses circles); `data-ordered` switches to decimals.

## Motion & Animations

| Trigger                                                                         | Animation / Transition | Token     | Reduced-motion fallback                             |
| ------------------------------------------------------------------------------- | ---------------------- | --------- | --------------------------------------------------- |
| caret                                                                           | `animate-blink`        | `blink`   | `motion-reduce:animate-none` (a steady block)       |
| each new word of the block that is streaming (a paragraph, a heading or a list) | `animate-fade-in`      | `fade-in` | `motion-reduce:animate-none` (words appear at once) |

## Tokens

| Region      | Token                                                                                                                                                                                                                                                                                                               |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| body        | `DocProse`'s scale and colours (`.text-body-prose-md`), applied by `DocProse`, not by the response                                                                                                                                                                                                                  |
| headings    | `DocProse`'s heading scale                                                                                                                                                                                                                                                                                          |
| inline code | `DocProse`'s inline code                                                                                                                                                                                                                                                                                            |
| code block  | `CodeBlock`'s own frame: `var(--bg-surface)`, `var(--border-default)`, `var(--shape-control)`, header in `var(--text-muted)`, the glyph box `.text-label-code-sm` and the language name `.text-body-code-sm`, over a `var(--border-default)` rule; code `.text-label-code-md` (`size="medium"`, the open fence too) |
| links       | `DocProse`'s links (`var(--text-link)`)                                                                                                                                                                                                                                                                             |
| quote       | `DocProse`'s quote                                                                                                                                                                                                                                                                                                  |
| table       | `DataTable`'s own tokens (`bordered`, `density="compact"`, `wrap-lines`)                                                                                                                                                                                                                                            |
| block gap   | `DocProse`'s rhythm; `var(--spacing-md)` above a code block, a table, a formula and a rule                                                                                                                                                                                                                          |

## Theme gaps

_None._

## Accessibility (WCAG 2.1 AA)

- Visible focus: links take `DocProse`'s own outline (2 px, offset 2 px, in `--ring-color`), with none of the long-form ring classes; a display formula's scroller shows the `focus-ring` utility; a table keeps `DataTable`'s own focus and keyboard handling, and a chip `Citation`'s.
- Keyboard map: `Tab` reaches links, citations, the copy control of each code block and a table's own controls (`DataTable`).
- ARIA: `aria-busy` while streaming (screen readers wait); the caret is `aria-hidden`; headings start at `h3` (`#` > `h3`) so a response never outranks the page; a table is a `DataTable`, with its own header cells and grid semantics. Announcing the finished text is the `Conversation`'s job.
- External links open in a new tab with `rel="noopener noreferrer"`, followed by an `aria-hidden` `az-external-link` glyph and the sr-only `common.newTab` text, so the new tab is seen and heard.
- Contrast, documented pairs only: body `--text-default`, the muted quote and the pending-code header `--text-muted`, links `--text-link`, all on the message surface (`--bg-canvas` or the host's `--bg-surface`) at 4.5:1; a formula that failed to parse `--text-danger`.
- Extension points (`CODE_QUALITY.md` § 3.5): the root carries `data-slot="streaming-response"` and the `data-testid` fallback `streaming-response` (a consumer `data-testid` wins; the prose is `__prose`); a consumer `class` is merged onto the root with `cn`. Each formula carries `data-slot="math"`. `StreamingResponseProps` is exported; the parsing helpers stay private to `ai/lib`.
- Maths: KaTeX's MathML is kept for screen readers and its HTML is `aria-hidden`; a display formula is a focusable (`tabindex="0"`) horizontal scroller with the ring, like a table, so a wide formula is reachable by keyboard.

## Internationalization

| Key             | English source         | Override prop |
| --------------- | ---------------------- | ------------- |
| `common.newTab` | `(opens in a new tab)` | —             |

`common.newTab` is the one built-in string: the renderer prints it, visually hidden, after an external link (a link that opens in a new tab). The content is the model's; `Citation` and `CodeBlock` carry their own strings.

- Formatting: none.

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

## Performance

- Bundle budget: see `.size-limit.json` (`streaming-response`; includes `DocProse` and `CodeBlock`; `DataTable` is a lazy chunk, loaded the first time a table appears).
- Runtime budget: parsing is incremental. When the new content extends the previous one, only the last two blocks are parsed again; every earlier block keeps its object. Blocks are keyed by position and memoized on their object, so a settled block (a paragraph, a table, a closed code fence) does not re-render on later tokens, and a closed fence is never highlighted again. `streaming-response-2k-lines` and `streaming-response-code-fences` (20 tokens after 1.2k lines of closed fences) in `perf-budgets.json` hold both, well under one frame per token.
- Heavy parts: `CodeBlock` highlighting runs only for closed fences. KaTeX (`katex-renderer` in `.size-limit.json`, the JavaScript and its stylesheet) is a lazy chunk loaded only when an answer holds a formula; its fonts load from the stylesheet only for the glyphs drawn. It is the one dependency exception of `contributing/rules/dependencies.md` for maths.

## Examples

_Examples in `packages/ui/examples/streaming-response/`: Default (rich Markdown with a nested list, a table and a quote, then the CLI command it offers in an `ArtifactPreview`), Streaming (simulated tokens, a Bash fence that shows as pending code until it closes, then the rules it wrote in an `ArtifactPreview`), With citations (justified: the only render of the `sources` prop and of the `Citation` chips), Unsafe input (justified: the only proof of the no-HTML path: tags and an unsafe link render as text), Maths (inline and display formulas; justified: a rendered surface and a lazy chunk no other example shows)._

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
