# Generative UI

> A model answers with Azion UI components: the controlled, declarative and open-ended levels side by side, when to pick each, and the pages of the section.

Generative UI means a model answers with a view, not only with text: the metrics it read as stat
tiles, a resource's details as a list, the next step as a button. In Azion UI the model never
writes markup or code for that view. It picks Azion UI components, and the app draws them with
the same theme, tokens and accessibility as the rest of the screen. Generative UI is one of the
four [surfaces](surfaces.md) a component renders on; its component pages say **Generative UI**
under **Available in**.

## Three levels

| Level       | Who decides the view                      | What you use                                  |
| ----------- | ----------------------------------------- | --------------------------------------------- |
| Controlled  | Your app maps a tool to its own component | The AiChat `tool` and `structured` slots      |
| Declarative | The model writes a tree from a catalog    | `GenerativeView` and the generative catalog   |
| Open-ended  | A tool returns its own HTML app           | `McpAppFrame`, a sandboxed frame for MCP Apps |

## Which level to pick

| Compared           | Controlled                                   | Declarative                                      |
| ------------------ | -------------------------------------------- | ------------------------------------------------ |
| The model sends    | a tool call, or a structured answer          | a tree of catalog components                     |
| Your app writes    | one Vue view for each tool it knows          | `GenerativeView` once, plus an action allow-list |
| Who picks the view | your app, the same view for every call       | the model, for each answer                       |
| Pick it when       | you already know how to show a tool's result | the model should choose how to show an answer    |

Start with the controlled level: when your app already knows how to show a tool's result, draw
your own component in the `tool` slot. Reach for the declarative level when the model should
choose how to show an answer. Use the open-ended level only for an MCP server's own widget.

## In this section

- [Controlled components](generative-ui-controlled.md): draw your own component for a tool's
  result or a structured answer.
- [Component trees](generative-ui-trees.md): the tree a model writes, and what `GenerativeView`
  does with each node.
- [Generative catalog](generative-ui-catalog.md): the components and props a model may use, and how to
  narrow them for one app.
- [Actions and safety](generative-ui-actions.md): why a tree is untrusted, and how an action
  reaches your allow-list.
- [Chat and MCP](generative-ui-chat.md): the `render_ui` convention in the chat blocks, the MCP
  tools that hand a model the catalog, and the open-ended level (`McpAppFrame`).
- [A2UI](generative-ui-a2ui.md): reading A2UI 1.0 views through an adapter.

## Do

- Start from the controlled level when you know the tool; use a tree when the model should choose
  the view.
- Give the model the catalog through `get_generative_catalog`, and validate its tree with
  `validate_generative_tree` while you build the prompt.
- Set `streaming` while the tree arrives, so half-written nodes show placeholders, not notices.
- Check every `action` against your allow-list, and send a sensitive one through `ToolApproval`.
- Keep the meaning of the answer in the message text too; the view shows the data.
- Give the view an `aria-label` that says what it shows.

## Don't

- Don't render model output as HTML, and don't add `v-html` to show a tree another way.
- Don't add a component to the catalog because a model asked for it; a catalog entry is a promise
  that the component is safe and works from JSON alone.
- Don't run an action because the view emitted it; the event says what the reader clicked, not
  what is allowed.
- Don't use `GenerativeView` for a page a person or a coding agent writes; write the Vue.
- Don't use the open-ended level when a catalog component can show the answer.
- Don't make A2UI your core format; convert it with `fromA2ui` and keep the tree.
