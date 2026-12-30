# Where each page of the docs site comes from

Which file each page of [`apps/docs`](./README.md) is rendered from, and what adds one. Read it when you add or
change a page, a menu entry or a rendered source.

Nothing is copied into this app. Add a file in the package and its page appears on the next build.

The header has five areas, defined in `src/lib/areas.ts`: Brand, Foundations, Product UI,
Marketing and For AI, and then Releases, the one page of the site that belongs to no area
(`SITE_PATHS`): it is also in the menu after the areas, on the home page, in the footer of every page
and in search. Each area has its own sidebar (`src/lib/nav.ts`), in sections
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
`/logos/<file>.svg`; Rubik and Roboto Mono are open fonts and ship with the
theme; Proto Mono is a commercial font each app or designer licenses, and the Azion team gets its
files from the brand team (OD-1201-5, R3-NAV-4).

Brand (with its Content section), the two content pages of Foundations (`/foundations/messages`,
`/foundations/sample-data`) and the Marketing templates are English only and are never translated
(OD-1201-6, R3-NAV-3), like the rest of the site. The owner of Azion Design writes and approves the
Brand and Content text himself (OD-1201-4); a change to it goes to him for review.

| Page                                 | Source                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/components/<name>`                 | `packages/ui/catalog.json` (every `kind: "component"` entry, plus any `examples/*/examples.json` that names another entry), kept lean: the header (title, first sentence of the purpose, Copy for AI, "View full docs as Markdown"), the examples gallery, the API (props, events, slots, assets, schema mapping, sub-components) and States (read from the `## States` of the package page). Usage, Do / Don't, accessibility, right-to-left, i18n and the rest live only in the Markdown at `/components/<name>.md`.                                                                                                                                                                                                                                                                                           |
| Examples on that page                | `packages/ui/examples/<dir>/examples.json` and each `.vue` it lists, loaded with `import.meta.glob`: the SFC mounts live and its source is shown beside it, highlighted with Shiki at build time; alone at `/frame/example/<dir>/<file>/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Accessibility, RTL, Don't            | The `Accessibility (WCAG 2.2 AA)`, `Right-to-left` and `Constraints — DO NOT` sections of `.specs/<name>.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `/blocks/<id>`                       | `packages/ui/blocks/**/block.json`, kept lean: the header (title, the summary when it is 300 characters or less, else its opening sentence, Copy for AI, "View full docs as Markdown", the demo), `npx @aziontech/ui add <id>`, one stage for every state (`preview-stage.vue`, shared with the demo pages), the API and Related. The stage shows one state at a time, live, in an iframe at `/frame/block/<id>/<state>/`: its title, summary and Previous / Next above the preview, then the tools (code, full view, width, direction, theme, reload). The code view shows the state, the block page, its parts and its modules. The API is read from the types the block page declares (`plugins/block-api.ts`). When to use, the parts, the data and the copy live only in the Markdown at `/blocks/<id>.md`. |
| `/foundations/*`                     | Token pages read `packages/theme/dist/globals.css` (the `@theme` block and the light and dark theme blocks), `catalog.json` `tokens`, the responsive steps of `packages/theme/src/tokens/semantic/spacings.data.js` and the job table of `rules/azion-ui-tokens.md` (the Usage column); the prose comes from `packages/ui/README.md` and `rules/azion-ui-*.md`. Every table follows the [token table pattern](./README.md#token-table-pattern).                                                                                                                                                                                                                                                                                                                                                                  |
| `/foundations/icons`                 | `packages/ui/catalog/assets/icons.json`: every Azion and colored class, searchable; select one to copy its class or its SVG, or to download it as SVG or PNG in the chosen color.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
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
