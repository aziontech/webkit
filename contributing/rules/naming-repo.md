---
paths:
  - 'packages/ui/package.json'
  - 'packages/ui/blocks/**/block.json'
  - 'packages/icons/src/icons.json'
  - 'packages/ui/scripts/lib/naming-rules.mjs'
  - 'packages/ui/src/eslint-plugin/rules/*.js'
  - '.github/workflows/*.yml'
---

# Rule: naming the repository — folders, icons, files, scripts, tools, website pieces and groups

Part of [`naming.md`](./naming.md), which holds the rule, how it is checked and the prohibitions. The
section numbers are those of the whole standard, so `§ 17` means the same section everywhere.
Read this file before you name a category folder, an icon, a file, a script, a CLI command, an MCP tool,
a lint rule, a skill, a hook, a workflow, a website component or anything shown under a group.

## 12. Category folders

Singular, from a closed list: `action`, `ai`, `chart`, `code`, `content`, `data`,
`docs`, `feedback`, `input`, `layout`, `marketing`, `navigation`, `overlay`,
`section`. `utils` and `provider` dissolve (spinner → `feedback`, config-provider →
`layout`). The category never appears in an export key or a test id.

| ✅ | ❌ |
| --- | --- |
| `src/components/action/button/` | `src/components/actions/button/` |
| `"./button"` | `"./action/button"` |

## 17. Icons

The class is `az az-<name>`; the colour set is `az-color az-<name>` (owner, 2026-11-17: `ai` read as
"artificial intelligence", so the base class is `az`). Names come from the icons package
(`packages/icons/src/svg-raw/az`, colour set `az-color`, documented one by one in
`packages/icons/src/icons.json`): interface glyphs are Lucide-style words, an Azion product icon
is the product's name as Azion UI spells it (`functions`, `sql-database`; `edge-` only for Edge DNS,
Edge Pulse and the Orchestrator features Edge Nodes, Edge Services and Edge Libraries), and brands
are spelled out. Every official Azion product and Solution has an icon: the lists are
`packages/ui/test/catalog/azion-products.json` and `azion-solutions.json`, copied from
azioncorp's `product-naming.md` and `solutions.md`, and the `toolkit` CI job fails when one has no
SVG, no `icons.json` entry or no glyph in the built font.

| ✅ | ❌ |
| --- | --- |
| `az az-x` | `ai ai-x`, `ai ai-times`, `pi pi-times` |
| `az az-menu` | `ai ai-bars` |
| `az az-settings` | `ai ai-cog` |
| `az az-chevron-down` | `ai ai-angle-down` |
| `az-color az-openai` | `ai-cor ai-open`, `ai-color ai-openai` |
| `az az-scissors` | `ai ai-scizors` (typo) |

The old `pi` icon set and the `ai` / `ai-cor` / `ai-color` base classes are removed; `v6-icons.json`
maps every old name and base class.

> Supabase uses Lucide (`x`, `menu`, `settings`); Material says `close`; we follow Lucide
> because that is the set agents and designers reach for.

## 18. Files and folders

kebab-case everywhere, apps included. Allowed exceptions: `UPPER_SNAKE.md` docs (`README.md`,
`MIGRATION_V6.md`), dotfiles, and the config names tools require (`vite.config.ts`,
`package.json`, `tsconfig.json`).

| ✅ | ❌ |
| --- | --- |
| `api-table.vue` | `ApiTable.vue` |
| `brand-marks.json` | `brandMarks.json` |

## 19. Scripts

`package.json` scripts read **`<verb>:<target>`**. Verbs: `build`, `check`, `test`, `lint`,
`format`, `dev`, `preview`, `serve`, `clean`, `update`, `generate`, `release`, `publish`,
`pack`, `sync`, `run`, `deploy`, `typecheck`, `start`, `watch` (and `gates`, the one script
that runs every gate). A bare npm lifecycle name is fine (`prepare`,
`prepack`, `postpack`, `prepublishOnly`, `preinstall`, `install`, `postinstall`, `pretest`,
`posttest`, `start`, `test`, `build`, `dev`, `lint`, `format`, `clean`, `release`, `preview`).
A script that runs `node scripts/<file>.mjs` with no arguments is named after the file
(`check:naming` runs `check-naming.mjs`). `pnpm --filter` takes the full package name.

