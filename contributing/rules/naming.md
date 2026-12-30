---
paths:
  - '.specs/**/*.md'
  - 'packages/ui/package.json'
  - 'packages/ui/blocks/**/block.json'
  - 'packages/ui/examples/**/examples.json'
  - 'packages/ui/scripts/lib/naming-rules.mjs'
---

# Rule: naming — one standard for every name, old names never come back

Every name in Azion UI follows one written standard: components, parts, blocks, examples, props
and their values, events, slots, types, data attributes, test ids, i18n keys, internal code,
tokens, icons, files, scripts, CLI and MCP names, lint rules, the AI bundle and CI. The owner
approved it on 2026-11-15 as decisions N1–N18 of the 6.0 naming change. 6.0 is the one clean
break: a renamed name is removed outright, `azion-ui migrate` rewrites apps from the
`packages/ui/src/cli/migrations/v6*.json` maps, and the naming check makes sure the old
name never comes back.

The standard reuses the words people and AI assistants already type. When a word is open, we
take the one Supabase and shadcn use (`variant`, `outline`, `ghost`, the part words,
`-foreground`, "block"), and keep our own only where it reads better and nothing would break
(`small | medium | large`, `danger`).

## The rule

> A thing has **one name**. The **kebab-case** form is canonical and every other form derives
> from it. Words come from the **closed lists** of this standard; an abbreviation, a plural spelling, a
> synonym or a retired v6 name is a naming bug, and the naming check reports it.

## Where each section is

| File | Sections |
| --- | --- |
| This file | § 1 Components, § 2 Parts, § 3 Blocks and block groups, § 4 Example files |
| [`naming-api.md`](./naming-api.md) | § 5 Props, § 6 Value sets, § 7 Events, § 8 Slots, § 9 Types, § 10 Data attributes, § 11 Test ids, § 13 i18n keys, § 14 Internal code, § 15 CSS variables, § 16 Tokens and utilities |
| [`naming-repo.md`](./naming-repo.md) | § 12 Category folders, § 17 Icons, § 18 Files and folders, § 19 Scripts, § 20 CLI and MCP names, § 21 ESLint rules, § 22 Skills, agents, hooks, § 23 CI workflows and jobs, § 24 Website components, § 25 Group words |

## 1. Components — one name on every surface

The kebab name is the single source. Six surfaces must agree:

| Surface | Form | Example (`empty-state`) |
| --- | --- | --- |
| spec file + `name:` frontmatter | kebab | `.specs/empty-state.md`, `name: empty-state` |
| component folder + `.vue` file | kebab | `content/empty-state/empty-state.vue` |
| export subpath in `package.json#exports` | kebab, flat | `"./empty-state"` |
| `defineOptions({ name })` | PascalCase | `name: 'EmptyState'` |
| `data-testid` fallback | the kebab name itself | `'empty-state'` |
| import binding + tag in examples and blocks | PascalCase of the export | `import EmptyState from '@aziontech/ui/empty-state'` |

- **English, singular, whole words.** `chip`, not `chips`; `navigation`, not `nav`; `button`,
  not `btn`. A container of many is a different component (`chip-group`), never a plural.
- **Modifier first, noun last.** `pricing-card`, `highlight-button`, `icon-button`: every card
  ends in `card`, every button in `button`. This holds for components; a block names its group
  first (§ 3), and every list shows the full name (§ 25).
- **Every marketing page section ends in `-section`.** Each component in
  `src/components/section/` is named `<what>-section` (`hero-section`, `client-quotes-section`,
  `site-footer-section`), and that name is the `_id` the site writes in a page's `sections[]`;
  the building pieces in `src/components/marketing/` keep the bare name (`hero`, `stats`).
  `-band`, `-stack` and the other wrapper words are not used.
- **Only a page section says "section".** The word marks one thing: a whole band of a marketing
  page, at the end of its name. Nothing else carries it, first or last: the frame a page is built
  from is `container`, `module`, `module-header`, `spacer` and `split-stack`, a console band
  heading is `subheader`, a settings band is `settings-group` (WN-S01, WN-S02).
- **No synonym of an existing export.** One overlay is `dialog` (never `modal`), the side panel
  is `drawer` (never `sheet`), the moving strip is `marquee` (never `ticker`).

| ✅ | ❌ |
| --- | --- |
| `pricing-card` | `card-pricing` (noun first) |
| `site-header-section` | `site-nav-section` (abbreviation) |
| `eyebrow` | `overline` (banned word) |
| `marquee` | `ticker` (synonym of an existing family) |
| `key-value-list` | `key-value-pairs` (plural root) |
| `hero-section` | `hero-band` (sections end in `-section`) |

