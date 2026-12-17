# Generative UI: Actions and safety

> Why a tree is untrusted, what never runs, and how an action meets your allow-list.

A model's output is untrusted, so `GenerativeView` draws a tree without trusting it, and an action
in a tree only says what the reader clicked. Your app decides what runs. For the tree format, see
[Component trees](generative-ui-trees.md).

## Safety

The view treats every tree as untrusted, because a web page or a document the model read may have
steered it:

- only catalog components are drawn, and only the props their schema lists;
- text is always text, never HTML, and no prop can carry a script, an event handler, a class or a
  style;
- links must be safe URLs (`https:`, `mailto:`, `tel:`), or the node shows a notice;
- a node that loads media is held behind a notice that names the hosts it loads from, and fetches
  nothing until the reader chooses **Load media**;
- each node fails on its own, without breaking the message;
- the view never runs an action: it emits it, and an action your allow-list does not name does
  nothing.

## Validate a tree

`validateGenerativeTree` from `@aziontech/ui/utils/generative` checks a tree against the catalog,
and the MCP tool `validate_generative_tree` does the same for a model while you build its prompt.
Each lists every issue with its JSON path. The view runs the same checks and shows a notice in
place of a node that fails.

## Actions and the allow-list

Only actionable catalog components (`Button`, `Link`, `IntegrationCard`) take an `action`. When the
reader activates one, the view emits `action` with the DOM event, the action and the node. Your
app decides what happens:

```ts
const allowedActions = ['purge_cache', 'open_logs']

function onAction(event: MouseEvent | KeyboardEvent, action: GenerativeAction) {
  if (!allowedActions.includes(action.name)) return
  runAction(action)
}
```

Check `action.name` against your allow-list and check `action.args` as you would any user input.
Send an action that changes something (deploy, delete, pay) through `ToolApproval` first.
