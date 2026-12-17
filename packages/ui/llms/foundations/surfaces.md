# Surfaces

> Where one component renders: a Vue app, Generative UI, a docs page in MDX and a site page in JSON, with the kinds of component each surface takes.

You write an Azion UI component once, and it can render on up to four surfaces: a Vue app, a
Generative UI answer, a docs page and a site page. Each surface calls the same component from
`@aziontech/ui` with the same props, so it looks and behaves the same everywhere. Each component
page lists the surfaces it renders on under **Available in**, and the MCP `get_component` returns
them as `channels` (`app`, `chat`, `docs`, `site`). The separate `surface` field of the catalog,
and the `surface` filter of the MCP tools, say which product a component is built for (`app`,
`site`, `docs`, `edge`), not where it renders.

## The four surfaces

| Surface          | Who writes it                             | How                                                                            | Which components                         |
| ---------------- | ----------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------- |
| Vue app          | a developer, in an app, a block or a page | `import StatTile from '@aziontech/ui/stat-tile'`                               | every component                          |
| Generative UI    | a model, in the AI chat of your app       | a JSON tree of catalog components that `GenerativeView` draws                  | the components in the generative catalog |
| Docs (MDX)       | a docs author, in an MDX page             | a tag `DocMarkdown` renders: `<StatTile label="…" value={48210} />`            | content components                       |
| Site (page JSON) | the marketing site's page files           | an entry `SitePage` renders: a page section by `_id`, or a scene inside a band | page sections and content components     |

Coding agents are not a surface: they write the code for one of these surfaces. How to connect one
through the MCP server, the skills and the `llms/` files is on the [AI](https://design.azion.com/ai) page.

## One component, four surfaces

`StatTile` renders on every surface. Here is the same tile, with the same data, on each.

### Vue app

Import the component from its own path and pass its props.

```vue
<script setup>
  import StatTile from '@aziontech/ui/stat-tile'
</script>

<template>
  <StatTile
    label="Blocked threats"
    :value="48210"
    :delta="12.4"
    delta-label="vs previous 24 hours"
    inverse
    :trend="[310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]"
  />
</template>
```

### Generative UI

A model in your app's chat answers with a tree: each node names a component of the generative
catalog and gives its props as JSON. `GenerativeView` draws it with the same component.

```json
[
  {
    "component": "StatTile",
    "key": "blocked-threats",
    "props": {
      "label": "Blocked threats",
      "value": 48210,
      "delta": 12.4,
      "deltaLabel": "vs previous 24 hours",
      "inverse": true,
      "trend": [310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]
    }
  }
]
```

The tree format, the catalog, actions, the chat convention and A2UI are in the
[Generative UI](generative-ui.md) section.

### Docs (MDX)

Write the tag in an MDX page that `DocMarkdown` renders. The attributes are the component's own
props, with values written as JSON.

```mdx
## Blocked threats

Threat requests the firewall blocked in the last 24 hours.

<StatTile
  label="Blocked threats"
  value={48210}
  delta={12.4}
  delta-label="vs previous 24 hours"
  inverse
  trend={[310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]}
/>
```

### Site (page JSON)

A content component that is not a band itself goes in as a scene inside a band. The band gives it
its frame, title and spacing. A whole band is a page section, placed by its `_id`.

```json
{
  "_id": "console-showcase-section",
  "props": {
    "variant": "diagram",
    "eyebrow": "Firewall",
    "title": "Every blocked threat, counted",
    "description": "Threat requests blocked in the last 24 hours."
  },
  "scenes": {
    "scene": {
      "component": "StatTile",
      "props": {
        "label": "Blocked threats",
        "value": 48210,
        "delta": 12.4,
        "deltaLabel": "vs previous 24 hours",
        "inverse": true,
        "trend": [310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]
      }
    }
  }
}
```

## Which components render where

Every component works in a Vue app. Generative UI takes the components of the generative catalog:
the ones that work from JSON alone, such as stats, charts, lists, tables, cards and buttons.
MDX and page JSON are for content: the things a page shows, such as a chart, a diagram, a
table, a card, a quote, logos or code.

| Kind of component                                         | Vue app | Generative UI            | Docs (MDX)                 | Site (page JSON)                |
| --------------------------------------------------------- | ------- | ------------------------ | -------------------------- | ------------------------------- |
| Content components (charts, diagrams, cards, lists, code) | yes     | yes, when in the catalog | yes, as its tag            | yes, as a scene or its section  |
| Docs pieces (`doc-` components)                           | yes     | no                       | yes, as its tag (`<Note>`) | no                              |
| Marketing pieces (`hero`, `faq`, `logo-wall`)             | yes     | no                       | some (`<Faq>`, `<Quote>`)  | yes, through their page section |
| Page sections (`hero-section`)                            | yes     | no                       | no                         | yes, by `_id`                   |
| Controls, forms, overlays, navigation, layout             | yes     | some (`Button`, `Tabs`)  | no                         | no                              |

A few content components stay off docs and site pages, because a person works in them:
`DataTable`, `CodeEditor`, `LogViewer` and `Trace`. `LogViewer` and `Trace` can still answer in
Generative UI. On a docs or site page, show the same content as a Markdown pipe table, a code fence
or `CodeBlock`, a `Chart` or a `FlowDiagram`.

## Do

- Pass the same props on every surface: the tree `props`, the MDX attributes and the page JSON
  `props` are the component's own props.
- Check which surfaces a component renders on before you write it: its page lists them under
  **Available in**, and the MCP `get_component` returns them as `channels`.

## Don't

- Don't screenshot a component into a docs or site page because it has no tag or scene yet. Ask for
  the surface; it is a gap in Azion UI.
- Don't copy a component into a docs or site project to render it from content. The content calls
  the package's own component.
- Don't list a coding agent as a surface. It writes Vue, a tag, page JSON or a tree for one of the
  four.