Near-duplicate words the check knows (`ABBREVIATIONS` and `SYNONYMS` in the engine):
abbreviations `btn`→`button`, `img`/`pic`→`image`, `nav`→`navigation`, `cols`/`col`→`columns`,
`desc`→`description`, `msg`→`message`, `prev`→`previous`, `num`→`number`, `txt`→`text`,
`dlg`→`dialog`, `ctx`→`context`, `attr(s)`→`attribute(s)`, `sel`→`select`, `util`/`utils`→`lib`,
`regen`, `genai`, `ds`; synonyms `modal`→`dialog`, `sheet`→`drawer`, `popup`→`popover`,
`snackbar`/`notification`→`toast`, `loader`→`spinner`, `ticker`→`marquee`, `overline`→`eyebrow`,
`helper`→`description`, `webkit`→`azion-ui` (the old name of the library, also held by `check:old-name`); and an export that is the plural of another export (`chips` next to
`chip`; `tabs`, `settings`, `stats` are the allowed plural roots). The whole-name market aliases
(`modal`, `sheet`, `callout`, `kebab`…) are `MARKET_ALIASES` in `scripts/lib/naming.mjs`.

> Supabase and shadcn name atoms with one plain singular noun from the WAI-ARIA vocabulary.
> Supabase also shows the cost of not doing it: `Modal` next to `Dialog` for one overlay.

## 2. Parts — a closed list of part words

A part is `<Root><Part>` (file and export `<root>-<part>`), and the part word comes from one
closed list, the shadcn set:

**Trigger, Content, Header, Body, Footer, Title, Description, Close, Item, Group, Label,
Separator, List**

plus the domain parts a root declares in `DOMAIN_PARTS` (in the engine), where the anatomy
really is a table, a chart or a field: `table` declares Row, Cell, Body, Caption, Toolbar,
Search, Filter, Export…; `chart` declares Axis, Legend, Tooltip, Grid, Line, Area, Bar…;
`input-group` declares Addon and Input; `resizable` Handle and Pane; `stepper` and `wizard`
Step; `flow-diagram` Node, Anchor and Bind; `combobox` More (its companion `combobox-load-more`). A new domain part is a one-line entry in `DOMAIN_PARTS`, reviewed like any API change.
The check reads the part's last word (`table-head-cell` → `cell`, `table-sort-button` →
`button`).

- **Every part is importable on its own**: `dialog-header` next to `Dialog.Header`.
- **`Body` only for the scrolling middle** of `dialog`, `drawer` and `panel`.
- **Tabs has List, Trigger, Content only.** Select, MultiSelect and DropdownMenu say `Item`.
- **Removed words:** `Option` → `Item`, `Panel` → `Content` (Tabs) or `Body` (overlays),
  `Overlay` and `Portal` are gone (Content renders both), `Tabs.Item` → `Tabs.Trigger`.

| ✅ | ❌ |
| --- | --- |
| `Select.Item` · `select-item` | `Select.Option` · `select-option` |
| `Tabs.Trigger`, `Tabs.Content` | `Tabs.Item`, `Tabs.Panel` |
| `Dialog.Body` · `dialog-body` | `Dialog.Body` that is a file `panel-content` |
| `Table.SortButton` | `Table.Trigger` (opens nothing) |

A `Trigger` exists only on a part that opens a paired `Content` (`data-state="open|closed"`);
see [`compound-api.md`](./compound-api.md).

> Supabase reuses the same dozen part words across Dialog, Drawer and Popover, so knowing one
> teaches the rest. Material's part names vary per component, the thing we avoid.

## 3. Blocks and block groups

"Block" is the only word for a copyable screen, never "pattern" or "template": folder
`packages/ui/blocks/`, `catalog.json#blocks`, `blockAliases`, `catalog/blocks/`, MCP
`search_blocks` / `get_block`, titles `Blocks/<Group>/<Name>`.

**Pattern** is the word for a written guidance page: the pattern skills listed in
`skills/patterns.json`, rendered at `/patterns/<slug>` on the docs site (as Carbon and Cloudscape
do). A pattern is read, a block is copied: a pattern links its blocks, and a block never carries the
word. No MCP tool, catalog key or block title says pattern (`get_pattern` / `search_patterns` stay
retired, because old agents would expect a block from them).

- **Path:** `blocks/<group>/<block>/`, two levels, no surface level. The surface (`app`,
  `docs`, `site`) is a `surface` field in `block.json` and the catalog.
- **Groups are singular job words, from a closed list:** `account`, `ai`, `auth`, `create`,
  `dashboard`, `detail`, `edit`, `settings`, `state`, `view`, `shell`, `top-bar`, `page` (a whole
  marketing page composed from page sections, surface `site`).
