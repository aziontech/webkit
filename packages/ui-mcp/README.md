# @aziontech/ui-mcp — the Azion UI MCP server

A [Model Context Protocol](https://modelcontextprotocol.io) server that lets an AI assistant in **any** project generate correct and performant [`@aziontech/ui`](https://github.com/aziontech/webkit) code — the right component, the right tree-shakeable import, real props, and a runnable single-file component — instead of guessing or reaching for another UI library. It ships as its own package, `@aziontech/ui-mcp` (bin `azion-ui-mcp`), so apps that install `@aziontech/ui` do not download the MCP libraries.

It reads the **installed** Azion UI `catalog.json` (the version-locked manifest of exports, per-component API, and token rules), so every answer matches the Azion UI version the project actually has. If no catalog can be resolved, tools degrade to a clear "not available" answer and the server logs one line to **stderr** (never stdout, which carries the protocol).

## Run

```bash
npx -y @aziontech/ui-mcp@^6
```

Register it with your MCP client (`npx @aziontech/ui init` does this for you):

```jsonc
// .mcp.json
{
  "mcpServers": {
    "azion-ui": { "command": "npx", "args": ["-y", "@aziontech/ui-mcp@^6"] }
  }
}
```

Requires Node ≥ 22. `@modelcontextprotocol/sdk`, `zod` and `@aziontech/ui` (for the query engine, `@aziontech/ui/catalog-queries`, and the page check, `@aziontech/ui/page-check`) are its dependencies, fetched at `npx` time. The catalog it answers from is the one installed in the project it runs in.

## Tools

Every argument is a JSON field of the tool call (`{ "name": "suggest_component", "arguments": { "need": "…" } }`). Required arguments are in bold; `surface` is always one of `app` (console and apps), `site` (the azion.com site) or `docs` (the documentation site), and console screens use `app`.

| Tool                       | Arguments                                                                                                                                                                                                               | Answer                                                                                                                                                                                                                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `search_blocks`            | **`query`** (the screen in plain words; empty lists every block), `surface`, `fragments` (boolean: `true` includes cards dropped into a page, `false` never)                                                            | Whole-screen blocks ranked by intent ("login", "account settings", "tela de login"). Start every screen here.                                                                                                                                                                                    |
| `get_block`                | **`id`** (from `search_blocks`, e.g. `view/view-table`), `variant` (a variant name, e.g. `IncorrectCredentials`), `sections` (`["guidelines"]` or `["sfc"]`)                                                            | One block: the runnable SFC, its components, skills, steps and variants (other states of the screen).                                                                                                                                                                                            |
| `list_components`          | `category` (e.g. `data`), `surface`, `cursor` (the previous answer's `nextCursor`), `limit` (1–300, default 60)                                                                                                         | Every renderable component (compact cards), optionally filtered by category.                                                                                                                                                                                                                     |
| `list_categories`          | none                                                                                                                                                                                                                    | The distinct categories in the installed catalog.                                                                                                                                                                                                                                                |
| `list_tokens`              | `category` (a token group: `primary`, `bg`, `text`, `chart`, `spacing`, `typography`, …, or one token name such as `--bg-surface`; omit for the index)                                                                  | The positive token inventory (what to use instead of hardcoding): the group index + typography classes, or a group's tokens. Every semantic token carries its light and dark value (colours) or value and breakpoints (lengths, type classes) and a one-line purpose.                            |
| `list_assets`              | `kind` (`illustrations`, `diagrams`, `brandMarks` or `icons`; omit for the index), `query` (words such as `ddos` or `delete`)                                                                                           | The names a component takes for its artwork, which live in registries and nowhere else: illustrations, diagrams, brand marks and icon classes (with keywords). Without a kind, each kind with its count and the components that use it; with a kind (and an optional `query`), every valid name. |
| `get_component`            | **`name`** (kebab-case, e.g. `button`)                                                                                                                                                                                  | Full API for one component: props, events, slots, sub-components, structure, purpose, when to use, examples and the classes allowed on its tag.                                                                                                                                                  |
| `get_import`               | **`name`** (kebab-case)                                                                                                                                                                                                 | The tree-shakeable import to prefer, plus the compound (dot-notation) alternative when one exists.                                                                                                                                                                                               |
| `search_components`        | **`query`** (free text in en, pt-BR or es, e.g. `date picker`, `botão`), `surface`                                                                                                                                      | Components matching a substring.                                                                                                                                                                                                                                                                 |
| `suggest_component`        | **`need`** (what you are building, in plain words, e.g. `a searchable paginated table`), `surface`                                                                                                                      | The best fit for a free-text need: the block first for a screen, the page section for a marketing band, else the component, with alternatives.                                                                                                                                                   |
| `get_usage_example`        | **`name`** (kebab-case)                                                                                                                                                                                                 | A runnable `<script setup>` SFC using the tree-shakeable import and real props.                                                                                                                                                                                                                  |
| `get_best_practices`       | **`name`** (kebab-case)                                                                                                                                                                                                 | The usage guidance for a component (or the general do/avoid list): composition patterns, token rules, pitfalls.                                                                                                                                                                                  |
| `validate_usage`           | `import` (e.g. `@aziontech/ui/button`), `classes` (a class string), `component` (kebab-case: the tag the classes sit on); pass at least one                                                                             | Checks an import path (published? not internal?) and a class string (token rules; with `component`, only layout utilities on its tag).                                                                                                                                                           |
| `get_generative_catalog`   | none                                                                                                                                                                                                                    | The components a model may draw in a chat (the `chat` channel): description, props JSON Schema, children and `actionable`, plus how to write a tree and one example. See the `azion-ui-generative-ui` skill.                                                                                     |
| `validate_generative_tree` | **`tree`** (a generated view: an array of `{ component, props?, children?, key?, action? }` nodes), `partial` (boolean: the tree is still streaming)                                                                    | `{ ok, issues }`: unknown components, props outside the schema, wrong children, actions on a component that takes none, and the size limits, each with a JSON path.                                                                                                                              |
| `render_ui`                | **`tree`** (a generated view, checked like `validate_generative_tree`), `title` (what the view shows; its accessible name)                                                                                              | Shows the tree to the reader as an MCP App (`ui://azion-ui/generative-view`, see [Show a generated view](#show-a-generated-view)): `structuredContent` `{ tree, title? }`. An invalid tree returns `isError` with the issues and no view.                                                        |
| `check_page`               | **`url`** (a running page, e.g. `http://localhost:5173/tokens/new`), `steps` (strings such as `type textbox "Name" "shop-api"`, `click button "Save"`, `expect text "was created"`), `width` (CSS pixels, default 1280) | Opens the page in Chromium (the project's Playwright), runs the steps by ARIA role and accessible name and returns each step's result and the page's accessibility tree. See [Check a page you built](#check-a-page-you-built).                                                                  |

### Show a generated view

`render_ui` links to the resource `ui://azion-ui/generative-view` (`text/html;profile=mcp-app`, the tool's `_meta.ui.resourceUri`), so a host that speaks [MCP Apps](https://github.com/modelcontextprotocol/ext-apps) draws the tree with Azion UI components instead of showing JSON. The resource is one self-contained HTML file (`dist/generative-view.html`, built by `pnpm --filter @aziontech/ui-mcp build` and shipped in the package): the Vue runtime, `GenerativeView`, the generative catalog's components, the theme and the icon font inline, with no network request, so it runs under the strictest MCP Apps policy and inside Azion UI's own `McpAppFrame`.

- It starts with `ui/initialize`, sends `ui/notifications/initialized`, and takes the host's `hostContext.theme` (`light` or `dark`), also from `ui/notifications/host-context-changed`.
- It draws `ui/notifications/tool-input-partial` as a streaming view, `tool-input` and the `tool-result` `structuredContent` as the final one; an `isError` result shows a warning in place of the view.
- It reports its height with `ui/notifications/size-changed` whenever it changes.
- A generated `Button`'s action becomes a `tools/call` request (`name` = the action name, `arguments` = its args); the host checks it against its allow-list and answers, and the view shows the answer's first text as a status line.

### Check a page you built

`check_page` is how an agent proves a page works, the same check `npx @aziontech/ui page` runs from a shell. It needs Playwright in the project (`npm i -D playwright && npx playwright install chromium`) and a running dev server or preview. Each call opens a fresh page at `url`, runs `steps` in order and answers `{ ok, url, title, steps: [{ step, ok, error? }], snapshot, errors }`; `snapshot` is the accessibility tree as YAML lines (`- textbox "Name": shop-api`, `- button "Save" [disabled]`), the names to use in the next steps.

| Step                                                    | Does                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `click <role> "<name>"`                                 | Clicks the first visible match.                                                 |
| `type <role> "<name>" "<text>"`                         | Replaces the field's value.                                                     |
| `press <key>`                                           | Presses a key on the focused element (`Enter`, `Escape`, `Control+S`).          |
| `press <role> "<name>" <key>`                           | Focuses the control and presses the key.                                        |
| `select <role> "<name>" "<opt>"`                        | Picks an option of a native select, or opens the control and clicks the option. |
| `open <role> "<name>"`                                  | Clicks and fails unless the control expands or an overlay appears.              |
| `close`                                                 | Presses Escape and fails unless the open dialog, menu or listbox closes.        |
| `expect <role> "<name>"`                                | Waits for the control to be visible.                                            |
| `expect text "<text>"`                                  | Waits for visible text (a substring).                                           |
| `expect no <role> "<name>"` / `expect no text "<text>"` | Waits until nothing visible matches (a filtered-out row, a closed dialog).      |
| `goto <url-or-path>`                                    | Navigates, relative to `url`.                                                   |

A name in quotes matches exactly; `/a regex/` matches a pattern. A step that cannot run stops the run and the answer still carries the tree, so a missing role or name shows up as the defect it is.

### Search

`search_blocks`, `search_components` and `suggest_component` understand English, Portuguese and Spanish: a query is matched against each block's intents and name first (an exact id or name ranks first), then against synonyms (`@aziontech/ui` `src/catalog/lexicon/synonyms.js`: "cadastro" and "crear cuenta" reach sign-up, "botão" and "botón" reach `button`), then against the summary. All three take an optional `surface` (`app`, `site`, `docs`). The fixed query set `packages/ui/test/catalog/search-queries.json` (en, pt-BR, es; expected first result and acceptable first three) runs in CI through `packages/ui/test/catalog/search-quality.test.mjs`; add a query there whenever a search answers wrong, then fix the lexicon or the intents.

### Without the MCP

The same content ships as files in `@aziontech/ui`'s `llms/` (generated by `packages/ui/scripts/build-llms.mjs`, checked by the `llms` gate): `llms.txt` links one Markdown page per block, component and foundation, each component has a JSON API next to its page (its examples are named there with the path of their shipped `.vue`), `llms-full.txt` holds every foundation, block and product (`app`) component in one file, and `llms-full-site.txt` holds the marketing and documentation site components.

What goes in the two full files (budgets in `FULL_BUDGETS`, about 2 MB and 0.7 MB; they only go down, cut the file instead of raising one): each entry carries what an agent needs to choose and use it. A component keeps its API tables, guidance, states and accessibility, but only its first example, its sub-component notes cut to their first sentence and its related names without links; its RTL, i18n and responsive notes stay on its page. A block keeps its summary's first sentence, intents and guidelines, with its building blocks and variants as names only and no code. Asset pages list names only. Text every entry would repeat (the tag-class rule, the JSON link) is stated once in the header. The per-page files under `llms/components/`, `llms/blocks/` and `llms/foundations/` stay complete.

### Answer size

Answers are compact JSON. `list_components` returns 60 cards per page with a `nextCursor` to pass back as `cursor` (`limit` changes the page size). `search_blocks` and `suggest_component` return block cards with a one-sentence summary and the first five intents; `get_block` has the detail, and `sections: ["guidelines"]` or `["sfc"]` returns one of its two heavy parts at a time.

## How it fits the adoption toolkit

This is the **GUIDE** layer: assistive, helps get usage right up front. The companion **FORCE** layer (the [Azion UI ESLint plugin](https://github.com/aziontech/webkit/blob/main/packages/ui/docs/toolkit/ESLINT_PLUGIN.md) + [Stylelint config](https://github.com/aziontech/webkit/blob/main/packages/ui/docs/toolkit/STYLELINT_CONFIG.md)) blocks incorrect usage on commit and in CI. Both read the same `catalog.json`. Wire everything in one step with `npx @aziontech/ui init`.

## License

MIT
