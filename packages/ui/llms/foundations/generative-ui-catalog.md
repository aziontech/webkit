# Generative UI: Generative catalog

> Which components and props a model may use, and how to narrow them for one app.

The catalog, `@aziontech/ui/catalog/generative.json`, lists every component a model may draw at run time. `GenerativeView` draws only these components, and only the props their schema lists. For the tree that names them, see [Component trees](generative-ui-trees.md).

## What an entry says

Each entry gives:

- the component's name, such as `StatTile`;
- one sentence on when to use it;
- a JSON Schema of its props;
- what it takes as children: other catalog components, text or nothing;
- whether it takes an action.

## Which components are in it

The catalog is the Generative UI surface of a component (the `chat` value in the component's catalog `channels`), next to the Vue app, the docs and the site (see [Surfaces](surfaces.md)); its component page says **Generative UI** under **Available in**. A component joins it only when it works from JSON alone:

- its props are plain data;
- it renders with only its required props;
- it renders partial props while streaming;
- it owns its empty and error states.

## Narrow it for one app

`GenerativeView` uses the shipped catalog by default. Pass your own `catalog` to narrow it for a task, for example only the stat and list components on a metrics screen. Give the model the same narrowed list in its prompt, so it never names a component the view will not draw.

## Hand it to a model

A model reads the catalog through the MCP tool `get_generative_catalog`, which returns an index of the components and explains how to write a tree, then the props of the ones it names in `components`, or from `catalog/generative.json` in the package. See [Chat and MCP](generative-ui-chat.md).