- **The block id is its folder path** (`create/create-hub`), kebab, English.
- **The block name starts with its group word, once** (WN07): `<group>/<group>-<what>`
  (`dashboard/dashboard-alerts`, `view/view-table`, `top-bar/top-bar-auth`). The `<what>` drops
  the group word and its forms (`edit/edit-function`, not `edit/edit-function-editor`;
  `detail/detail-dns-zone`, not `detail/detail-dns-zone-detail`). The name travels alone: the file
  `azion-ui add` copies into an app (`dashboard-alerts.vue`), its route and its component name
  (`DashboardAlerts`), so it keeps the group word, and the docs list shows it whole (§ 25).

| ✅ | ❌ |
| --- | --- |
| `blocks/create/create-hub` | `blocks/platform/create/create-hub` (surface level) |
| `blocks/state/state-async-submit` | `blocks/platform/states/async-submit` (plural group) |
| `blocks/shell/shell-console` | `blocks/shells/console` |
| `blocks/dashboard/dashboard-alerts` | `blocks/dashboard/alerts-dashboard` (group word last) |
| `blocks/account/account-billing` | `blocks/account/billing` (no group word) |
| `search_blocks` | `search_patterns` |
| `Blocks/Create/CreateHub` | `Templates/Platform/Create/CreateHub` |

### Block variant states

A variant file is named after the state it shows: **`loading`, `empty`, `error`, `success`**,
or `<subject>-<state>` (`deploy-error`, `repositories-loading`), or `no-<thing>` for a
specific empty (`no-invoices`). Banned: `failed`, `failure`, `fail`, `done`, `finished`,
`succeeded`, `ok`, `complete`, `completed`.

| ✅ | ❌ |
| --- | --- |
| `variants/error.vue` | `variants/failed.vue` |
| `repositories-loading` | `loading-repositories` (state first) |
| `#deploy-error` | `#DeployFailed` (PascalCase fragment) |

## 4. Example files

One example file is one card on the component page, and one card is one thing a person or an
agent would copy (decision F12-GAL-2, owner 2026-12-17). The file name is the example's id: it is
the anchor on the docs page (`#example-<file>`), the `example` argument of the MCP
`get_usage_example`, and the key of its visual baseline, so a file whose content you keep keeps
its name.

- **`default.vue` is first**, and stays as it is unless it is wrong.
- **One value of a meaning axis per file**, named by the value in the vocabulary:
  `outline.vue`, `ghost.vue`, `danger.vue`, `success.vue`, `running.vue`, `checkbox.vue`. A
  meaning axis is `variant`, `severity`, `status` or `type`.
- **An ordered scale is one comparison file** that shows the whole scale side by side:
  `sizes.vue` (and `densities.vue` for any other ordered scale).
- **One state per file**, only the states the component has: `loading.vue`, `disabled.vue`,
  `disabled-reason.vue`, `error.vue`, `empty.vue`, `readonly.vue`.
- **One icon or slot job per file**: `with-icon.vue`, `with-trailing-icon.vue`,
  `with-leading-mark.vue`, `with-addon-start.vue`.
- **One real use case per composition file**, named by the job (`form-submit.vue`, `inline.vue`).
- **No crossing files** (`variant` × `size`, `variant` × `icon`) unless the combination behaves or
  looks different in a way the separate files do not show; say such facts in a summary instead
  ("size does not apply to link").
- A marketing section's `site-<example>.json` and `site-<example>.vue` mirror `<example>.vue` and
  take its name (see [`SECTIONS.md`](../docs/SECTIONS.md)).

**Retired aggregate files.** `variants.vue`, `severities.vue`, `statuses.vue` and `types.vue` show
a whole meaning axis on one card; write one file per value instead. The engine lists them in
`EXAMPLE_AGGREGATE_STEMS` and fails them while `EXAMPLE_STANDARD_BLOCKS` is `true` (both in
[`naming-rules.mjs`](../../packages/ui/scripts/lib/naming-rules.mjs)); it is on since every
component was brought to the standard on 2026-12-17.

Banned file names: `types` and `kinds` (as a look), `basic`, `overview`, `playground`, `demo`,
`sample`, `example`, `usage`, `simple`, `read-only` (→ `readonly`), `grouped` (→ `groups`),
`levels` (→ one file per severity), and any file word that is a retired vocabulary word: `kind`,
`outlined`, `transparent`, `destructive`, `prefix`, `suffix`, `left`, `right`, `current`,
`expanded`, `failed`. `levels.vue` that shows a `level` prop (`doc-heading`, `log-viewer`) still
passes; `types.vue` fails even for a `type` prop, which gets one file per value.

