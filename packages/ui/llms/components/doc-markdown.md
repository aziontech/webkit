---
title: "Doc Markdown"
description: "Renders a documentation page written in Markdown with Mintlify-style MDX component tags into the documentation components."
import: "@aziontech/ui/doc-markdown"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-markdown
md_url: https://design.azion.run/components/doc-markdown.md
json_url: https://design.azion.run/components/doc-markdown.json
---

# Doc Markdown

> Renders a documentation page written in Markdown with Mintlify-style MDX component tags into the documentation components. Prose becomes plain semantic HTML (headings, paragraphs, lists, block quotes, rules, tables, inline code, links, bold, italic) that the surrounding `DocProse` styles, and the component tags (`<Note>`, `<Steps>`, `<CardGroup>`, `<Tabs>`, `<CodeGroup>`, `<Update>`, `<FlowDiagram>`, the chart and content tags, `<Tooltip>` …) mount `DocCallout`, `DocSteps`, `DocCardGroup`, `Tabs`, `DocCodeGroup`, `DocChangelogEntry`, `HoverCard` and the rest.

- Import: `import DocMarkdown from '@aziontech/ui/doc-markdown'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [doc-markdown.json](doc-markdown.json)

Headings render as `DocHeading` with unique slug ids, and the named export `parseDocMarkdown` returns the same headings (for a standalone `DocTableOfContents`; inside `DocLayout` the rendered `DocHeading`s fill the outline on their own) and the frontmatter (for `DocPageHeader`). It is a small in-house reader of a fixed MDX subset, not an MDX compiler: no JSX expressions, no imports, no script, and no `v-html`, so a page's source can never run code. Maths (`$…$` inline, a `$$` block centred) is drawn by KaTeX in a lazy chunk; a price such as `$5` stays text.

## Usage

```vue
<script setup lang="ts">
  import DocMarkdown, { parseDocMarkdown } from '@aziontech/ui/doc-markdown'
  import DocProse from '@aziontech/ui/doc-prose'

  const source = `---
title: First deploy
---

## Before you start

You need an Acme account. Run \`acme login\` first.

<Note>Deploys take about a minute.</Note>`

  const { headings, frontmatter } = parseDocMarkdown(source)
</script>

<template>
  <DocProse>
    <DocMarkdown :source="source" />
  </DocProse>
