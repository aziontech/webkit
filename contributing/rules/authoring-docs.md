---
paths:
  - 'skills/**/*.md'
  - 'rules/*.md'
  - 'agents/*.md'
  - 'contributing/skills/**/*.md'
  - 'contributing/agents/*.md'
  - 'packages/ui/blocks/**/guidelines.md'
  - 'packages/ui/scripts/build-llms.mjs'
  - 'contributing/rules/*.md'
  - 'contributing/commands/*.md'
---

# Rule: authoring docs — skills and agents carry conforming frontmatter, name no files as examples

The contributor bundle in `contributing/` that steers the AI, the **skills** and **agents**, both the DS-internal set and the consumer-facing set kept at the repo root (`skills/`, `rules/`, `agents/`) and shipped in the package by its `prepack`, is a public interface as much as a component is. A skill whose `name` disagrees with its folder, an agent with an empty `description`, a doc missing its `scope`, or a skill that hardcodes a component **source path** as an example are all the same class of drift the component standards already forbid in code. This rule fixes the frontmatter shape and bans the file-as-example anti-pattern, and it is enforced write-time and in CI exactly like every other standard.

## The populations and their scope

`scope` is not a free choice; it is a fact of **where the file lives**:

| Population      | Glob                                                  | `scope` truth |
| --------------- | ----------------------------------------------------- | ------------- |
| Internal skills | `contributing/skills/<name>/SKILL.md`                 | `ui`          |
| Internal agents | `contributing/agents/<name>.md` (except `_README.md`) | `ui`          |
| Consumer skills | `skills/<name>/SKILL.md` (repo root)                  | `general`     |
| Consumer agents | `agents/<name>.md` (repo root)                        | `general`     |

A file inside a skill folder that is not `SKILL.md` (a `references/*.md`) is not governed; nor is `_README.md`; nor are the `contributing/rules/*.md` docs (those are governed by [`standards.mjs`](../hooks/lib/standards.mjs) and the invariant test).

## A consumer rule names the surfaces it serves

Every `rules/azion-ui-*.md` starts with `surfaces: [app, site, docs]`, the kinds of app it serves:
`app` (a console or another product), `site` (a marketing site), `docs` (a documentation site), in
that order. `init` and `sync` copy a rule only to an app of one of its kinds, so when in doubt list
all three. What an app needs only to write its own component goes in
`rules/azion-ui-construction-standards.md`, not in a rule of its own.
`test/standards/rule-surfaces.test.mjs` fails a rule with no valid list and a kind the CLI page does
not describe.

## The frontmatter contract

**Every skill (`SKILL.md`) and every agent (`*.md`):**

- `frontmatter-missing`: has a `--- … ---` block.
- `name-mismatch`: `name` equals the parent **folder** name (skills) / the **filename without `.md`** (agents).
- `description-empty`: `description` is present and non-blank.
- `scope-missing`: declares `scope:`.
- `scope-invalid`: `scope` is exactly `general` or `ui`.
- `scope-mismatch`: `scope` equals the location truth above.

**Consumer skills additionally:**

- `consumer-skill-prefix`: `name` starts with `azion-ui-`.
- `consumer-skill-status`: declares `status:`.
- `consumer-skill-last-updated`: declares `last_updated:`.

Internal skills do **not** require `status` / `last_updated`, and agents (either variant) require only name + description + scope. This is deliberate: it matches the existing convention (internal authoring skills never carried a status; consumer agents carry only name + description) so the rule ratchets rather than forcing a redesign of files that were already fine.

## Every skill declares what enforces it (`enforced_by`)

A skill is _guidance_, not a mechanical invariant, so on its own it is advisory, exactly the drift the standards forbid in rules. To close that, **every skill** (`SKILL.md`, internal **and** consumer) declares a non-empty **`enforced_by:`** flow array in its frontmatter, naming the enforcement arm(s) that actually back its prescriptions. This is a **traceability matrix**: each piece of guidance is paired to the mechanism that makes it non-optional, exactly as every rule pairs to a gate in [`standards.mjs`](../hooks/lib/standards.mjs).

- `enforced-by-missing`: a skill has a non-empty `enforced_by: [ … ]`.

