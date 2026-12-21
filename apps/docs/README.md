# Azion UI docs site

`@aziontech/ui-docs` is the documentation site for `@aziontech/ui`. Every component, block and foundation page is rendered from the files in this
repository, with the code beside it. It is built with Azion UI itself (`AppHeader`, `Sidebar`,
`Menu`, `Command`, `DocPageHeader`, `DocProse`, `DocTableOfContents`, `CodeBlock`, `Table`,
`ThemeSwitcher`…), the theme from `@aziontech/theme` and the Rubik font, in light and dark, with a
right-to-left toggle and a language switch (English, Português, Español) through `ConfigProvider`.

```bash
pnpm dev:docs       # Vite dev server
pnpm build:docs     # static build into apps/docs/dist (one HTML file per route)
pnpm preview:docs   # serve apps/docs/dist on http://localhost:4173
pnpm test:docs:smoke     # Playwright over every built route + axe on a sample
pnpm lint:docs
```

## Where each page comes from

Nothing is copied into this app. Add a file in the package and its page appears on the next build.

The header has five areas, defined in `src/lib/areas.ts`: Brand, Foundations, Product UI,
Marketing and For AI. Each area has its own sidebar (`src/lib/nav.ts`), in sections
(`AREA_SECTIONS`): Brand lists the visual brand, then a Content section (voice and tone,
messaging, writing style, interface text); Marketing has no overview and opens on Building a
website, with three sections: Website (the website pages and the docs-site pieces), Assets (one
page per asset kind; Product visuals and Scenes open a level of their own) and Azion Kit (slide
decks, documents, spreadsheets, social, events, logos).
Component, block and pattern addresses never move; an address that moved forwards from its old
one (`MOVED` in `src/lib/areas.ts`): the client router redirects it, and the build writes a static
page at the old address that forwards with
`location.replace` and a meta refresh (`redirectPages()` in `plugins/docs-plugin.ts`). The retired
`/content/*`, `/website/*` and `/templates/*` addresses all forward this way.

Every page the areas plan lists already has its final address, title and sidebar place
(`AREA_MENUS` in `src/lib/areas.ts`, the order of each area's sidebar). A page whose writing is
still to come is listed in `PLANNED_PAGES`: it renders `src/pages/planned-page.vue` (title,
summary and breadcrumb from the `planned` strings) around a body file of its
own, `src/pages/planned/<area>-<page>.vue`, which today holds one paragraph on what the page will
hold and a Coming soon state (`planned-notice.vue`, an `EmptyState`). To write the page, replace
that body file; the route, sidebar and strings stay. A page still being written is not in site
search, llms, the catalog or the MCP until it has content. The Marketing templates
`/marketing/slides`, `/documents` and `/spreadsheets` are written models (`OFFICE_TEMPLATES`, sources in
`content/templates/`, TPL-1): every value of the deck, document and workbook masters, a "Spec for agents"
block and the `azion-office-templates` agent skill. They are for the Azion team (`team: true`): `noindex,
nofollow`, out of site search and out of the public `/llms.txt` (`TEAM_CONTENT_GROUPS`), until the Azion SSO
gate (JumpCloud, as in the intranet) protects them and their `/templates/<page>.md` Markdown (TPL-2).
`/marketing/social` and `/events` (`team: true` in `PLANNED_PAGES`) still say "Coming soon, for the Azion
team" and hold no files. Templates are protected by Azion SSO only, for the Azion team (owner decision
OD-1201-3): no other sign-in and no guest or agency access.

A demo flow with a content file (`apps/demos/flows/<flow>.md`) has a page at `/product-ui/demos/<flow>`
(`src/pages/demo-page.vue`, routes from `plugins/demo-flows.ts`), its Markdown at the same address plus
`.md`, and a row in the sidebar; the index at `/product-ui/demos` lists every flow. Both read
`catalog/demos.json`, so a new content file needs no docs code.

