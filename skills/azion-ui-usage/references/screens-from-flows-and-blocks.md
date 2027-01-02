# Screens from demo flows and blocks

How to find the screen that already exists, copy it, and connect it to real data without editing the
copy. Read it at the start of every screen.

## Look for a demo flow first

A demo flow is a set of screens
wired together (onboarding, support, sign-in, the resources list to delete). Find it with the MCP
`search_demos` (`npx @aziontech/ui add flow` lists the flows, `catalog/demos.json` holds them) and
install it with `npx @aziontech/ui add flow/<name>`: its pages, block copies and glue, exactly as the
demo runs them, and its routes, joined in `src/router/flows/index.ts` (import `./flows` once in the app router and
spread it into `routes`; later flows need no new line; console pages sit inside the console shell with its 404). Take only some
of its pages with `--page <route name>`; do not delete pages by hand. Files the app already has are
kept, never overwritten without `--force`, and a block the app already has is reused where it is, so a
flow and a block never leave two copies. The flow runs on sample data until you replace it: swap
the sample imports and the demo store in the pages and glue (`src/pages`, `src/lib`) for your own
data, and leave the block copies as `add` wrote them.

## Then a block

When no flow does it, check whether the screen exists as a block:
`npx @aziontech/ui search <the screen in plain words>` ("login", "account settings", "delete
confirmation"), or the `azion-ui` MCP `search_blocks`. Read the best one with
`npx @aziontech/ui view <block-id>` (or `get_block`), then start the screen with
`npx @aziontech/ui add <block-id>` (`--variant <state>` for another state, with only the files that
state reaches): it copies the SFC
into the views directory (or beside the copy a flow brought), checks its imports, records it in `azion-ui.blocks.json` and prints the
route entry. `npx @aziontech/ui diff <block-id>` later shows what you changed against the
canonical block (`--rehash` records a reviewed upstream change, so `check` stops reporting it), and `npx @aziontech/ui remove <block-id>` (`--dry-run` first) deletes a copy you
no longer need with its `azion-ui.blocks.json` entry, then lists the imports left to remove.

Before adapting it, read the guidelines (`view`, or the `guidelines` field
`get_block` returns): when to use the screen and when another block fits better, what each building block (A,
B, C…) is for, do and don't, the copy rules and the accessibility rules. If "When not to use"
matches your case, switch to the block it names. Then change only its content, keeping to the
guidelines: pass your data through its props and handle its events; never edit its markup or
classes. Only when no block fits, compose from existing components, exactly as `get_component`
documents them. When no component fits either, stop and report the missing piece.

## Connect a block to your data

A block takes its data through props and emits its actions; it fetches nothing. `add` copies its
data files beside it (`<name>.sample.ts`, and an API adapter when the block ships one) and its parts
as kebab SFCs (`<name>-<part>.vue`). To go live,
do not rewrite the block: render it from the routed page that owns the request and pass what the
request returns (its `## Data` guidelines list the props and events):
`<TableView :resources="rows" :loading="pending" :error="message" @refresh="load" @retry="load" />`.
A data prop left out renders the sample in many blocks and the empty state in others; pass `[]` for none. Once real
data flows, pass every data prop the `## Data` table lists from the page, since one you leave out shows its empty state; the copy itself stays as
`add` wrote it. `check --strict` fails a copy that differs from the canonical block: a change the
block needs goes upstream, then `npx @aziontech/ui add <block-id> --force` copies it again.

A state variant (`--variant Empty`) is the same block with other
props, so it imports the primary instead of copying it.

A marketing band is a page section, not a block (rule
`azion-ui-sections`).
