# Find a component

How to look up a component, a block, a token or an artwork name in the version this project installed.
Do not guess a component name or import path. Look it up.

## With the MCP server

The server exposes tools grounded in the exact Azion UI version this project installed. Arguments are JSON fields of the call; required ones are in bold, and `surface` is `app`, `site` or `docs` (console screens: `app`):

- `search_demos`: **`query`** (the page or flow in plain words), `area` (`app`, `site` or `docs`): the demo pages with the blocks they use. Start every screen here, then `add flow/<name>`.
- `search_blocks`: **`query`** (the screen in plain words), `surface`, `fragments` (boolean). The next stop when no flow does the screen.
- `get_block`: **`id`**, `variant`, `sections` (`["guidelines"]` or `["sfc"]`), `file` (one of its `files`), `part`.
- `get_generative_catalog`: `components` (names; returns their props).
- `suggest_component`: **`need`** (what you are building, e.g. `"a ranked top list"`), `surface`; the block, section or component that fits, with alternatives.
- `search_components`: **`query`**, `surface`.
- `get_component`, `get_import`, `get_usage_example`, `get_best_practices`: **`name`** (kebab-case, e.g. `"bar-list"`).
- `list_components`: `category`, `surface`, `cursor`, `limit`; `list_categories`: none; `list_tokens`: `category` (a group such as `bg`, or one token name such as `--bg-surface`; each semantic token comes with its light and dark value and its purpose); `list_assets`: `kind`, `query`, `cursor`.
- `validate_usage`: `import`, `classes`, `component`: confirm a subpath is real and a class string is allowed.

No answer is longer than 40,000 characters. Read what it says it left out before you build: call again with `nextCursor` as `cursor`, with the next `part`, or with the `sections` in `omitted`.

## Without the MCP server

Read `node_modules/@aziontech/ui/llms/llms.txt`. It links one Markdown page per block (`llms/blocks/<id>.md`: guidelines, variants and the path of each file the block ships under `blocks/`), per component (`llms/components/<name>.md`: props, events, slots, examples, accessibility, do and don't, with the same data as JSON in `<name>.json`) and per foundation (`llms/foundations/`: tokens, color, typography, spacing, motion, i18n, RTL, devices). `llms-full.txt` is every page in one compact file (purpose, API tables, do and don't, first example; long notes cut to their first sentence), and each page holds the rest.

## From the catalog

`node_modules/@aziontech/ui/catalog.json` has an `imports` object; every key is a real published subpath (`button`, `empty-state`, `table`, ...). If a subpath is not a key there, it does not exist.

The binding of an import is the last segment of its subpath in PascalCase.

## Artwork and icon names

Take artwork and icon names from the published lists: `node_modules/@aziontech/ui/llms/foundations/` (`illustrations.md`, `diagrams.md`, `brand-marks.md`, `icons.md`) or the MCP `list_assets` (`kind`, plus a `query` such as "ddos" or "delete"). Icon classes are `az az-<name>`, and `az-color az-<name>` for a colour logo; pick one by what it stands for (`list_assets` gives each icon's group, category and meaning, and a product icon names only that product). Azion UI 6 uses only the Azion set: write `az az-check`, never the removed `pi pi-check` set (the default `@aziontech/icons` entry no longer loads it; `azion-ui migrate v6` rewrites old classes).

Never guess an illustration, diagram, figure or mark name from a file in `src/` or from the page title: an unknown illustration renders a "PLACE DESIGN ASSET" placeholder, an unknown diagram or figure draws nothing.