### `examples.json`

Every entry has `name` (the PascalCase label: `WithIcon`), `group`, `summary` and `file` (and
`json` when it has page JSON). `group` comes from one closed list, and the file lists the entries
in its order:

**Variants, Severities, Statuses, Types, Sizes, States, Icons, Content, Layout, Behavior,
Compositions**

- `Default` joins `Variants` when the component has a variant axis; otherwise it has no group and
  stays first.
- A component with one or two examples may leave every example ungrouped.
- Every `summary` says when to use the example, in short plain sentences (sentence case, no em
  dashes, inline code allowed). Splitting a card never drops a fact of its old summary: each fact
  moves to the new card it belongs to.
- About 20 cards per component; over that, merge or drop the least useful crossings.

The group check is `scripts/lib/example-groups.mjs`, run by `check:examples-lint`; it fails the
gate while `EXAMPLE_GROUPS_BLOCK` in the same file is `true`, which it is.

| ✅ | ❌ |
| --- | --- |
| `default.vue` first | `default-footer.vue` / `inline.vue` first |
| `outline.vue`, `ghost.vue` | `variants.vue`, `types.vue`, `kinds.vue` |
| `danger.vue` | `destructive.vue`, `severities.vue` |
| `sizes.vue` (the whole scale) | `small.vue`, `medium.vue`, `large.vue` |
| `with-trailing-icon.vue` | `icon-right.vue` |
| `with-addon-start.vue` | `with-addon-left.vue` |
| `readonly.vue` | `read-only.vue` |
| `"group": "States"` after `"Sizes"` | `"group": "Sizes"` after `"States"` |

## How it is checked

One engine checks every rule that a machine can decide, and every rule blocks. The write-time hook
blocks a violation a write adds, and `check:naming` fails CI on any violation in the tree.

| Rule id | Checks | Decision |
| --- | --- | --- |
| `export-kebab` | export subpaths and block ids are kebab-case English | N18 |
| `block-id` | a block's `id` equals its folder path | N9 |
| `export-synonym` | no export is a market alias or synonym of another export | N12 |
| `export-retired` | no retired v6 name (`v6.json`) comes back as an export | N12 |
| `near-duplicate` | abbreviations, plurals and synonyms in exports, blocks, folders, examples | N12, N18 |
| `export-category` | no category segment in an export key | N11 |
| `category-folder` | category folders are singular and in the closed list | N11 |
| `block-path` | `blocks/<group>/<block>/`, group in the closed list, no surface level | N9 |
| `block-word` | "block", never "pattern" or "template", in titles, catalog keys and MCP tools | N9 |
| `block-state` | block variant names use the state words | N10 |
| `part-word` | part suffix in the closed list or a declared domain part; `Body` placement | N8 |
| `part-export` | every part folder has its `<root>-<part>` export | N8 |
| `block-group-first` | a block's name starts with its group word, once (`dashboard/dashboard-alerts`) | WN07 |
| `section-suffix` | every component in `src/components/section/` ends in `-section`, and no other has the word | N12, WN-S01 |
| `docs-prefix` | every component in `src/components/docs/` starts with `doc-`, and only those do | WN04 |
| `example-file` | first example is `default.vue`; no banned example file names; aggregate files once the switch is on | N13 |
| `prop-name` | prop names against the vocabulary (specs and `.vue`) | N1, N5, N6 |
| `prop-value` | value sets, `Severity`-derived types, `left`/`right` only in `PHYSICAL_EDGE_TYPES` or `DEPRECATED_EDGE_ALIASES` | N2, N3, N5, N7 |
| `model-shape` | `defineModel` names and types per concept, `default<Model>` seeds, template `v-model:` | N6 |
| `event-name` | kebab events, no echo, the shared event words | N5 |
| `slot-name` | kebab slots; `leading`/`trailing`, never `prefix`/`suffix`/`left`/`right` | N7 |
| `type-name` | no `*Kind` type, no bare `Props`, exported types prefixed, `<Component><Axis>` unions | N1 |
| `data-attribute` | kebab `data-*`, no banned attributes | N1, N6, N7 |
| `testid` | fallback is the own name; inner parts `__part`; no category prefix | N11 |
| `i18n-key` | camelCase namespaces and keys | N16 |
| `injection-key` | `<Component>[<Part>]InjectionKey` and its `Symbol` description | N16 |
| `composable-file` | `use-x.ts` exports `useX` | N16 |
| `handler-name` | `onX` handlers in Vue DOM casing, no `handleX` | N16 |
| `dom-ref-name` | element refs end in `El` / `Els` | N16 |
| `private-folder` | a component's private helpers in `lib/`, never `_lib`, `utils`, `helpers` | N16 |
| `css-variable` | component CSS variables carry the component prefix, no abbreviations | N16 |
| `token-name` | `2xs`/`2xl`, `-foreground`, `code-syntax`, every fill has a foreground pair | N4, N15 |
| `icon-name` | used icon names exist in the icons package; no legacy or `pi` names | N14 |
| `file-name` | kebab files and folders in packages and apps | N18 |
| `script-name` | `<verb>:<target>` scripts named after their script file | N17 |
| `filter-name` | `pnpm --filter` with the full package name | N17 |
| `workflow-name` | kebab workflow files; sentence-case names without milestone codes or Storybook | N17 |
| `eslint-rule-name` | lint rule names start with a verb prefix | N18 |
| `tooling-name` | skills, agents and hooks name shapes | N18 |
| `cli-name` | CLI commands one word; MCP tools `<verb>_<noun>` | N9, N18 |

