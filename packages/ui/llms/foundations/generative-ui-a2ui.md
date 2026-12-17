# Generative UI: A2UI

> Read A2UI 1.0 views through an adapter, and offer the Azion UI catalog to an agent.

[A2UI](https://a2ui.org) 1.0 is an open protocol for agent-written views. Azion UI keeps its own
tree as the one format [`GenerativeView`](generative-ui-trees.md) draws, and reads A2UI through an adapter at
the edge, `@aziontech/ui/utils/a2ui`:

```ts
import { fromA2ui } from '@aziontech/ui/utils/a2ui'
import { loadGenerativeCatalog } from '@aziontech/ui/utils/generative'

const catalog = await loadGenerativeCatalog()
const { tree, issues } = fromA2ui(messages, { catalog })
```

Draw `tree` with `GenerativeView` like any other tree. `fromA2ui` never throws: what it cannot
draw it leaves out and lists in `issues`, each with a path that names the A2UI part, such as
`components.submit_button.action` or `messages[3]`.

## What it reads

- **Input**: a list of A2UI 1.0 messages, one message, a JSON Lines string, an A2UI sample
  (`{ messages }`) or an assembled surface (`{ components, dataModel }`).
- **Messages**: `createSurface` (with its inline `components` and `dataModel`), `updateComponents`
  (replaces a component by id), `updateDataModel` (a JSON Pointer path; `null` removes the key; no
  path replaces the model) and `deleteSurface`. Function call messages draw nothing. A message of
  another version is skipped with an issue.
- **One surface**: the first one, or the one named by `surfaceId`.
- **The adjacency list**: components by id from `root`, children by `child`, `children` and the
  template `{ componentId, path }`, expanded once per item with relative paths and keyed
  `<id>/<index>`.
- **Bindings**: `{ "@path" }` (absolute, or relative to the template item) and `formatString` with
  `${path}` placeholders, read once from the data model. A value that has not arrived yet is left
  out with an issue, which is normal while the stream is still arriving.
- **Actions**: an `event` becomes the node's `action`, `{ name, args }`, with `args` the resolved
  `context`. `openUrl` with a safe link becomes the action `openUrl` with `{ url }`, so the link
  goes through your allow-list like every other action.

## Mapping

The table is data, `a2uiComponentMap`, and every target in it is a component of the generative
catalog. A test fails when a target or a prop it sets leaves the catalog.

| A2UI                                                               | Azion UI                                     | Notes                                                                                                                                                                                  |
| ------------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Text`                                                             | plain text                                   | Kept where the parent takes text (`Card`, `KeyValueListItem`, `TableCell`…); anywhere else it is left out with an issue. Markdown is reduced to plain text.                            |
| `Row`                                                              | `BentoGrid`, `CardGrid`                      | Two to four children that draw a component sit side by side as `BentoGrid` cells, five or more as `CardGrid` cells; a child `Column` fills one cell. A `Row` of text alone stays text. |
| `Column`, `List`                                                   | flattened                                    | The children are kept in order in the parent, which already stacks them.                                                                                                               |
| `Card`                                                             | `Card`                                       | `child` becomes the children.                                                                                                                                                          |
| `Button`                                                           | `Button`                                     | The text of `child` becomes `label`; `variant` `primary` → `primary`, `default` → `secondary`, `borderless` → `ghost`. A button with no event and no safe `openUrl` is left out.       |
| `Image`, `Video`, `AudioPlayer`                                    | `ImageGallery`, `VideoPlayer`, `AudioPlayer` | `url` becomes `src` (an https URL or a path on the app).                                                                                                                               |
| `Divider`                                                          | not drawn                                    | Each part keeps its own spacing.                                                                                                                                                       |
| `Icon`, `Tabs`, `Modal`                                            | not drawn                                    | An issue says why.                                                                                                                                                                     |
| `TextField`, `CheckBox`, `ChoicePicker`, `Slider`, `DateTimeInput` | not drawn                                    | A generated view shows results and actions; it takes no input.                                                                                                                         |

Any other component is not drawn, with an issue. Run
[`validateGenerativeTree`](generative-ui-actions.md#validate-a-tree) on the result, or let
`GenerativeView` replace an invalid node with its notice.

## Targeting Azion UI directly

A2UI's basic catalog says little. To get stat tiles, charts and lists, give the agent the Azion UI
catalog instead: `toA2uiCatalog(catalog)` writes the generative catalog as an A2UI 1.0 catalog
definition, id `A2UI_AZION_CATALOG_ID` (or your own `catalogId`). Send it in `inlineCatalogs` of the
renderer capabilities when the agent accepts inline catalogs, or put it in the agent's prompt. Each
component lists its props (each also takes a `@path` binding), `text` when it takes text,
`children` with `allowedChildren` when it takes components, and `action` when it is actionable.

A surface whose catalog is that id is read without the mapping table: the component name is the
Azion UI name, `text` becomes the first child and every other property but `id`, `component`,
`child`, `children` and `action` is a prop. Pass the same `catalogId` to `fromA2ui` when you chose
your own.

## Limits

- **A snapshot.** Bindings are read once. Two-way binding, `@checks` and live updates are not
  supported: convert again when new messages arrive.
- **No functions** but `formatString` with path placeholders and `openUrl`. `formatCurrency`,
  `formatDate`, `pluralize` and calls inside `${}` are left out with an issue. `userMessage`,
  `@accessibility`, `weight`, `justify`, `align`, `fit` and Text `variant` are not carried.
- **Caps.** `maxDepth` (12) and `maxNodes` (400) bound the tree; a cycle is cut where it closes; a
  missing id is an issue.
