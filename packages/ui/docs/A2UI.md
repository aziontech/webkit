# A2UI adapter

`@aziontech/ui/utils/a2ui` reads [A2UI](https://a2ui.org) 1.0, the agent-to-UI protocol, and turns a surface into a generated view tree (`GenerativeTree`) that `GenerativeView` draws. A2UI is an adapter at the edge: the tree stays the one format Azion UI draws.

```ts
import { fromA2ui, toA2uiCatalog } from '@aziontech/ui/utils/a2ui'
import catalog from '@aziontech/ui/catalog/generative.json'

const { tree, issues } = fromA2ui(messages, { catalog })
```

`fromA2ui` never throws. What it cannot draw it leaves out, and lists in `issues`, each with a path that names the A2UI part (`components.submit_button.action`, `messages[3]`).

## What it reads

- **Messages**: a list of A2UI 1.0 messages, one message, a JSON Lines string, an A2UI sample (`{ messages }`) or an assembled surface (`{ components, dataModel }`).
- **`createSurface`** (with its inline `components` and `dataModel`), **`updateComponents`** (replaces a component by id), **`updateDataModel`** (JSON Pointer path; `null` removes the key; no path replaces the model) and **`deleteSurface`**. Function call messages draw nothing and are skipped.
- **One surface**: the first one, or the one named by `surfaceId`. A message of another version is skipped with an issue.
- **The adjacency list**: components by id, from `root`, children by `child`, `children` and the child list template `{ componentId, path }`, expanded once per item with relative paths. A template instance is keyed `<id>/<index>`.
- **Bindings**: `{ "@path" }` (absolute or relative to the template item) and `formatString` with `${path}` placeholders resolve to the value in the data model at the time of the conversion. A missing value is left out with an issue, which is normal while the stream is still arriving.
- **Actions**: an `event` becomes the node's `action`, `{ name, args }`, with `args` the resolved `context`. `openUrl` with a safe link becomes the button's `href`.

## Mapping

The table is data (`a2uiComponentMap`). With a catalog, a target is used only when the catalog holds it; the first target the catalog holds wins.

| A2UI                                                               | Azion UI                | Notes                                                                                                                                                                                                |
| ------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Text`                                                             | plain text              | Placed in the parent when it takes text, otherwise wrapped in `Text`. Simple Markdown is reduced to plain text. A one-line Markdown heading becomes `Heading` with `level` when the catalog has one. |
| `Row`, `Column`, `List`                                            | `Stack` (`orientation`) | Only when the catalog has `Stack`; otherwise the children are kept in order.                                                                                                                         |
| `Card`                                                             | `Card`                  | `child` becomes the children.                                                                                                                                                                        |
| `Button`                                                           | `Button`                | The text of `child` becomes `label`; `variant` `primary` → `primary`, `default` → `secondary`, `borderless` → `ghost`. A button with no event and no safe `openUrl` is left out.                     |
| `Divider`                                                          | `Separator`             | `axis` becomes `orientation`.                                                                                                                                                                        |
| `Image`                                                            | `Image`                 | Only when the catalog has a safe image piece; `url` → `src` (a safe link), `description` → `alt`.                                                                                                    |
| `Icon`, `Video`, `AudioPlayer`, `Tabs`, `Modal`                    | not drawn               | An issue says why.                                                                                                                                                                                   |
| `TextField`, `CheckBox`, `ChoicePicker`, `Slider`, `DateTimeInput` | not drawn               | A generated view shows results and actions; it takes no input.                                                                                                                                       |

Any other component is not drawn, with an issue.

## Targeting Azion UI directly

A2UI lets a renderer declare its own catalog: in `inlineCatalogs` of the renderer capabilities (when the agent says `acceptsInlineCatalogs`), or in the agent's prompt in place of the basic catalog. `toA2uiCatalog(catalog)` writes the generative catalog as an A2UI 1.0 catalog definition, id `A2UI_AZION_CATALOG_ID` (or `{ catalogId }`). Each component lists its props (each also takes a `@path` binding), `children` (a child list, with `allowedChildren`) or `text` for components that take text, and `action` for actionable ones.

A surface or component whose catalog is that id is read without the mapping table: the component name is the Azion UI name, every property but `id`, `component`, `child`, `children`, `action` and the `@` fields is a prop, and `text` becomes the text child. Pass the same `catalogId` to `fromA2ui` when you chose your own.

## Limits

- **A static snapshot.** Bindings are read once. Two-way binding, `@checks` validation and live updates after the conversion are not supported: convert again when new messages arrive.
- **No functions** but `formatString` with path placeholders (`formatCurrency`, `formatDate`, `pluralize`, the checks and function calls inside `${}` are left out with an issue), and `openUrl` as a link. `userMessage`, `@accessibility`, `weight`, `justify`, `align`, `fit` and Text `variant` are not carried.
- **Caps.** `maxDepth` (12) and `maxNodes` (400) bound the tree; a cycle is cut where it closes; a missing id is an issue.
- **Validation is not part of the adapter.** Run `validateGenerativeTree` on the result, or let `GenerativeView` replace an invalid node with an `Alert`.