| ✅ | ❌ |
| --- | --- |
| `build:catalog`, `check:catalog` | `catalog:build`, `catalog:check` |
| `check:naming` → `check-naming.mjs` | `naming:check` → `check-naming.mjs` |
| `pnpm --filter @aziontech/ui test` | `pnpm --filter Azion UI test` |

> Supabase and Material both write `build:catalog`-style verb-first scripts.

## 20. CLI and MCP names

- CLI commands are one lowercase word: `add`, `check`, `diff`, `doctor`, `migrate`, `search`.
- MCP tools are snake_case `<verb>_<noun>` with verbs `list`, `get`, `search`, `suggest`,
  `check`, `validate`, `explain`, `find`, and `render` for the one tool that shows the reader a
  view (`render_ui`, an MCP App); never "pattern" or "template".

| ✅ | ❌ |
| --- | --- |
| `search_blocks`, `get_block` | `search_patterns`, `get_pattern` |
| `list_components` | `components`, `listComponents` |

## 21. ESLint rules

A rule name starts with a verb prefix: `no-`, `prefer-`, `require-`, `valid-` or
`consistent-`.

| ✅ | ❌ |
| --- | --- |
| `azion-ui/require-accessible-name` | `azion-ui/accessible-name` |
| `azion-ui/no-deprecated-name` | `azion-ui/deprecated-name` |

## 22. Skills, agents, hooks

- **Internal skills and commands:** kebab, object first, verb last (`<object>-<verb>`):
  `component-create`, `spec-validate`, `baselines-regenerate`, `branch-create`. The verb comes
  from `SKILL_VERBS` in the engine (add, audit, create, decide, extract, fix, map, new, open,
  regenerate, report, review, scaffold, validate, verify, write…). Whole words only (no `ds`,
  `genai`, `regen`).
- **Consumer skills:** `azion-ui-<kebab>`, whole words.
- **Agents:** end in an agent noun (`-er` / `-or`), the skill they run plus the suffix:
  `figma-extract` → `figma-extractor`, `spec-create` → `spec-creator`.
- **Hooks:** `validate-<x>.mjs` (checks content), `enforce-<x>.mjs` (requires a step) or
  `check-<x>.mjs`; a data module is not a hook and lives in `contributing/hooks/lib/`.

| ✅ | ❌ |
| --- | --- |
| `azion-ui-adoption` | `azion-ui-ds-adoption` |
| `baselines-regenerate` | `regen-baselines` |
| `figma-extractor` (agent) | `figma-extract` (agent) |
| `validate-naming.mjs` | `naming-hook.mjs` |

Frontmatter is governed by [`authoring-docs.md`](./authoring-docs.md).

## 23. CI workflows and jobs

- Workflow files are lowercase kebab `.yml` and say what they do (`publish-ui.yml`).
- Workflow, job and step names are **sentence case**, with no milestone codes (`G1`, `2.7`,
  `M1.3`) and no Storybook or Chromatic words.
- **Required status checks keep their display names:** "OSSF Scorecard" and "Governance Gate"
  are referenced by the branch ruleset and are exempt.

| ✅ | ❌ |
| --- | --- |
| `Publish @aziontech/icons to npm` | `Publish @aziontech/icons to NPM` |
| `Naming` | `Naming (2.7) — kebab-case English ids` |
| `Blocks — every block has intents` | `Patterns (G1) — every template story` |

## 24. Website components — docs, marketing and page sections

The website-facing components sit in three folders, and the name shape says which one a component
is in. The namespace is flat (`@aziontech/ui/<name>`), and the plain names (`tabs`,
`accordion`, `card`, `hero`, `pagination`) already belong to other components, so the surface or
the level goes into the name only where it has to.

| Folder | What it holds | Name shape | Example |
| --- | --- | --- | --- |
| `docs/` | pieces of the documentation site | `doc-<thing>`; the `<thing>` is the MDX tag `DocMarkdown` renders, otherwise a noun | `doc-callout` (`<Callout>`), `doc-card-group` (`<CardGroup>`), `doc-table-of-contents` |
| `marketing/` | marketing-site pieces composed by hand, with slots | the plain noun | `hero`, `faq`, `quote`, `media-tabs`, `logo-wall` |
| `section/` | whole marketing bands placed from page JSON, props only | `<what>-section`, the same string as the page `_id` | `faq-section`, `hero-section` |

- **The prefix covers the whole docs folder.** Every docs piece starts with `doc-`, even where the
  plain name is free (`doc-prose`, `doc-code-group`); a docs piece never drops it, and nothing
  outside `docs/` takes it.
