# Ways to use a component

> One component, four ways in: an app in Vue, a docs page in Markdown, a site page in JSON and an AI agent, with the kinds of component each way takes.

You write an Azion UI component once, and it reaches people four ways: in an app, on a docs page,
on a site page and through an AI agent. Each way calls the same component from `@aziontech/ui`
with the same props, so it looks and behaves the same everywhere. Each component page lists the
ways it supports under **Ways in**.

## The four ways in

| Way              | Who writes it                                 | How                                                                                | Which components                     |
| ---------------- | --------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------ |
| App (Vue)        | a developer, in an app, a block or a page     | `import StatTile from '@aziontech/ui/stat-tile'`                                   | every component                      |
| Docs (Markdown)  | a docs author, in a Markdown page             | a tag `DocMarkdown` renders: `<StatTile label="…" value={48210} />`                | content components                   |
| Site (page JSON) | the marketing site's page files               | an entry `SitePage` renders: a page section by `_id`, or a scene inside a band     | page sections and content components |
| Agents           | an AI coding agent, or an AI chat in your app | the MCP server, the catalog, the llms files and the skills; the AiChat `tool` slot | every component                      |

## One component, four ways

`StatTile` takes every way in. Here is the same tile, with the same data, in each.

### App (Vue)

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

### Docs (Markdown)

Write the tag in a Markdown page that `DocMarkdown` renders. The attributes are the component's own
props, with values written as JSON.

```md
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

### Agents

An agent reaches a component in two places.

**An AI coding agent** finds the component and writes the code for one of the three ways above.
`npx @aziontech/ui init` connects it to the MCP server `@aziontech/ui-mcp` and installs the skills
and rules. The agent then asks the server:

- `search_components` and `suggest_component` to find the component for a need;
- `get_component` and `get_usage_example` for its props and a runnable example, and which ways in it
  supports;
- `search_blocks` and `get_block` for a whole screen to start from.

An agent with no MCP server reads the same facts from `catalog.json` and the `llms/` files in the
package.

**An AI chat in your app** shows a component for a tool's result. The `ai/ai-chat` block (and
`ai/ai-chat-drawer`) keeps the record of each tool call and gives you a `tool` slot under it. Render
your component there for the tools you choose; every other tool keeps only its record. The
`structured` slot does the same for a typed answer, in place of its JSON.

```vue
<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import type { AiChatToolResultPart } from '@aziontech/ui/utils/ai-chat'

  import AiChat from './ai-chat.vue'

  const metricsOf = (result?: AiChatToolResultPart) =>
    typeof result?.content === 'string' ? JSON.parse(result.content) : null
</script>

<template>
  <AiChat :messages="messages">
    <template #tool="{ call, result, status }">
      <StatTile
        v-if="call.name === 'get_firewall_metrics' && status === 'success'"
        label="Blocked threats"
        :value="metricsOf(result)?.blocked"
        :delta="metricsOf(result)?.delta"
        delta-label="vs previous 24 hours"
        inverse
      />
    </template>
  </AiChat>
</template>
```

**A model can draw the view itself.** The components tagged **Chat** on their page (charts, stat
tiles, key-value lists, tables, timelines, alerts, tags and `Button` for an action) form the
generative catalog: a model answers with a tree of them, `{ component, props, children, key }`, and
the app checks and draws it. See the skill
[`azion-ui-generative-ui`](https://github.com/aziontech/webkit/blob/main/skills/azion-ui-generative-ui/SKILL.md).

## Which components take which way

Every component works in an app and through an agent. Markdown and page JSON are for content: the
things a page shows, such as a chart, a diagram, a table, a card, a quote, logos or code.

| Kind of component                                         | App (Vue) | Docs (Markdown)            | Site (page JSON)                | Agents |
| --------------------------------------------------------- | --------- | -------------------------- | ------------------------------- | ------ |
| Content components (charts, diagrams, cards, lists, code) | yes       | yes, as its tag            | yes, as a scene or its section  | yes    |
| Docs pieces (`doc-` components)                           | yes       | yes, as its tag (`<Note>`) | no                              | yes    |
| Marketing pieces (`hero`, `faq`, `logo-wall`)             | yes       | some (`<Faq>`, `<Quote>`)  | yes, through their page section | yes    |
| Page sections (`hero-section`)                            | yes       | no                         | yes, by `_id`                   | yes    |
| Controls, forms, overlays, navigation, layout             | yes       | no                         | no                              | yes    |

A few content components are app-only, because a person works in them: `DataTable`, `CodeEditor`,
`LogViewer` and `Trace`. On a docs or site page, show the same content as a Markdown pipe table, a
code fence or `CodeBlock`, a `Chart` or a `FlowDiagram`.

## Do

- Pass the same props in every way in: the Markdown attributes and the page JSON `props` are the
  component's own props.
- Check which ways a component supports before you write it: its page lists them, and the MCP
  `get_component` returns them.

## Don't

- Don't screenshot a component into a docs or site page because it has no tag or scene yet. Ask for
  the way in; it is a gap in Azion UI.
- Don't copy a component into a docs or site project to render it from content. The content calls
  the package's own component.