</template>
```

## When to use

- Use DocMarkdown for a whole documentation page written in MDX; model Markdown that arrives while it renders uses StreamingResponse.
- A docs page whose content is authored as `.mdx` / Markdown text (a content folder, a CMS field, a string in data) instead of hand-composed Doc components.
- Copy held in data that carries inline markup (a sentence with code and a link in a block's fixture) and should render the same as a page paragraph.

## When not to use

- A page composed by hand from `DocHeading`, `DocCallout`, `DocSteps` …: compose them directly inside `DocProse`; there is nothing to parse.
- Chat or AI responses streamed as Markdown: `StreamingResponse` / `ChatMessage`.
- Arbitrary MDX with JSX expressions, imports or custom script: compile it with an MDX toolchain in the app; this component reads a fixed subset only.
- Code with no prose around it: `CodeBlock` or `DocCodeGroup`.

## Do

- Wrap it in `DocProse`; inside `DocLayout` the headings it renders register with the layout's outline, so the page passes nothing. Read the frontmatter (and, for a standalone `DocTableOfContents`, the headings) from the same source: `const { headings, frontmatter } = parseDocMarkdown(source)`.
- Write one component tag per line block; a one-line callout (`<Note>Copy.</Note>`) is fine. Attribute values are strings, numbers, booleans or braced JSON: a list (`tags={["API", "CLI"]}`) or arrays and objects of data (`nodes={[{ "id": "you", "title": "You" }]}`, unquoted keys and single quotes accepted); a braced value that is not JSON stays literal text.
- Repeated headings are fine: the second `Test it` gets the id `test-it-2`, so anchors and the outline stay unique.
- A link or a `<Tooltip>` in a heading renders as its text: the heading is already one link to its own anchor. Put the link in the first sentence below it. A slug folds Latin accents (`Configuração` → `configuracao`) and keeps the letters of other scripts; a heading with no letter or digit gets `section-<n>`.
- Indent what belongs to a list item (a wrapped line, a second paragraph, a code block, a nested list or a tag) under its text: it renders inside the item and the numbering runs on. A list that starts at another number keeps it.
- Write a pipe inside a table cell as `\|`, inline code included.
- Use `components` to swap the component a tag mounts (your own `Card`) or to add a block tag your docs use; never fork the parser.
- Write in-app links as root-relative paths (`/docs/domains`): they follow the app's router. `javascript:`, protocol-relative and other unsafe URLs render as their link text.

## Related

- `DocProse`: wrap this component in it; it owns the type scale, the block rhythm and the copyable inline code chips.
- `DocHeading`: every Markdown heading renders as one, with the slug id the outline points at.
- `DocLayout`: its outline lists the rendered `DocHeading`s with no wiring. `DocTableOfContents`: takes `parseDocMarkdown(source).headings` as `items` when used without the layout.
- `DocPageHeader`: takes the frontmatter's `title` and `description`.
- `DocCallout`, `DocSteps`, `DocStep`, `DocCardGroup`, `DocCard`, `DocItem`, `DocAccordionGroup`, `DocAccordion`, `Tabs` (a `<Tabs>` tag renders `Tabs` with one `Tabs.Trigger` and `Tabs.Content` per `<Tab title>` child), `DocCodeGroup`, `DocFrame`, `DocPrompt`, `DocChangelogEntry`, `FlowDiagram`: what the tags mount.
- `BarList`, `Chart`, `DonutChart`, `GaugeChart`, `MapChart`, `SparkChart`, `StatTile`, `StatTileGroup`, `Tracker`: the chart tags, under their own names. A `<Chart>` tag takes its marks as tags inside it (`<ChartGrid />`, `<ChartAxis />`, `<ChartArea />`, `<ChartBar />`, `<ChartLine />`, `<ChartScatter />`, `<ChartReference />`, `<ChartCrosshair />`, `<ChartTooltip />`, `<ChartLegend />`), and a `<StatTileGroup>` its `<StatTile />` tags; the tags inside render as the root's parts, without the prose styles or the block spacing.
- `KeyValueList`, `Quote`, `Stats`, `Faq`, `ThirdPartyLogo`, `PricingCard`, `IntegrationCard`, `PlanFeatureList`, `Embed`, `Illustration`, `Diagram`, `ConsoleMockup`, `NetworkMap`, `Carousel`: content components under their own names, each loaded as an async chunk. A `<KeyValueList>` takes `<KeyValueListItem label="…">` and `<KeyValueListGroup label="…">` tags inside it, and the text between a part's tags is its value, with inline Markdown (bold, emphasis, code, links as `Link`). A `<KeyValueListItem>` whose whole value is one link renders it as a `TableCellLink`, like any value that opens something; a link inside a longer value is an inline `Link`. A `<Carousel>` takes `<CarouselItem>` tags whose content is other tags (a `<Quote />`, a `<Card />`), and `DocMarkdown` adds the previous and next controls. `ConsoleMockup` and `NetworkMap` fill their container, so `DocMarkdown` sets each in a framed box (16:9 and 2:1).
- `AgentCard`, `CallToAction`: `DocAgentCard` and `DocCallToAction`; the text inside `<CallToAction>` is its offer copy.
- `HoverCard`: an inline `<Tooltip tip title linkLabel href>` tag renders as a HoverCard: the term is a dotted-underlined button, the card shows the title, the definition and an optional link.
- `StatusIndicator`: an inline `<StatusIndicator severity label loading />` tag renders the status dot and label in running text or a `KeyValueListItem` value, so a status reads the same as in Vue and page JSON; a `severity` outside the shared set falls back to the component default.
- `RegistrationFrame`, `ItemList`: the frame and list an `<ItemGroup>` renders its `<Item>` rows in.
- `StreamingResponse`: renders chat Markdown with the AI layer's reader; this component reuses that reader's inline tokenizer and `safeHref` and adds the MDX block tags, document heading levels and anchors a docs page needs, which a chat bubble must not have.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `source` | `string` | `''` | The page source: optional frontmatter, then Markdown with MDX component tags. |
| `components` | `Record<string, Component>` | `{}` | Replaces the component a block tag mounts, or adds a block tag, keyed by tag name (`Card`, `Note`). The tag's attributes become props. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default` only; the component renders what the source holds.
- Lazy tags: a code group, tabs, an accordion, a frame, an item row or a prompt renders once its async chunk loads (in place on the server and on hydration).
- Empty: an empty `source` renders the empty root (no placeholder; the page owns its empty state).
- Unknown or malformed input: an unknown capitalized tag, an unclosed tag or an unsupported attribute expression stays literal text rather than disappearing; an unclosed tag runs to the end of the source. A tag inside inline code stays code.
- Links: a root-relative `href` is followed with the app's router (`useAppNavigation`); an `http(s)` link opens in a new tab with `rel="noopener noreferrer"` and an announced suffix; a URL that is not `http(s)`, `mailto`, root-relative or a `#fragment` renders as plain text (the shared `safeHref` of the AI layer's Markdown reader).
- Not applicable: `loading`, `error`, `disabled`, `readonly`, `invalid` (static content).