- **A name carries a noun**, never the label a reader sees or a behaviour: `doc-table-of-contents`,
  not `doc-on-this-page`; `media-scroll`, not `sticky-stack`.
- **A generic piece leaves the website folders.** A grid, a carousel, an embed or a texture that an
  app or the docs site uses too lives in `layout/` or `content/`, under its plain name; the
  catalog still marks its surface `site` where it is styled for the site.
- **The page frame is layout.** The pieces a page is framed with live in `layout/` beside
  `registration-frame`, under the market's plain words: `container` (the framed column),
  `spacer` (the hatched gap between bands), `module` (a band you compose: a header row over a
  body), `module-header` (that header row, also used alone) and `split-stack` (bands that pin as
  the page scrolls). Their catalog surface stays `site`.
- **A section pairs with the piece it builds on** where one exists: `faq` / `faq-section`,
  `media-tabs` / `feature-tabs-section`, `media-scroll` / `feature-scroll-section`.

| ✅ | ❌ |
| --- | --- |
| `doc-steps` | `steps` in `docs/` (no prefix) |
| `doc-table-of-contents` | `doc-on-this-page` (the heading's text) |
| `media-scroll` | `sticky-stack` (a behaviour) |
| `layout/card-grid` | `marketing/card-grid` (a generic grid) |

> Docusaurus prefixes its doc-page parts with `Doc` because one theme serves the docs and the
> blog; Fumadocs (`DocsPage`) and VitePress (`VPDoc`) do the same. Tailwind Plus splits Marketing
> into Elements and Page Sections, the same split as `marketing/` and `section/`.

## 25. Group words — in the name once, the full name in every list

A name that belongs to a group says its group once, and every list shows that full name: the
menu label, the page heading, the import and the id are one string. One rule, three cases:

| Family | Code name (import, id, `_id`, file) | Where the group word sits | Shown under its group as |
| --- | --- | --- | --- |
| Blocks | `dashboard/dashboard-alerts` | first (§ 3) | **Dashboard Alerts** under _Dashboard_ |
| Docs pieces | `doc-callout` | first (§ 24) | **DocCallout** under _Docs_ |
| Page sections | `architecture-tabs-section` | last (N12, § 1) | **ArchitectureTabsSection** under _Website sections_ |

- **The code name keeps the group word.** It travels without its list: into an app (`azion-ui add`
  copies `dashboard-alerts.vue`), into page JSON (`_id: 'hero-section'`), into an import
  (`DocCallout`). The bare word is often taken too (`hero`, `faq`, `callout`, `tabs`).
- **The list shows the full name** (WN09, reversed 2026-11-18). The docs sidebar, the component
  and block indexes, search and breadcrumbs show exactly what the page heading shows: the
  PascalCase component name (`HeroSection`, `DocCallout`, `ThirdPartyLogo`) or the block's
  `block.json` title (`Dashboard Alerts`). The group is a heading above the list, never cut out
  of a label. A person or an agent then searches, reads and imports one word, and `Hero` (the
  building piece) never reads the same as `HeroSection`.
- **Page sections keep the word last.** "Hero section", "pricing section" is how Tailwind Plus,
  Shopify and Mantine UI say it, and every `_id` is stored in page data outside this repo, so the
  `-section` suffix stays (N12, WN08). No other component carries the word (WN-S01), so the
  _Website sections_ list (the docs sidebar heading, OD-1217-10) holds every name that says
  "section" and nothing else.
- **Components are not a family here.** A component name reads modifier first, noun last
  (`icon-button`, `pricing-card`); the category is a folder and a sidebar heading, never a word in
  the name (WN10).

| ✅ | ❌ |
| --- | --- |
| sidebar _Dashboard_ → `Dashboard Alerts` | `Alerts` (a label that is not the title or the id) |
| sidebar _Website sections_ → `HeroFormSection` | `Hero Form` (reads like the `Hero` building piece) |
| `dashboard/dashboard-alerts` | `dashboard/alerts` (the copied file would be `alerts.vue`) |

> shadcn, Primer, MUI, Carbon, Supabase, Mantine and Chakra all list the exact component name in
> their navigation, so the label a reader clicks is the name they import. shadcn names its blocks
> group first (`dashboard-01`, `sidebar-07`, `login-03`) and files them under a group tab.
