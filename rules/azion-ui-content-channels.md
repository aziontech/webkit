# Rule: content channels — one component, three content channels

A content component (a diagram, a table, a callout, a card, stats, a quote, logos, code, a chart) is
written once and used in three places where a person writes content. Each place is a channel the
component is available in, and a content component is available in all three unless the Azion UI
channel registry records why not. A fourth channel, `chat`, is Generative UI (below). A channel is
what the [Surfaces](https://github.com/aziontech/webkit/blob/main/packages/ui/docs/SURFACES.md) page
calls a surface.

| Channel | Who writes it                     | What you write                                                                        |
| ------- | --------------------------------- | ------------------------------------------------------------------------------------- |
| `app`   | a developer, in an app or block   | `import FlowDiagram from '@aziontech/ui/flow-diagram'`                                |
| `docs`  | a docs author, in a Markdown page | a tag `DocMarkdown` renders: `<FlowDiagram nodes={[…]} edges={[…]} />`                |
| `site`  | the marketing site's page JSON    | an entry `SitePage` renders: a page section by `_id`, or a scene a band draws by name |

The catalog lists the channels a component is wired for (`channels` on its entry, and the `channels`
legend at the top), so `get_component` tells you which channels a component is available in before
you write. The separate `surface` field, and the `surface` filter of the MCP tools, say which
product a component is built for (`app`, `site`, `docs`, `edge`), not where it renders.

## Generative UI

The fourth channel, `chat`, is Generative UI: a model in your app's AI chat answers with a tree of
components, and `GenerativeView` draws it. It marks the components a model may draw itself at run
time, the ones that work from JSON alone; they form the generative catalog
(`catalog/generative.json`, skill `azion-ui-generative-ui`). An app can also draw its own component
for a tool's result with the `tool` slot of the `ai/ai-chat` block, and for a typed answer with its
`structured` slot. Component pages list the four channels under **Available in**: Vue app,
Generative UI, Docs (MDX) and Site (page JSON). The four side by side:
[Surfaces](https://github.com/aziontech/webkit/blob/main/packages/ui/docs/SURFACES.md).

A coding agent is not a channel. It reaches every component, content or not, and writes its Vue
import, its Markdown tag, its page JSON or its tree through the MCP server `@aziontech/ui-mcp`
(`search_components`, `get_component`), the catalog and the `llms/` files.

## Do

- Use the same data shape in every channel. The Markdown attribute values and the page JSON
  props are the component's own props, written as JSON:

  ```mdx
  <FlowDiagram
    aria-label="Request path"
    nodes={[{ "id": "you", "title": "You" }, { "id": "azion", "title": "Azion" }]}
    edges={[{ "from": "you", "to": "azion", "label": "18 ms" }]}
  />
  ```

  ```json product-page.json
  {
    "_id": "console-showcase-section",
    "props": { "variant": "diagram", "title": "Every request takes the shortest path" },
    "scenes": {
      "scene": {
        "component": "FlowDiagram",
        "props": { "nodes": [{ "id": "you", "title": "You" }], "edges": [] }
      }
    }
  }
  ```

- On the site, place a content component that is not a band itself as a **scene** inside a band
  (`console-showcase-section` `scene`, `hero-section` `top` / `bottom`). Only page sections take an
  `_id`; the band gives the piece its frame, title and spacing.
- In docs, write the tag. A tag takes data attributes only: the composed form with hand-written
  parts is for Vue. The one exception is a root whose parts are data too: a `<Chart>` takes its
  marks as tags inside it, and a `<StatTileGroup>` its `<StatTile />` tags. In page JSON the same
  parts are the scene's `children`:

  ```mdx
  <Chart aria-label="Requests" labels={["14:00", "14:05"]} series={[{ "id": "requests", "name": "Requests", "values": [1460, 1610] }]}>
    <ChartAxis type="x" />
    <ChartLine ids={["requests"]} />
  </Chart>
  ```

  ```json product-page.json
  {
    "component": "Chart",
    "props": { "labels": ["14:00", "14:05"], "series": [{ "id": "requests", "name": "Requests", "values": [1460, 1610] }] },
    "children": [
      { "component": "ChartAxis", "props": { "type": "x" } },
      { "component": "ChartLine", "props": { "ids": ["requests"] } }
    ]
  }
  ```

- A part's value can be text: in Markdown the text between the part tags, with inline Markdown
  (`<KeyValueListItem label="Region">US East</KeyValueListItem>`); in page JSON a string in
  `children` (`{ "component": "KeyValueListItem", "props": { "label": "Region" }, "children": ["US East"] }`).
- A Markdown pipe table renders as the Azion UI `Table`; write a pipe table, not a tag.
- On the site, place a scene on a band with no texture behind it: `console-showcase-section` with
  `variant: "diagram"` draws its scene on the plain canvas. The texture goes behind text only
  (see `azion-ui-styling`); `SitePage` marks every content scene so a texture beside it hides itself.
- Some components stay off docs and site pages, and the registry says why (an editor, a live log,
  a run explorer, the data-driven table). Show their content another way there: a code fence, a
  `Chart`, a pipe table. `LogViewer` and `Trace` can still answer in Generative UI.

## Don't

- Don't screenshot a component into a docs page or a site page because it has no tag or entry
  yet. Ask for the channel; it is an Azion UI gap.
- Don't copy a component into a docs or site project to make it render from content. The content
  calls the package's own component.

## Why

The owner's decision RV-F2-1 (2026-11-18): the app, the docs and the site show the same things
(a request path, a pricing table, a quote), and two copies drift. One component with three content
channels keeps one look, one accessibility contract and one place to fix.