## Accessibility

- Semantics: headings are real `h1`–`h4` (`DocHeading`) in source order with unique ids; lists are `ul` / `ol`; a pipe table renders as the Azion UI `Table` (`role="table"`, `columnheader` and `cell` roles, bordered, lines wrapping, its own focusable horizontal scroll region), so a docs table looks like an app table; a rule is `hr`; a quote is `blockquote`.
- Keyboard map: no keyboard handling of its own; links, heading anchors, tabs, accordions and code copy buttons are the mounted components' and follow their maps.
- Links: an external link announces `(opens in a new tab)` through a visually hidden suffix; link text is the author's.
- Pattern: native document semantics; no WAI-ARIA APG widget of its own.
- Maths: KaTeX's MathML is what a screen reader reads (its HTML is `aria-hidden`); a display formula is a focusable horizontal scroller.
- Inside a callout, an item row or a prompt, paragraphs render as block spans so no `p` nests inside the component's own paragraph, and a list inside an item row or a prompt renders as lines that start with `-` or their number.

## Right-to-left

- Icons: none of its own; the mounted components mirror their glyphs.
- User data: the source text renders as is; code renders inside `DocCodeGroup`, which isolates its direction; a formula is `dir="ltr"`.

## Responsive

- Container queries: none of its own; `DocCardGroup`, `DocChangelogEntry` and the other mounted components respond to their containers.
- Narrow (≤ 640 px): a wide table scrolls inside its own region instead of the page; everything else reflows with `DocProse`.
- Touch: targets are the mounted components'; inline links follow `DocProse`.
- Reflow: no horizontal page scroll at 320 px and 200 % zoom; the exception is a wide table, which scrolls inside its region (WCAG 1.4.10 data-table exception).

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `common.newTab` | `(opens in a new tab)` | — |

- Formatting: none. All visible text is the source's; code sample labels fall back to `DocCodeGroup`'s language names.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to render a docs page from its Markdown source: frontmatter, headings, a paragraph with inline code and a link, a list, a note, steps holding a code group, a table and a card group, rendered inside DocProse. The frontmatter is read, not shown.

File: `examples/doc-markdown/default.vue`

### Content

#### Term

Use it for a term in running text that needs a definition, written as `<Tooltip title tip href linkLabel>term</Tooltip>`: it keeps a dotted underline, and resting the pointer on it or tabbing to it opens a HoverCard with the definition and one Learn more link. It is for documentation and long descriptions, never a label (a label takes a `Hint`).

File: `examples/doc-markdown/term.vue`

#### Maths

Use it when a docs page holds maths: `$…$` inline and a `$$` display block, drawn with KaTeX on demand. A price such as $5 stays text.

File: `examples/doc-markdown/maths.vue`

### Compositions

#### Components

Use the `components` prop to add your own tags to a page: an Alert tag added through it, a changelog entry, and the outline beside the article built from `parseDocMarkdown` with the same components map.

File: `examples/doc-markdown/components.vue`