Each entry is one of three arms (mirroring a rule's `enforce[]` surfaces):

- a **rule id**: a mechanical claim is backed by that rule, which itself carries a write-time / lint / CI gate. Internal skills reference internal rule ids (`contributing/rules/<id>.md`); consumer skills reference the shipped rule ids (`azion-ui-<id>`, from `rules/`).
- **`ui-verify`**: a runtime UI behaviour the real-browser gate checks (both themes, loading/empty/error states, axe, focus trap + restore). Consumer/UI skills only.
- **`review`**: pure taste/judgment with no mechanical or runtime backing (heuristics, earned delight, microcopy tone). The honest floor, not an escape hatch. Prefer a specific rule or `ui-verify` whenever one applies.

```yaml
# a skill about motion → the motion rule + the a11y rule (mechanical)
enforced_by: [azion-ui-motion, azion-ui-accessibility]
# a skill of pure judgment → the honest floor is mandatory review
enforced_by: [review]
```

**Presence** (`enforced-by-missing`) is checked write-time (`validate-authoring-docs`) and in the CI ratchet (`check:authoring-docs`). **Resolution** (every entry is a real rule id of the skill's own population, or the literal `ui-verify` / `review`) is checked by the standards invariant test ([`invariant.test.mjs`](../../packages/ui/test/standards/invariant.test.mjs)), the same test that pairs every rule to a real gate. A skill that names a non-existent rule, or the wrong population's rule, fails the build.

## The file-as-example ban (skills only)

A skill must **find components through the Azion UI MCP / catalog**, never by pointing at a movable file. Agents are prose role docs and are not scanned for this. The four banned patterns:

- `component-src-path`: a concrete `packages/ui/src/components/<a>/<b>/<c>.(vue|ts)` source path. The mandatory `packages/ui/` prefix means the operational `#exports` map values (`"./src/components/…/index.ts"`) written into `package.json` are **not** flagged; only a hardcoded source path used as an exemplar is.
- `file-as-exemplar`: an exemplar trigger word (`canonical(s)`, `exemplar`, `shape reference`, `for reference`, `Monolithic`, `Atomic`, `used in`) near a **kebab-case** `*.vue` / `*.ts` on the same line. The kebab-basename requirement excludes PascalCase consumer-app filenames, and an operational file-tree diagram with no trigger word is not flagged.
- `src-escape`: a `../…/src/components/` relative climb (forward guard).
- `exports-as-lookup`: a **lookup** verb (`look up`, `find`, `locate`, `search`, `read`, `consult`, `browse`) near `package.json#exports`. A component-scaffold **write** verb ("Update …#exports", "New entries added to …#exports") does not match; components must be discovered via the MCP/catalog, not by reading the exports map.

The current tree carries 7 pre-existing file-as-example references (component-scaffold, structure-decide, reuse-audit) grandfathered in the baseline; every consumer skill is already clean, so a new consumer file-as-example is blocked with zero slack.

## Every document fits its limit

An agent reads these texts whole, so each `.md` file of the repository has a character limit:

- **24,000**: a skill, a skill reference, a rule, a command, an agent brief, any `AGENTS.md` or
  `CLAUDE.md`.
- **40,000**: every other document, such as a README, a guide, a spec or a block's `guidelines.md`.
- **1,024**: the `description` of a skill, an agent or a command.

A text over its limit is split: one task or topic moves to its own file, linked with when to open it.
Nothing is recorded as an exception and a limit never goes up. Only a register (a record that is
searched, never read from top to bottom) and a generated page have no limit here, each named with its
reason in [`lib/doc-size.mjs`](../hooks/lib/doc-size.mjs). How to split a text without losing a rule:
[`SKILL_PRACTICES.md`](../docs/SKILL_PRACTICES.md).

## Rendered docs — one pair vocabulary, no task lists, no printed comments

The docs site renders `rules/*.md`, some `skills/*/SKILL.md` (the foundations pages listed in `apps/docs/src/lib/foundations.ts`), every block `guidelines.md` and the spec sections. In every one of those sources, and in every rule and skill the site may render later:

- **One example-pair vocabulary: Do / Don't** (Carbon, Atlassian, Polaris, Material). A guidance list is `## Do` then `## Don't`; a code example is `## Example` then `### Do` and `### Don't`; a labelled list pair is `- **Do:**` and `- **Don't:**`. Never `Correct` / `Wrong`, `Good` / `Bad`, `Incorrect`, `Do not`, `Never`, `Avoid`, `Recommended`, `Dos and Don'ts`, `Best practices` / `Constraints` as a pair label. The usage pair `## When to use` / `## When not to use` is the only other pair. The docs UI uses the same two words (`do` / `dont` in `apps/docs/src/lib/i18n.ts`).
- **The card colours are documented passing pairs.** The Do / Don't check and cross and the coloured top edge are `--success-mark` and `--danger-mark` on the surface (WCAG 2.1 at least 4.4:1 on every surface, APCA Lc 45 for an icon, light and dark); label, text and code stay `--text-default` and the shiki high-contrast themes. A `-foreground` token is the text on its own fill and never colours an icon on a surface (`rules/azion-ui-tokens.md` § Contrast).
- **No task lists in a rendered page.** The docs are read, not ticked: a checklist is a plain list or numbered steps under a heading such as `## How to check it works`, never `- [ ]`. The renderer also drops a stray `[ ]` marker and never draws a checkbox. Agent-only skills the site does not render may keep their checklists.
- **HTML comments never print.** The pipeline drops every `<!-- … -->` outside code (own paragraph, inside a sentence, over several lines); a comment inside a code span or fence stays, because it is the sample. Do not add tool comments (`prettier-ignore`) above fences.

The authoring guide with the shapes and examples is `apps/docs/README.md` § "Do and Don't".

## Component pages — one lean page, two renderings

Every component has one lean page (decision LEAN-1), rendered twice from the same files: the package Markdown that `build-llms.mjs` writes to `packages/ui/llms/components/<name>.md` (shipped in npm, read offline from `node_modules/@aziontech/ui/llms/`; an example is a file name, not code) and the docs site, which renders HTML at `/components/<name>` and serves the same Markdown with each example's code inlined at `/components/<name>.md`.

- **The Markdown page reads in one order**: YAML frontmatter (`title`, `description`, `import`, `structure`, `stability`, `url`, `md_url`, `json_url`; no version in a package page, decision LEAN-4) → H1 → the purpose as a blockquote → the facts (Import, the tag-class line, the API as JSON) → `## Usage` → `## When to use` → `## When not to use` → `## Do` → `## Related` → `## API` (Props without a Required column, Events, Slots, sub-components) → Assets, Setup, Schema mapping or v-model when the component has them → `## States` (only what a consumer sees) → `## Accessibility` (the built-in guarantees dropped) → `## Right-to-left` and `## Responsive` (stock lines dropped, left out when empty) → `## Internationalization` (only with a key table) → `## Examples`.
- **The purpose stays short at the top.** A purpose over 900 characters keeps its lead sentences in the blockquote and the rest as a paragraph after the facts (or in `<name>/api.md#overview` when the page is still over its target), so the import and the tag-class line sit in the first 2,000 characters.
- **A page over its target keeps its guidance and its standard sections, and links its reference.** Usage, When to use, When not to use, Do, Common mistakes, Related, States and Accessibility never leave the page, nor do v-model, Right-to-left, Responsive and Internationalization on a component page (decision LEAN-20); the examples, the API detail and the remaining reference sections (Schema mapping, ui options, Assets; a block's Data, Building blocks, Copy) move to `<name>/examples.md` and `<name>/api.md` in the order [`bundle-budget.md`](./bundle-budget.md) § Markdown page budget gives, each leaving its heading and a link (decision LEAN-14). A page the standard sections push over its target gets a tighter source, with every rule kept.
- **A part page points at its parent.** A sub-component's frontmatter `url` is `<parent>#<part-name>`, the part's entry in the parent page's API.
- **A compound leads with its dot-notation import** and gives the `-root` import as the tree-shakeable alternative, on the page and in the MCP `get_import` (decision LEAN-3).
- **Every page carries one short tag-class line** next to Import (decision LEAN-2): classes on the tag are layout utilities only (margin, flex and grid placement, width, order, self-alignment) and the look comes from props; a style seam says it accepts any class. `llms-full.txt` states the long rule once.
- **The HTML page keeps only** the header (title, the first sentence of the purpose, Copy for AI, "View full docs as Markdown"), the examples gallery, the API (props, events, slots, assets, sub-components, schema mapping) and the filtered States. The guidance lives in the Markdown the header links.

## The wording changes only on request

The text people write for a component, a block or a guide (purpose, When to use, Do, Don't, guidance) is
written once and stays (decision AITEXT-1). A change to a screen does not reword it.

- **Do:** when a change makes a sentence false, correct that fact (a name, a value, a behaviour) and leave the words around it.
- **Do:** let what comes from the code follow the code: API tables, names, examples, sizes.
- **Do:** rewrite a text only when the owner asks for that text. Then load `azion-docs-writer` (its `reference` sub-skill), `azion-brand-voice` and `messaging-positioning` from `azioncorp/azion-ai-toolkit` and follow them. With no access to them, stop and ask.
- **Don't:** copy text from that toolkit into this repository; it is private and this one is public.
- **Don't:** use the text already here as the model for a rewrite, or reword a page because you are in the file.

## The site Markdown tree mirrors the package

The site serves its Markdown at the root, in the same layout as the package's `llms/` folder, with no `/llms/` prefix anywhere (decision LEAN-5): `/llms.txt`, `/llms-full.txt`, `/llms-full-site.txt`, `/catalog.json`, `/components/<name>.md` and `.json`, `/blocks/<group>/<id>.md`, `/foundations/<slug>.md`, `/composables/<name>.md`, the index pages `/blocks.md` and `/components.md` and, when an index is over its target, its group pages `/components-<group>.md` and `/blocks-<group>.md` that `llms.txt` links per group, the split pages (`/components/<name>/examples.md` and `api.md`, `/blocks/<group>/<id>/code.md`, `code-<n>.md` and `api.md`, `/foundations/<slug>/<topic>.md`), plus the site-only `/brand/<page>.md` and `/content/<page>.md`. The site also mirrors the package's `catalog/` folder at `/catalog/` (JSON only), so every `docsFile`, `examplesFile`, `valuesFile` and `file` pointer in `/catalog.json` resolves (decision LEAN-10). Because the layout mirrors the package, every relative link in the package Markdown resolves on the site unchanged; an old `/llms/…` URL no longer exists. The one exception is `/llms.txt`: the package file links the shipped skills and the catalog one level up (`../skills/<skill>/SKILL.md`, `../catalog.json`), and the site serves it with those links at their site paths (`/skills/<skill>/SKILL.md`, `/catalog.json`) and its Brand and content section appended; the library's inline build writes the same text, and `apps/docs/test/llms-pages.test.ts` holds the two equal. The one live host is `https://design.azion.run`, kept in one constant in `build-llms.mjs` and the MCP server (decision LEAN-6).

- **No link 404s** (decision LEAN-7). Every internal link in the package `llms/` tree, and in the built site's `.md` and `.txt` pages, resolves to a page that exists; the link tests fail otherwise.
- **Every page fits its character budget** (decision LEAN-8): [`bundle-budget.md`](./bundle-budget.md) § Markdown page budget. A block page never inlines code; its files live on `<id>/code.md` (decision LEAN-9).

## A review ends in its owner

A review, a proposal or a measurement is working paper: it lives in `packages/ui/docs/reviews/` or
`contributing/docs/reviews/` only while something reads it (a script, a gate, a guide, a page or an
open `ROADMAP.md` row that names its path). When the work ends, move what is still true to the rule
or doc that owns it and delete the file; git keeps it. A `DECISIONS.md` row is history, not a
reader. [`review-docs-readers.test.mjs`](../../packages/ui/test/standards/review-docs-readers.test.mjs)
fails a review file with no reader.

## Hard prohibitions

- Do not ship a skill/agent without conforming frontmatter (name == folder/filename, non-empty description, correct `scope`).
- Do not set `scope` to anything but `general` (`skills/`, `agents/`) / `ui` (`contributing/`).
- Do not ship a consumer skill without an `azion-ui-` name prefix, a `status:`, and a `last_updated:`.
- Do not ship a skill without a non-empty `enforced_by:`, and do not name an enforcer that does not resolve (a non-existent rule, the wrong population's rule, or anything other than `ui-verify` / `review`).
- Do not raise a size limit, or call a guide a register, to make a long text pass.
- Do not label an example pair with anything but Do / Don't, colour its icon with a `-foreground` token on a surface, or put a task list in a page the docs site renders.
- Do not put an `/llms/` prefix in a site Markdown URL, or link a page that does not exist from the package or site Markdown.
- Do not name a component source file (`.vue`/`.ts`) as an example in a skill, or use `#exports` / a `../src/components/` climb as a component lookup; find components via the MCP/catalog.

## Enforcement

- **[`validate-authoring-docs.mjs`](../hooks/validate-authoring-docs.mjs)** (PostToolUse on `Write|Edit|MultiEdit`) re-reads a written/edited skill or agent doc and blocks (exit 2) on any **new** violation; pre-existing debt is grandfathered via [`authoring-docs-baseline.json`](../../packages/ui/scripts/authoring-docs-baseline.json). Fail-open on error.
- **[`check-authoring-docs.mjs`](../../packages/ui/scripts/check-authoring-docs.mjs)** is the CI ratchet (the `toolkit` job of [`governance.yml`](../../.github/workflows/governance.yml)) over all four populations; it fails on any introduced key even from an editor that never ran the hook.
- Both share the single engine **[`lib/authoring-docs-checks.mjs`](../hooks/lib/authoring-docs-checks.mjs)**: one definition, two surfaces, so a push cannot bypass the hook.
- **Size**: the same hook measures every `.md` file it sees written, and [`check-doc-size.mjs`](../../packages/ui/scripts/check-doc-size.mjs) (the `doc-size` gate and the `toolkit` job, on every pull request, a docs-only one included) measures every `.md` file git knows. Both run [`lib/doc-size.mjs`](../hooks/lib/doc-size.mjs), with no baseline; a document in a folder with no kind fails until the folder gets one.
- The standard is registered in [`standards.mjs`](../hooks/lib/standards.mjs) (`authoring-docs`), paired to these gates, and the pairing is checked by [`invariant.test.mjs`](../../packages/ui/test/standards/invariant.test.mjs).
- **Rendered docs**: [`check-docs-markdown.mjs`](../../packages/ui/scripts/check-docs-markdown.mjs) (engine `scripts/lib/docs-markdown.mjs`, the `docs-markdown` gate and the `toolkit` job of [`governance.yml`](../../.github/workflows/governance.yml), plus [`docs-markdown.test.mjs`](../../packages/ui/test/standards/docs-markdown.test.mjs) in the toolkit tests) fails a pair heading or list label other than Do / Don't in `rules/`, `skills/`, `.specs/` and block guidelines, and a task list in a rendered page; [`apps/docs/test/content.test.ts`](../../apps/docs/test/content.test.ts) (`pnpm test:docs`, same gate and job) proves the pipeline drops HTML comments, renders task lists plain and pairs only Do / Don't; the styled `visual` job ([`apps/visual/tests/do-dont.spec.ts`](../../apps/visual/tests/do-dont.spec.ts)) measures every Do / Don't card on every docs page in light and dark: WCAG 2.1 contrast for label, icon, text and code, and the icon in `--success-mark` / `--danger-mark`; [`apca-contrast.test.mjs`](../../packages/theme/test/apca-contrast.test.mjs) holds those marks to the icon target.
- **`enforced_by` resolution** is enforced by that same [`invariant.test.mjs`](../../packages/ui/test/standards/invariant.test.mjs): it reads both rule populations (`contributing/rules/` and `rules/`), and fails the build if any skill's `enforced_by` entry is not a rule id of its own population, `ui-verify`, or `review`. Presence (`enforced-by-missing`) is caught earlier, write-time and in the ratchet, by the shared engine.

- **Component pages and the Markdown tree**: `build-llms.mjs --check` (the derived `llms` gate) keeps `packages/ui/llms/` equal to what the generator writes, and the link tests in [`llms.test.mjs`](../../packages/ui/test/llms/llms.test.mjs) (package tree) and [`apps/docs/test/llms-pages.test.ts`](../../apps/docs/test/llms-pages.test.ts) (site pages) fail an internal link that does not resolve; the page budget is [`check-llms-size.mjs`](../../packages/ui/scripts/check-llms-size.mjs) ([`bundle-budget.md`](./bundle-budget.md)).

## Why this rule exists

The contributor bundle had no machine check at all: zero files declared `scope`, and skills freely pointed at `src/components/.../foo.vue` as "the canonical to copy", a path that breaks the moment a component moves. The steering docs are how the AI builds every component, so drift there is more expensive than drift in any one component. Making the frontmatter a contract and finding components through the MCP/catalog (not a file path) keeps the bundle honest the same way the component standards keep the code honest.