## Review-only

These cannot be decided by a machine; the reviewer holds them.

- **Look or sort of part** (`variant` vs `type`): both are string unions; only the meaning
  tells whether the value changes the look or the kind of part.
- **Severity or status**: `success` and `error` are valid in both sets; whether the value is a
  colour or a job outcome is a meaning question.
- **`active` or `selected`**: "you are here" and "picked" are both booleans on an item.
- **A 4th size step**: `tiny` / `xlarge` are allowed tokens; whether the component truly needs
  one is design judgment.
- **An example name says what it shows**: the check bans the known bad words, not every vague
  one.
- **The subject word of a block variant** (`deploy-error` vs `build-error`): domain language.
- **i18n leaf synonyms** (`copiedLink` vs `linkCopied`): both are valid camelCase.
- **A new component name's meaning**: a synonym not yet in the near-duplicate list passes
  until someone adds it; add it to the list when review finds one.
- **Sentence case beyond the heuristic**: proper nouns and acronyms (npm, OSSF, MCP) keep their
  case; the check only flags obvious Title Case.

## Hard prohibitions

- Do not introduce a name that breaks a rule above, and do not bring back a retired v6 name.
- Do not rename a component on one surface only; the six surfaces change together.
- Do not add a part word outside the closed list without declaring it as a domain part in the
  engine, in the same PR.
- Do not keep an old name as an alias: 6.0 removes it and maps it in `v6*.json`.
- Do not rename the required status checks "OSSF Scorecard" and "Governance Gate" here; they
  change only together with the ruleset.
- Do not edit this rule without the engine (and vice versa): the lists here and in
  `naming-rules.mjs` are one source in two forms.

## Enforcement

- **One engine**, `packages/ui/scripts/lib/naming-rules.mjs`: the rule registry (id,
  decision) and every check above.
- **CI:** `packages/ui/scripts/check-naming.mjs` (`check:naming`, gate `naming` in
  `scripts/run-gates.mjs`, the `toolkit` job). It fails on any violation of any rule;
  `--rule <id> --all` lists one rule; `--json` prints every violation.
- **Write time:** `contributing/hooks/validate-naming.mjs` (PreToolUse on `Write|Edit|MultiEdit`)
  runs the same engine on the file being written and blocks only violations the write adds.
  It fails open on any error.
- **Vocabulary:** prop, value, event, slot and data-attribute words live in
  `contributing/hooks/lib/prop-vocabulary.mjs`, shared with `validate-spec-compliance` (see
  [`prop-vocabulary.md`](./prop-vocabulary.md)).
- **Consumers:** the ESLint rule `azion-ui/no-deprecated-name` reads
  `src/cli/migrations/v6*.json` and flags retired component imports, renamed props on Azion UI
  tags and retired icon classes; `npx @aziontech/ui migrate v6` rewrites them.
- **Old → new pairs** come from the `v6*.json` maps, so the check and `azion-ui migrate` always
  agree on what a name became.

## Why this rule exists

The same idea had drifted into several names at once: `kind` and `variant` for the look,
`state` and `status` for a job, `current`, `active` and `selected` for "you are here",
`expanded`, `data-open` and `open` for "open", `prefix`, `leading` and `left` for an
adornment, `xxs` next to `2xl`, `handleX` next to `onX`, `catalog:build` next to
`build:tokens`, and "block", "pattern" and "template" for one kind of thing. Every pair made a
person or an agent guess. The old check covered export ids only, so everything else drifted
unseen. One written standard with a machine check for every rule that can be checked keeps
6.0 clean after the rename, and keeps it clean on the next component.