The Brand and Content pages that have content are written in Markdown under `content/` (one file
per page, its `page:` front matter names the address; see `content/README.md`) and rendered by the
same pipeline as the rules and skills, so Do / Don't cards, code and links work. A page that is
only that file is an `AREA_PAGES` entry (`SOURCE_PAGES` in `src/lib/areas.ts`): it renders
`area-doc-page.vue`, takes its title and summary from the `planned` strings of the English
catalog, is in site search, and its Markdown is served at `/<brand|content>/<page>.md` (the
"View as Markdown" action and the page's `<link rel="alternate" type="text/markdown">`; written into
`dist/` by `docs-plugin.ts` from `siteMarkdownPaths()` in `plugins/llms-pages.ts`). The npm package never reads
`apps/`, and the text changes, so these pages never ship in the npm package (owner decision
OD-1201-7): the site's own `/llms.txt` lists them in a "Brand and content" section
(`brandContentLlms()` in `plugins/llms-pages.ts`), and the package's `llms.txt`, the MCP server and the
For AI page send agents to that live address. A page with its own drawings (`/brand`,
`/brand/voice-and-tone`, `/brand/logo`, `/brand/illustration`, `/foundations/icons`) renders its file below them
with `source-doc.vue` (`PAGE_SOURCES`). `/brand/color` also draws the brand palette from
`@aziontech/theme/brand-palette` as swatches, with the contrast ratio of each checked pairing
(`brand-palette.vue`). The logo files in `content/brand/logo-files/` are public, served at
`/logos/<file>.svg`; the brand fonts are public only where their license allows (Rubik and Roboto
Mono ship with the theme); the Proto Mono files are licensed and not public, so the Azion team
gets them from the brand team (OD-1201-5, R3-NAV-4).

Brand (with its Content section), the two content pages of Foundations (`/foundations/messages`,
`/foundations/sample-data`) and the Marketing templates are English only and are never translated
(OD-1201-6, R3-NAV-3), like the rest of the site. The owner of Azion Design writes and approves the
Brand and Content text himself (OD-1201-4); a change to it goes to him for review.

