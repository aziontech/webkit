# Generative View examples

> Every example of [Generative View](../generative-view.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it to draw a tree of components a model wrote. A tree for acme-store: a StatTileGroup with three StatTiles and a KeyValueList of a workload's details, drawn with the real components and named with ariaLabel.

File: `examples/generative-view/default.vue`

## States

### Streaming

Use `streaming` while the tree is still arriving: the first tiles are drawn, while a list item missing its required label and a cut-off last node hold placeholders.

File: `examples/generative-view/streaming.vue`

### Invalid

Use it to see what the reader gets when a model writes a bad node. A valid tile beside a tile whose value has the wrong type and a component the catalog does not list; each bad node becomes a small notice and the rest of the view still draws.

File: `examples/generative-view/invalid.vue`

### With media

Use it when a model's tree points at images or files on other hosts. A FilePreview from a path on this site and an ImageGallery from two other hosts: each is held behind an info notice that names its hosts until the reader selects Load media.

File: `examples/generative-view/with-media.vue`

## Behavior

### Actions

Use it when the tree holds buttons that ask the app to act. Button nodes carry actions; the page checks each action name against its allow-list, runs the known one, ignores the unknown one and shows what ran.

File: `examples/generative-view/actions.vue`

### With catalog

Use `catalog` to narrow what a model may draw for one task. A catalog narrowed to StatTileGroup, StatTile and Button: the tiles draw, and the Chart the model also wrote becomes a notice because this catalog does not list it.

File: `examples/generative-view/with-catalog.vue`