| Page                                 | Source                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/components/<name>`                 | `packages/ui/catalog.json` (every `kind: "component"` entry, plus any `examples/*/examples.json` that names another entry), kept lean: the header (title, first sentence of the purpose, Copy for AI, "View full docs as Markdown"), the examples gallery, the API (props, events, slots, assets, schema mapping, sub-components) and States (read from the `## States` of the package page). Usage, Do / Don't, accessibility, right-to-left, i18n and the rest live only in the Markdown at `/components/<name>.md`.                                                                                                                                                                                                                                                                                           |
| Examples on that page                | `packages/ui/examples/<dir>/examples.json` and each `.vue` it lists, loaded with `import.meta.glob`: the SFC mounts live and its source is shown beside it, highlighted with Shiki at build time; alone at `/frame/example/<dir>/<file>/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Accessibility, RTL, Don't            | The `Accessibility (WCAG 2.1 AA)`, `Right-to-left` and `Constraints — DO NOT` sections of `.specs/<name>.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `/blocks/<id>`                       | `packages/ui/blocks/**/block.json`, kept lean: the header (title, the summary when it is 300 characters or less, else its opening sentence, Copy for AI, "View full docs as Markdown", the demo), `npx @aziontech/ui add <id>`, one stage for every state (`preview-stage.vue`, shared with the demo pages), the API and Related. The stage shows one state at a time, live, in an iframe at `/frame/block/<id>/<state>/`: its title, summary and Previous / Next above the preview, then the tools (code, full view, width, direction, theme, reload). The code view shows the state, the block page, its parts and its modules. The API is read from the types the block page declares (`plugins/block-api.ts`). When to use, the parts, the data and the copy live only in the Markdown at `/blocks/<id>.md`. |
| `/foundations/*`                     | Token pages read `packages/theme/dist/globals.css` (the `@theme` block and the light and dark theme blocks), `catalog.json` `tokens`, the responsive steps of `packages/theme/src/tokens/semantic/spacings.data.js` and the job table of `rules/azion-ui-tokens.md` (the Usage column); the prose comes from `packages/ui/README.md` and `rules/azion-ui-*.md`. Every table follows the token table pattern below.                                                                                                                                                                                                                                                                                                                                                                                               |
| `/foundations/icons`                 | `packages/ui/catalog/assets/icons.json`: every Azion and colored class, searchable, copied on select.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `/components`                        | Every Product UI component (website pieces are under `/marketing/*`) grouped by category, each card rendering its first example live (loaded when it scrolls into view) with its name linking to its page.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/brand/logo`, `/brand/illustration` | The `Brand` lockups, and every name in `packages/ui/catalog/assets/illustrations.json` drawn with `Illustration`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `/patterns/<slug>`                   | `skills/<skill>/SKILL.md` of each entry in `skills/patterns.json`; its reference files are cards under "Reference files".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `/patterns/<slug>/<reference>`       | A reference file the entry lists under `references` (`skills/<skill>/references/<reference>.md`), after its pattern in the sidebar, the Patterns index and search; `test/content.test.ts` fails a reference file the list misses (F12-SR-1).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `/brand/interface-text`              | Interface text (`skills/azion-ui-microcopy`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `/foundations/sample-data`           | Sample data (`rules/azion-ui-example-data.md`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `/product-ui`, `/marketing/*`        | Get started (`packages/ui/README.md`); Building a website (`skills/azion-ui-site-pages`), website rules (`rules/azion-ui-site-pages.md`) and the website sections, website elements, website frame and docs-site pieces, listed from the catalog.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Marketing templates                  | Team-only notices (no files, `noindex`), kept out of search, Markdown views and llms.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Search (⌘K / Ctrl+K)                 | A client-side index of every page (title and summary), grouped by area, served by Azion UI's `Command`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Copy for AI                          | Copies the page's Markdown twin (`/components/<name>.md`, `/blocks/<id>.md`); when it cannot be fetched, builds Markdown from the page data (summary, import, API tables, every example's source).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

The data side is a Vite plugin, `plugins/docs-plugin.ts`:

- `virtual:docs-index` — the slim list used by navigation, index pages and search.
- `virtual:docs-component-loaders` / `virtual:docs-component:<name>` — one lazy chunk per component
  with the catalog entry and the States and Schema mapping sections of its package page.
- `virtual:docs-tokens` — the token groups parsed from the theme.
- `virtual:docs-assets` — the icon classes and illustration names from `packages/ui/catalog/assets/`.
- `virtual:docs-areas` — the names of the website components, so the header knows a component
  page's area without loading the whole index.
- `?highlight` — any file imported with it becomes `{ code, html }` (Shiki,
  `github-light-high-contrast` and `github-dark-high-contrast` through CSS variables, so the theme switch needs no re-highlighting).
- `?markdown` — any Markdown file becomes `{ title, parts }` (markdown-it + Shiki); a part is
  prose HTML or a Do / Don't pair (see below).

A router guard (`src/lib/data.ts`, `preloadRoute`) loads the chunks a route needs before it
renders, so server rendering and hydration see the same data.

Examples and blocks import every image they show from `@aziontech/ui/assets/<file>`. The one
folder of media the docs site serves itself is `public/thumbnails/`. In `public/thumbnails/blocks/`, the `/blocks` cards show a
384×240 WebP of each block's primary state in light and dark, cut from its visual baseline
(`apps/visual/baselines/blocks/<id>/*--<theme>-1280.png`); a drawer or dialog block whose primary
state is its closed trigger has a `<state>-open--<theme>-1280.png` shot with the overlay open
(`OPEN_OVERLAY` in `apps/visual/tests/blocks.spec.ts`), and the thumbnail is cut from that. After a block is added or its baselines are
regenerated, run `pnpm --filter @aziontech/ui-docs generate:block-thumbnails` and commit the files;
`test/block-thumbnails.test.ts` fails when a block has none. Pass `-- --only <id>[,<id>]` to cut
only those blocks (`--only create/create-hub,view/view-table`). The script leaves a file as it is
when the new WebP decodes to the same pixels (each channel within 12 of the old one), so a run
rewrites only the thumbnails whose picture changed; `--force` writes every file.

In `public/thumbnails/states/` there is a 768×480 WebP of every block state after the first, in light
and dark. No page shows them since the stage draws each state live (decision BB-22). Build the docs, then run `pnpm --filter @aziontech/ui-docs generate:state-pictures`:
it opens each state's frame in the built site at 1280×800 and takes about six minutes for every
block. `-- --only <id>[,<id>]` limits it to those blocks, `-- --check` lists a missing picture or one
whose state is gone, and `--force` writes every file. Pictures are left to right.

The site mirrors the package `llms/` tree at its root, with no `/llms/` prefix (decision D5):
`/components/<name>.md` and `.json`, `/blocks/<group>/<id>.md`, `/foundations/<slug>.md`,
`/composables/<name>.md`, `/llms.txt`, `/llms-full.txt`, `/llms-full-site.txt` and `/catalog.json`
(the `../catalog.json` of the package `llms.txt`), plus the site-only `/brand/<page>.md`,
`/content/<page>.md` and `/templates/<page>.md`, and the shipped `/skills/` and `/rules/`. Because
the layout is the package's, every relative link in the package Markdown resolves on the site
unchanged. Component and block pages are served with their example code inline
(`plugins/llms-pages.ts`), and the root `/llms.txt` adds the "Brand and content" section. Each
HTML page with a twin links it with `<link rel="alternate" type="text/markdown">`. `check:dist`
fails the build on any link in a `.md` or `.txt` of `dist/` that does not resolve to a file, a
prerendered page or a known single-page route (`scripts/lib/markdown-links.mjs`, D7), and
`test/markdown-links.test.ts` checks the same over the tree the site serves.

## The docs site as a consumer

The docs site uses Azion UI the way an app does (decision R4-OD-4, the proposal
`packages/ui/docs/reviews/docs-as-consumer-proposal.md`). It finds `@aziontech/ui` and
`@aziontech/theme` from their installed `package.json` (`plugins/paths.ts`), imports only their
public exports, and reads only the files a package ships (its `files` list). The few files that
live outside a package are named in one list, `REPO_CONTENT`: `.specs/`, `skills/`, `rules/`,
`contributing/docs/BUILD_GUIDE.md`, the Proto Mono font and the demos build; the review proposals
(`docs/reviews/`, never shipped) are the one unshipped package folder it reads.

- `virtual:docs-markdown-loaders` — the lazy loader of every Markdown page, built from the same
  list as the pages.
- `virtual:docs-logo-files` — the client, investor and partner logo files (`clients/`, `investors/`, `partners/`), from the `./assets/*` exports of
  `@aziontech/ui`.
- The `.md` pages at the site root with the code inline are rebuilt from the shipped `llms/` pages.

`test/consumer-boundary.test.ts` (`pnpm test:docs`) fails a `packages/` path, a relative path out
of the app that is not on the list, a package file read by a path the package does not ship, and an
`@aziontech/*` import the package does not export. `src/`, `plugins/` and `vite.config.ts` run the
strict ESLint preset of `@aziontech/ui/eslint-plugin`; `eslint.config.js` lists the files that still
break a rule that would move pixels (`no-style-override`, `no-unowned-element`,
`require-tag-severity`). `test/lint-pending.test.ts` holds each listed file to its count of
findings today: a new file or a new finding fails, and so does a listed file that no longer breaks
its rule, so the list only shrinks.

`npx @aziontech/ui doctor` in `apps/docs` passes except where the site differs from an app on
purpose:

| Check                  | Why the docs site differs                                                                                                                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| blocks file            | The site renders every block as it is in the package and copies none, so it has no `azion-ui.blocks.json`.                                                                                                |
| `azion-ui.css` @source | The site has no `src/azion-ui.css`. It has one stylesheet, `src/styles/main.css` with `utilities.css`, which registers the package; blocks and examples come from the generated `.build/css/content.css`. |
| theme import           | `src/main.ts` imports `@aziontech/theme` and its fonts itself, beside `src/styles/main.css`; there is no `src/azion-ui.css` to hold them.                                                                 |
| styles import          | Same reason: `src/main.ts` imports `src/styles/main.css`, not `./azion-ui.css`.                                                                                                                           |
| typescript             | `typescript` comes in as the peer of `vue-tsc`; listing it in `devDependencies` changes the lockfile, so it waits for the next dependency change.                                                         |

`npx @aziontech/ui sync --check` has nothing to sync: the repository holds the agent bundle sources.

`npx @aziontech/ui init --dry-run` still plans writes, each one a deviation above or a fact of the
monorepo:

- **Lint and hook dependencies** (`eslint`, `stylelint`, their parsers, `husky`): the repository
  root installs them for every workspace.
- **`src/azion-ui.css`, `src/azion-ui.sources.css`, the `azionUi()` Vite plugin and the
  `src/main.ts` style import**: the site's own stylesheet (the `azion-ui.css` row above).
- **The `AGENTS.md` block and the `.agents/` copies**: the repository root holds their sources and
  its own `AGENTS.md`, the contributors' door.
- **`typescript`**: the row above.

## Token table pattern

Every table on a foundation page is `src/components/tokens/token-table.vue`. A new foundation
page reuses it; it never builds its own table. It composes `Table` by hand (not `DataTable`),
because tokens that share a usage sit under a full-width group row, and `DataTable` has no group
rows. Below a 36rem container the header row is visually hidden and each row wraps: the sample
and the token share the first line, the value (and the usage) take their own line.

| Column           | Shows                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sample           | `token-sample.vue`, picked with `sample`: a 32px square for `swatch`, `radius`, `ease`; a tile for `shadow`; a bar for `bar` and `duration`; text for `type`, `font`, `weight`. `ease` and `animation` add `motion-sample.vue`, a Play button that runs the curve or replays the `animate-*` class; under reduced motion it shows a note instead. `none` drops the column. A color with a dark value shows its light and dark swatch side by side. |
| Token · Tailwind | The token, and under it the Tailwind class from `tailwindClass()` in `src/lib/tokens.ts`. Both are `CopyText`: the only things that copy.                                                                                                                                                                                                                                                                                                          |
| Value            | The value; a color shows its light and dark values together; a responsive token lists every step and tags the one live at this width.                                                                                                                                                                                                                                                                                                              |
| Usage            | Only when a token has a usage no other token in the table shares. Nothing is ever repeated: a usage every token shares goes once in the table header (`usage`); a usage two or more tokens share becomes a group row (the job and "Used by") above those tokens, which leave the Usage cell empty (`usageGroups()` in `src/lib/tokens.ts`). A token with no usage shows nothing.                                                                   |

- One table per group, with its own `title` (and `description`) above it; `heading-level` is `2`
  for a page section and `3` (the default) for a group inside one.
- Order rows by magnitude, largest first for type (`typeGroups()`), smallest first for scales, never
  alphabetically.
- Samples use real content: amounts for `text-amount-*`, numbers for `text-big-number-*`, a
  paragraph for body styles, a heading for headings, code for `*-code-*`.

## Do and Don't

Every pair of guidance on the site renders through one structure,
`src/components/do-dont.vue` (owner decision B28): two `Card`s side by side from `md`, the Do
column first (and on top when they stack on a phone), labelled with the check and the cross, the
same height. Never lay out a pair by hand in a page or in Markdown; write it in one of these shapes
and the content pipeline (`plugins/content.ts`, `markdownParts`) builds the pair.

**One vocabulary.** A pair is labelled **Do** and **Don't**, the words Carbon, Atlassian, Polaris
and Material use. A guidance list and a code example take the same two words; there is no
Correct / Wrong, Good / Bad, Do not, Never, Avoid or Recommended pair. The one other pair is the
usage section, **When to use** / **When not to use**, which carries no check or cross.

| Where                                                                            | Write                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A rule, skill or README rendered as a foundation page; a block's `guidelines.md` | Two **adjacent** headings of the same level: `## Do` then `## Don't`, or `## When to use` then `## When not to use`. Nothing between them.                                                                                                     |
| A code example inside a rule                                                     | `## Example`, then `### Do` and `### Don't`, each holding one fenced block. A single sample with no counter-example is `## Example` alone.                                                                                                     |
| One example inside a list                                                        | A list whose items start with a bold label: `- **Do:** …` and `- **Don't:** …`. Other items of that list stay as a list above the pair.                                                                                                        |
| A component spec (`.specs/<name>.md`)                                            | `## Best practices` bullets fill the Do column; a bullet that starts with `**Don't**` (or `**Never**`, `**Avoid**`) moves to the Don't column. The spec's `## Constraints — DO NOT` block is written for agents and never renders on the page. |

Each card follows the common Do/Don't pattern (Polaris, Atlassian, Primer, Carbon): a coloured top
edge, the label with its check or cross icon in the header, then the example. The colors are the
documented status marks on a surface (`rules/azion-ui-tokens.md` § Contrast): the edge and the icon
are `--success-mark` for Do and `--danger-mark` for Don't, which pass WCAG 2.1 (at least 4.4:1 on
the surfaces) and APCA Lc 45 for an icon in light and dark. Never color the icon with
`--success-foreground` / `--danger-foreground`: those are the text on the pale status fill, near
black in light, and read as no color on a card. The label and the text stay `--text-default`. A
column that is only a fenced code block shows it flush, as the card's example area, with no second
frame inside the card; a column with text keeps the padded body and a normal code block. Code
inside a pair is an ordinary fenced block: write it as you would anywhere else, with no wrapper and
no comment above it.

**HTML comments never print.** Markdown on the site is rendered with raw HTML off, and the pipeline
drops every HTML comment (`<!-- … -->`) outside code: a paragraph that is only comments, a comment
inside a sentence and one that runs over several lines (`dropHtmlComments` in
`plugins/content.ts`). A comment inside a code span or a fenced block stays, because it is the
sample. Do not add tool comments above code fences: Oxfmt leaves code inside Markdown fences
alone (`embeddedLanguageFormatting: "off"` for `*.md` in
[`.oxfmtrc.json`](../../.oxfmtrc.json)), so no `prettier-ignore` is needed.

**No task lists.** The docs are read, not ticked: a page the site renders has no `- [ ]` list. A
checklist is a plain list or numbered steps under a heading such as `## How to check it works`. If
one slips in, the renderer drops the `[ ]` marker and shows a plain bullet, never a checkbox. Agent
skills the site does not render may keep their checklists.

A block page reads three sections of its `guidelines.md` by name: `## Data` (a description the types
leave out), `## States` (the notes under the cards) and `## Related` (the links). They must keep those
headings.

**Say it once.** A page never shows the same text twice. The header sentence is the first
sentence of the source, and the body goes on after it: a component page shows the first sentence
of its `purpose` in the header (the rest is in its Markdown), and a block page shows its `block.json`
summary, or the opening sentence when it is over 300 characters (`blockLead` in
`plugins/block-doc.ts`). So open the purpose or the summary with the one sentence that says what the piece is, and
do not restate it in the next one. A source the site renders has no heading or paragraph twice,
an example is never named like an API heading (`Props`, `Events`, `Slots`), and the sidebar links
each page once.

How it is checked:

- `pnpm --filter @aziontech/ui check:docs-markdown` (the `docs-markdown` gate and the `toolkit`
  CI job; engine `packages/ui/scripts/lib/docs-markdown.mjs`) fails a pair heading or list
  label other than Do / Don't in `rules/`, `skills/`, `.specs/` and every block `guidelines.md`,
  and a task list in a page the site renders.
- `pnpm test:docs` (`test/content.test.ts`, same gate and job) proves the pipeline drops comments,
  renders task lists as plain lists and pairs only Do / Don't, and fails a repeated heading or
  paragraph in a rendered source, a header sentence repeated in the body, an example named like
  an API heading and a page linked twice from the sidebar.
- The visual suite checks the result on every page (`apps/visual/tests/do-dont.spec.ts`): at
  1280 px each pair sits in two columns of equal height, at 390 px the Do column comes first, a
  pair label outside the structure fails, and in light and dark the label, the icon, the text and
  the code in each card meet WCAG 2.1 contrast against the card.
- The theme test `packages/theme/test/apca-contrast.test.mjs` holds `--success-mark` and
  `--danger-mark` to the icon target on every surface.

## Build and deploy

`pnpm build:docs` runs `scripts/build.mjs`. It builds the client bundle and the server bundle at the
same time, then worker threads render every route of `plugins/routes.ts` to
`dist/<route>/index.html`. The output is plain static files, the same bytes for the same sources.
Tailwind compiles through the stock `@tailwindcss/vite` plugin, one shared stylesheet.

Run `pnpm build:demos:docs` first: the docs build copies that output into `dist/demos`, and the demo
pages under `/product-ui/demos` show it in their stage. Without it, those pages load a missing
`/demos/…` address and the smoke test fails.

The build sizes itself to the machine's memory (the container limit, or the total memory): each
bundle gets 80% of it split between the two, between 3 and 6 GB of heap, and a host with less than
7.5 GB builds the two bundles one after the other instead of side by side. The render workers are
capped at one per 768 MB. The first line of the build log says which it chose.

- **A page holds text, a component holds its look.** The HTML of a page has its titles, text, tables
  and links. Controls (buttons, menus, copy buttons, live examples) mount in the browser from
  `interactive-only.vue`, so a change to a component changes JavaScript and CSS files and no page.
- **Two pages serve every preview**: `frame/example/index.html` and `frame/block/index.html` read the
  address and load the example or the block. A host rewrites every path under `/frame/example/` and
  `/frame/block/` to them, as `scripts/serve.mjs` and `azion.config.cjs` do.
- The build writes `first-paint.css`: the rules of `docs.css` the prerendered pages can match. A page
  links it, and `src/lib/full-sheet.ts` swaps in `docs.css` after the first paint, before the app mounts.
- `docs.js`, `docs.css` and `first-paint.css` keep their names and need a short cache; every file under `/_app/` has a
  hash in its name and can be cached for a year.
- The site is in English only. `LanguageSelect`, `ConfigProvider`, the Languages page and `?lang=` on
  a preview still show Portuguese and Spanish. `check:dist` fails on a link to `/pt-BR` or `/es`.
- Any static host works. Serve `/<route>/` from `/<route>/index.html` (the default on most hosts) and
  `404/index.html` for unknown paths.
- Send the security headers `scripts/serve.mjs` sends: `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, and on each HTML page a
  `Content-Security-Policy` of `frame-ancestors 'self'; object-src 'none'; base-uri 'self';
  script-src 'self'` plus the `sha256` hash of each inline script the page carries, and
  `worker-src 'self' blob:` (`pagePolicy()` computes it from the page).
- The site expects to live at the domain root. To serve it under a path, set Vite's `base` in
  `vite.config.ts`.
- Serve it compressed (brotli or gzip) over HTTP/2, as every CDN does by default (Azion's Edge
  Application included). `scripts/serve.mjs` does the same: it compresses every text file, and
  with `TLS_KEY` and `TLS_CERT` set it speaks HTTP/2.
- Links to repository files point at `main`; set `DOCS_SOURCE_REF` (a branch or commit) at build
  time to point them at another ref. CI builds with the pull request's head commit.
- The review proposals under `/proposal/` (`packages/ui/docs/reviews/*.html`) are served by the dev
  server and left out of the build; set `DOCS_PROPOSALS=1` at build time to ship them, as a
  review host does.

### Deploy

`pnpm deploy:docs` (`scripts/deploy.mjs`) publishes `dist` to Azion. Each deploy is a **version** with
a storage folder of its own, named after the major of `@aziontech/ui` and the time
(`v6-20270102030405`):

1. Compare `dist` with the list of files of the version before (`versions/<id>.json` in the bucket).
2. Upload the files that changed, and have storage copy the rest into the new folder. The hashed
   `/_app/` files of the version before are copied too, so a tab opened before the deploy still works.
3. Check that the folder is complete and write its list of files.
4. Switch the site to the new folder with `azion build` and `azion deploy --skip-build`.
5. Remove the versions past the ten newest of each major.

A deploy that fails before step 4 leaves the site as it was. Readers only ever see the live version.

Step 4 writes the live folder into `azion.config.cjs` and `azion/azion.json`, and the CLI writes the
new release ids into `azion/azion.json`. Commit both files after a deploy, so the repository names the
version that is live and the next deploy or rollback starts from it. `azion/azion.json` keeps
`"rotate-prefix": false`: the script names the folder, and with `true` the CLI would replace that name
with a timestamp of its own. The script stops when it is not `false`.

A deploy starts only when it can be traced to one commit. `deploy.mjs` stops when the two deploy
files have changes nobody committed (the deploy before was not recorded), when the working tree has
changes, when `HEAD` is not `origin/feat/webkit-ai-ready` (the site serves only that branch), or when
`dist` was not built from `HEAD` on a clean tree: `pnpm build:docs` writes a build stamp
(`node_modules/.cache/docs-build.json`) only when the build is within its time budgets
(`scripts/build-budgets.json`). A rollback (`--activate`) also needs the deploy files committed. The
deploy reports its time against its budget and ends by reminding you to commit the two files.

| Command                                   | What it does                                            |
| ----------------------------------------- | ------------------------------------------------------- |
| `node scripts/deploy.mjs --dry-run`       | Says what a deploy would upload and changes nothing.    |
| `node scripts/deploy.mjs --list`          | Lists the versions in storage, newest first.            |
| `node scripts/deploy.mjs --activate <id>` | Switches to a version already in storage: the rollback. |

A deploy and a rollback need **Azion CLI 4.28.0 or newer**: an older one (4.26.2) fails at step 4 with
"Azion configuration not found". The script checks `azion --version` first and stops, with nothing
uploaded, when the CLI is older or missing.

The script needs an Azion login: the Azion CLI's own (`azion login`) or `AZION_PERSONAL_TOKEN`. It
creates a storage key that lives for 60 minutes and deletes it at the end, so no storage key is kept
anywhere. Each storage request may take up to 300 seconds (the version record is over 1 MB, and
storage can be slow from some networks); `DOCS_DEPLOY_TIMEOUT_SECONDS` changes it.
`test/deploy.test.ts` runs it against a storage server in memory.

## Performance and external links

`pnpm --filter @aziontech/ui-docs run check:lighthouse` (after `pnpm build:docs` and
`pnpm build:demos`) serves both sites compressed over HTTP/2 and runs Lighthouse 12.8.2 three
times on the docs home, `/components/button`, `/foundations/color` (mobile profile), the demos
`/resources`, `/components/data-table` and the dashboard-analytics block frame (desktop profile),
and one example frame (mobile profile). The median must have LCP at most 2.5 s, CLS at most 0.1 and TBT at most
200 ms, and the accessibility score must be 100. On the four docs pages each run also measures the
interaction delay (INP), which Lighthouse's navigation mode cannot: Playwright loads the page with the
same profile and CPU slowdown, opens the search with a click, types `table` and closes it with
`Escape`, and the slowest interaction the browser's Event Timing API reports (the page's INP for
those three) must be at most 200 ms, the "good" threshold of Core Web Vitals; a failing node counts only when no entry of
`packages/ui/src/test/a11y-accepted.json` covers its rule, theme and selector.
The mobile profile's CPU slowdown is calibrated to the machine: 4x on a machine whose Lighthouse
`benchmarkIndex` is 4200 (the CI runner the budget was set on), scaled by the measured index on
any other, so a slower runner emulates the same phone instead of a slower one. The desktop profile
runs unthrottled, so on a runner slower than 4200 its TBT and INP are scaled back to that machine:
INP is divided by `4200 / benchmarkIndex`, and TBT counts each long task divided by the same
factor before its 50 ms threshold (on a 4200 machine both are Lighthouse's own numbers).
`LIGHTHOUSE_OUT=<dir>` keeps the reports.

`pnpm --filter @aziontech/ui-docs run check:external-links` runs `lychee` over the built
pages: `lychee.toml` for every external link, `lychee-bot-blocked.toml` for the hosts that block
automated clients, where a 403 or 429 is accepted. It needs the network. Without `lychee` 0.24.2 on
`PATH` it downloads that release once into `node_modules/.cache/lychee` and checks its SHA-256, the
same binary CI runs (`scripts/lib/lychee.mjs`; Linux x64 only, elsewhere install it yourself).
When it can neither find nor download `lychee` outside CI (no network, another platform), it checks
the source links, says why it skipped the external ones and exits 0; in CI (`CI` set) it fails.

A route change inside the docs cross-fades the page with a view transition
(`src/lib/route-view-transition.ts`, 150 ms, `ease-productive-entrance`), except on the first load,
on a hash change within one page, in the example and block frames, under
`prefers-reduced-motion: reduce` and in a browser without `document.startViewTransition`.

`index.html` carries speculation rules: the browser prefetches a same-origin page once the reader
hovers its link (`moderate`), skipping example and block frames (`/frame/`), static files and
folders (`/docs/`, `/media/`, `/logos/`, any path with an extension), downloads, links
that open a new tab and `rel="nofollow"`. A click inside the docs is a client-side route change, so
the prefetch serves the navigations that load a whole document: a link opened in a new tab, a
reload, and the demos app under `/demos`. `scripts/serve.mjs` hashes the rules like any inline
script.

The page starts the app after its first paint (`src/boot.ts`), loads each component's examples,
each block's files and the non-English messages only on the route that needs them, and hydrates
the side navigation, the header navigation and the lower parts of a component page when the
browser is idle.

## Smoke test

`pnpm test:docs:smoke` serves `dist/`, opens every route in Chromium (Playwright), fails on any console
error, uncaught exception or same-origin request that answers 4xx/5xx, and runs axe (WCAG 2.1 A and
AA) on the index pages and one route in every eight (`SMOKE_AXE_EVERY`), in dark and light, with
transitions off. A violation inside a live example or block frame whose rule
`packages/ui/src/test/a11y-known.json` already lists for that source file is counted as known
Azion UI debt instead of failing (the list only shrinks, so these expire as Azion UI fixes them);
the same goes for a finding of an Azion UI component used anywhere
(`COMPONENT_KNOWN` in `scripts/test-smoke.mjs`: `Table`, `NavigationMenu`) while `a11y-known.json` still
lists it for that component's example. Everything else fails. `SMOKE_ONLY=/blocks` limits it to matching routes. It needs a Playwright Chromium; in this repository's container:

```bash
docker run --rm --ipc=host -v "$PWD":/w -w /w/apps/docs mcr.microsoft.com/playwright:v1.66.0-noble node scripts/test-smoke.mjs
```
