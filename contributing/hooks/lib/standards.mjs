// Machine-readable registry pairing each standard (contributing/rules/<id>.md) with what enforces
// it; the invariant test (packages/ui/test/standards/invariant.test.mjs) fails CI when
// they drift. scope: 'general' ships to consumer projects, 'ui' is DS-internal. enforce[]
// surfaces: 'write-time' (hook), 'lint' (eslint-plugin rule), 'ci' (governance gate),
// 'review' (mandatory approval). Semantics and full rule table: contributing/rules/README.md.

export const STANDARDS = [
  // ── Foundational ──
  {
    id: 'no-invention',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'enforce-spec-exists' },
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'write-time', by: 'validate-references' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'ci', by: 'check-spec-integrity' }
    ],
    note: 'The spec is the contract: enforce-spec-exists blocks a component Write whose spec is missing, not approved, without the link to _constraints.md, carrying decision history or edited after approval; check-spec-integrity runs the same lib/spec-integrity engine over every .specs/*.md in CI (approved or beyond, a shipped component stays implemented, body checksum matches).'
  },
  {
    id: 'prop-vocabulary',
    kind: 'foundational',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'write-time', by: 'validate-naming' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'ci', by: 'check-naming' },
      { surface: 'lint', by: 'prefer-href-in-menu-node' },
      { surface: 'lint', by: 'no-deprecated-name' }
    ],
    note: 'One machine source, lib/prop-vocabulary.mjs: its `aliases` block in validate-spec-compliance and the check-authoring ratchet, and every entry, the `staged` ones included, blocks in check-naming and validate-naming. no-deprecated-name flags the renamed props on Azion UI tags in consumer code from v6-props.json.'
  },
  {
    id: 'naming',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'validate-naming' },
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'ci', by: 'check-naming' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'ci', by: 'check-spelling' },
      { surface: 'lint', by: 'no-deprecated-name' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'check-spelling (typos, root pnpm check:spelling, _typos.toml lists each accepted word with its reason) keeps every name and doc whole English words. One engine, packages/ui/scripts/lib/naming-rules.mjs (RULES registry, one id per checkable rule of decisions N1-N18): check-naming runs it in CI (gate `naming`, toolkit job) and validate-naming write-time on the file a write produces (only added violations block). Every rule blocks. no-deprecated-name carries the old→new maps (src/cli/migrations/v6*.json, the ones azion-ui migrate applies) to consumer code. What a machine cannot decide is listed review-only in naming.md.'
  },
  {
    id: 'naming-api',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'validate-naming' },
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'ci', by: 'check-naming' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'no-deprecated-name' }
    ],
    note: 'Sections 5 to 11 and 13 to 16 of the naming standard: the names inside a component, its locale keys, code and tokens. Same engine as naming.'
  },
  {
    id: 'naming-repo',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'validate-naming' },
      { surface: 'ci', by: 'check-naming' },
      { surface: 'ci', by: 'check-spelling' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'Sections 12 and 17 to 25 of the naming standard: category folders, icons, files, scripts, tools, workflows, website pieces and group words. Same engine as naming.'
  },
  {
    id: 'imports',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'validate-references' },
      { surface: 'lint', by: 'no-unknown-import' },
      { surface: 'lint', by: 'no-barrel-import' },
      { surface: 'lint', by: 'no-deep-internal-import' },
      { surface: 'lint', by: 'prefer-tree-shakeable-root' },
      { surface: 'lint', by: 'no-whole-icon-set-import' },
      { surface: 'lint', by: 'no-root-relative-asset' },
      { surface: 'ci', by: 'check-package-lint' }
    ]
  },
  {
    id: 'compound-api',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'ci', by: 'catalog-drift' },
      { surface: 'ci', by: 'check-complete' },
      { surface: 'ci', by: 'check-extension' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'component-scaffolder emits the compound + -root; check-complete fails a compound whose index.ts export has no ./<name>-root pointing at the root .vue (ratcheted by complete-baseline.json); check-extension fails a new exported component without data-slot on its own name or an exported props type, and a compound whose index.ts does not export its context composable and type (CODE_QUALITY.md 3.5, ratcheted by code-quality-baseline.json); catalog drift check + review confirm.'
  },
  {
    id: 'styling',
    kind: 'foundational',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-tokens' },
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'no-hardcoded-color' },
      { surface: 'lint', by: 'no-hardcoded-motion' },
      { surface: 'lint', by: 'no-style-override' },
      { surface: 'lint', by: 'no-physical-direction' },
      { surface: 'lint', by: 'no-output-in-command' },
      { surface: 'lint', by: 'no-link-in-sentence' },
      { surface: 'lint', by: 'no-link-button-with-href' },
      { surface: 'ci', by: 'visual' }
    ],
    note: 'The ratchet runs the same token-checks engine repo-wide, so an editor push cannot bypass the hook; consumers get the color/motion/override lints. The detail and its own checks sit in styling-utilities, styling-boxes and styling-page.'
  },
  {
    id: 'styling-utilities',
    kind: 'foundational',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-tokens' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'no-hardcoded-motion' },
      { surface: 'lint', by: 'no-physical-direction' },
      { surface: 'ci', by: 'vitest' }
    ],
    note: 'The utilities that compile and still do nothing: arbitrary transitions, container queries on their own container, flex-1 bodies in anchored panels, :has() on scroll frames, universal sibling subjects, double-flipped icons, truncated code, malformed shorthands. The token-checks engine blocks each at write time and in the ratchet; the toolkit tests hold logical shifts, isolated values, field direction and the directional glyph list, and table-scroll-performance.test.ts the style recalc of a scroll.'
  },
  {
    id: 'styling-boxes',
    kind: 'foundational',
    scope: 'general',
    enforce: [
      { surface: 'lint', by: 'consistent-box-scale' },
      { surface: 'lint', by: 'consistent-header-action-size' },
      { surface: 'lint', by: 'require-input-group-field' },
      { surface: 'ci', by: 'lint-quality' },
      { surface: 'ci', by: 'vitest' },
      { surface: 'ci', by: 'visual' }
    ],
    note: 'On examples and blocks the rendered detectors below run from one page load each in apps/visual/tests/probes.spec.ts; the specs named keep the docs pages. Never double a line is a rendered property no static check can see: the visual job runs apps/visual/tests/doubled-lines.spec.ts (the findDoubledLines detector, once per page in the browser) over every first example, every block primary state and the docs home and foundation pages, and fails on any two visible borders flush or 1px apart.'
  },
  {
    id: 'styling-page',
    kind: 'foundational',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-tokens' },
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'require-container-width' },
      { surface: 'lint', by: 'no-wrapped-page-chrome' },
      { surface: 'lint', by: 'no-gap-after-closing-section' },
      { surface: 'lint', by: 'no-viewport-height-calc' },
      { surface: 'ci', by: 'visual' }
    ],
    note: 'One start line per page: apps/visual/tests/left-edges.ts, on every example, block and demo page. Never stack regions flush is gated the same way: apps/visual/tests/region-gaps.spec.ts (findTightRegions) fails when two consecutive page regions (a surface over a surface or a heading, outside any card, overlay, list item or article) sit closer than --layout-group-gap. A texture is a backdrop for text only: the texture-backdrop engine (validate-authoring at write time, check-authoring in CI) blocks a chart, diagram, map or stat placed on a Texture or in a slot a section paints a texture under, in a .vue or page JSON; Texture hides itself when the content beside it holds a [data-plain-ground]; and apps/visual/tests/texture-backdrop.spec.ts (findGraphicsOnTexture) fails when a painted texture lies under a graphic.'
  },
  {
    id: 'dependencies',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'validate-references' },
      { surface: 'ci', by: 'type-check' },
      { surface: 'ci', by: 'check-unused' }
    ],
    note: 'Forbidden libs are never installed — any import of one fails vue-tsc/build in CI, so an editor push cannot bypass the hook. check-unused (knip, root pnpm check:unused, knip.json) fails an unused dependency, file or export, with no baseline.'
  },
  {
    id: 'migration',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'validate-tokens' },
      { surface: 'write-time', by: 'validate-references' },
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'The rewritten output cannot be off-standard — blocked by the aggregate of the output checks (which the ratchet also runs in CI); review confirms nothing was inherited as-is.'
  },
  {
    id: 'release-types',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'ci', by: 'commitlint' },
      { surface: 'ci', by: 'check-api-diff' },
      { surface: 'ci', by: 'check-release-note' }
    ],
    note: 'commitlint checks every commit and, on pull requests, the PR title (the squash commit release-please reads); check-api-diff fails a breaking public API change whose PR title has no "!" before the colon; check-release-note fails a feat, fix or breaking change of what a published package ships that adds no file in release-notes/ and gives no "Release-note: none, <reason>" (never accepted for a breaking change), and any note without who it affects and what to do.'
  },
  {
    id: 'git-workflow',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'ci', by: 'commitlint' },
      { surface: 'ci', by: 'branch-protection' },
      { surface: 'ci', by: 'check-workflows' }
    ],
    note: 'Base branch + required checks enforced by branch protection; commit shape by commitlint; check-workflows (actionlint and zizmor, root pnpm check:workflows) fails a workflow error, an unpinned action or a missing least-privilege permission.'
  },

  // ── Construction ──
  {
    id: 'component-structure',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'review', by: 'required-approval' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'ci', by: 'check-script-order' },
      { surface: 'ci', by: 'check-maintainability' },
      { surface: 'ci', by: 'check-duplication' }
    ],
    note: 'Folder layout + defineOptions blocked by spec-compliance; check-script-order fails a <script setup> whose imports, defineOptions, types, props, emits, models and slots are out of order, or whose defineExpose is not last, with no baseline (--fix orders the file); the order inside the rest is confirmed in review. check-maintainability fails a file, script block, function, line, prop or model count over the CODE_QUALITY.md 3.1 limits, so a component is split by feature into composables/, parts/ and lib/; check-duplication (jscpd) fails code copied between components or inside a block. Both run with no baseline.'
  },
  {
    id: 'props',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'write-time', by: 'validate-tokens' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'ci', by: 'check-assertions' },
      { surface: 'ci', by: 'check-sfc-type-coverage' },
      { surface: 'lint', by: 'require-authoring-standards' }
    ],
    note: 'check-assertions fails any `as never` or `as unknown as` in src, blocks and examples (the one allowed form is `undefined as never` as the default of an unbound defineModel, decision CQ-E7), and caps the count of other type assertions in src. check-sfc-type-coverage runs type-coverage over the vue-tsc virtual files and caps the identifiers typed any that map back to component SFC code.'
  },
  {
    id: 'v-model',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'prefer-define-model' },
      { surface: 'lint', by: 'require-authoring-standards' }
    ]
  },
  {
    id: 'emits',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'require-authoring-standards' }
    ]
  },
  {
    id: 'event-payloads',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'ci', by: 'check-api-diff' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'Activation events emit (event, item?). check-api-diff fails a changed or removed event payload that is not marked breaking and migrated. The spec Events table states the payload and spec⇄code compliance pins the emit set to it; the (event-first, no-duplication) shape itself is confirmed in review.'
  },
  {
    id: 'slots',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'require-authoring-standards' },
      { surface: 'lint', by: 'no-dropped-children' },
      { surface: 'ci', by: 'check-slot-reading' },
      { surface: 'lint', by: 'require-stable-slot-forwarding' },
      { surface: 'ci', by: 'vitest' },
      { surface: 'review', by: 'required-approval' }
    ]
  },
  {
    id: 'composables',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'require-authoring-standards' },
      { surface: 'lint', by: 'require-readonly-composable-return' },
      { surface: 'lint', by: 'require-composable-scope-cleanup' }
    ]
  },
  {
    id: 'root-element',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-tokens' },
      { surface: 'write-time', by: 'validate-references' },
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'no-polymorphic-as-prop' },
      { surface: 'lint', by: 'no-unowned-element' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: '`class` in defineProps, phantom asChild imports and `as`/`asChild` props are blocked automatically (write-time AND the CI ratchet); defineExpose confirmed in review. no-unowned-element (lint:quality, and the consumer strict preset) fails a native element or ARIA role written outside the component that owns it in src/eslint-plugin/owners.json (each owner with its reason, no exception list): a raw button belongs to Button, a raw anchor to Link.'
  },
  {
    id: 'component-states',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'review', by: 'required-approval' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'ci', by: 'check-contracts' }
    ],
    note: 'Spec state matrix checked; completeness confirmed in review. check-contracts fails a list component that loses its options data prop or a state of the shared list contract (CODE_QUALITY.md 3.6 and 3.7, ratcheted by code-quality-baseline.json).'
  },
  {
    id: 'accessibility',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'ci', by: 'vuejs-accessibility' },
      { surface: 'ci', by: 'vitest' },
      { surface: 'ci', by: 'docs-smoke' },
      { surface: 'lint', by: 'require-accessible-name' },
      { surface: 'lint', by: 'prefer-hint' },
      { surface: 'ci', by: 'check-contracts' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'Static a11y via eslint-plugin-vuejs-accessibility, the full recommended set at error with no baseline (lint:quality); prefer-hint (lint:quality over components, blocks and examples, check:blocks, and both consumer presets) fails hand-made help: a typed question mark or an info icon inside a Tooltip or Popover trigger, a Tooltip over 80 characters and a Hint over 280; axe in every component test and over every block and example (vitest); axe in light and dark over the built docs site (docs-smoke, pnpm test:docs:smoke in the site job); focus and keyboard behaviour confirmed in review. check-contracts fails a new hand-made aria-live node (announce through useAnnouncer), an action control without disabledReason and a role standing in for a native element (CODE_QUALITY.md 3.8 to 3.10, ratcheted by code-quality-baseline.json).'
  },
  {
    id: 'testid',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-spec-compliance' },
      { surface: 'ci', by: 'check-authoring' }
    ]
  },
  {
    id: 'deprecation',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'no-deprecated-component' },
      { surface: 'lint', by: 'require-authoring-standards' },
      { surface: 'ci', by: 'check-api-diff' }
    ],
    note: 'check-api-diff diffs the public API of the base catalog.json with head: a removal or rename is breaking and needs "!" in the PR title plus a migration (a src/cli/migrations/ codemod entry or a new MIGRATION_V<N>.md line naming the component). 6.0 is the clean-break major: old names were removed outright (MIGRATION_V6.md + azion-ui migrate); the mark, one major, remove lifecycle applies from 6.0 on, and from GA on: a part with stability: preview is exempt from the breaking marker and the migration, and a GA → preview change fails.'
  },
  {
    id: 'bundle-budget',
    kind: 'construction',
    scope: 'ui',
    enforce: [
      { surface: 'ci', by: 'size-limit' },
      { surface: 'ci', by: 'check-complete' },
      { surface: 'ci', by: 'check-size-ratchet' },
      { surface: 'ci', by: 'package-size' },
      { surface: 'ci', by: 'check-llms-size' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'Budget of record lives in packages/ui/.size-limit.json. scripts/check-size.mjs is the vue-aware gate: it compiles each budgeted entry with Vite + @vitejs/plugin-vue (vue externalized, minified) and fails the governance build job when the gzipped output exceeds its budget. scripts/check-complete.mjs fails a root component with no budget entry (current debt in complete-baseline.json, which only shrinks); scripts/check-size-ratchet.mjs fails a PR that raises a limit against its merge base unless each raised entry has its own Budget-raise: line with a reason, in the PR body or in packages/ui/docs/reviews/size-budgets-*.md. scripts/check-css-size.mjs (same size gate) builds fixture apps wired the way azion-ui init wires them (the @aziontech/ui/vite-plugin scan) and fails when their gzipped CSS exceeds packages/ui/.size-limit-css.json. test/standards/package-size.test.mjs (toolkit tests) fails when the npm package itself (npm pack --dry-run, generated folders excluded) or an asset folder outgrows packages/ui/scripts/package-size-budget.json, or when it ships a dev-only file. scripts/check-llms-size.mjs (derived llms-size gate, toolkit job, advisory on a pull request) holds every agent-read Markdown page (packages/ui/llms/ and the site component and block pages with their code inlined) under its character limit (package 40k, llms.txt 50k, site 48k, split code pages 100k), ratcheted by scripts/llms-size-baseline.json, which only shrinks.'
  },
  {
    id: 'testing',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'enforce-test-exists' },
      { surface: 'write-time', by: 'validate-references' },
      { surface: 'ci', by: 'check-tests' },
      { surface: 'ci', by: 'check-spec-coverage' },
      { surface: 'ci', by: 'check-complete' },
      { surface: 'ci', by: 'vitest' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'Every component ships a co-located <name>.test.ts — you cannot create or land a component without its test. enforce-test-exists blocks a component .vue write/edit whose <name>.test.ts is missing; check-tests fails CI when any component lacks a test (existence — never grandfathered); check-spec-coverage fails a spec row (prop, v-model, event, slot, data-* state, keyboard key) that no test of the component names, unless it is exempt with a reason or in the shrinking spec-coverage-baseline.json; the sharded Vitest browser CI job (Playwright Chromium, the component mounted with its examples as fixtures, axe-core on the tree) runs the suite; validate-references blocks a test with unresolved imports (incl. a mistaken alias); package.json#files + check:pack keep tests out of the published tarball. Review confirms the behavioral surface is actually covered and that a behavior change updates the test (style-only changes need no test touch — deliberately no diff-freshness gate). check-complete fails a component whose example group (the test fixtures) is missing or ships fewer examples than its spec lists, or whose first example has no visual baseline, ratcheted by complete-baseline.json.'
  },
  {
    id: 'blocks',
    kind: 'construction',
    scope: 'ui',
    enforce: [
      { surface: 'ci', by: 'check-blocks' },
      { surface: 'ci', by: 'check-maintainability' },
      { surface: 'ci', by: 'check-duplication' },
      { surface: 'ci', by: 'lint-quality' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'A block is a folder (page, parts/, logic module, sample.ts) and a variant is a state that imports the page or a part. check-blocks fails a variant that copies, forks or repeats the page or a sibling, or imports nothing from its block (standalone-variant), a page with no props and inline records; check-maintainability holds the page, part and variant line limits; check-duplication fails clones inside a block; lint-quality runs the repo rule blocks/no-literal-copy (packages/ui/scripts/eslint), which fails a literal user-facing string in a page, part or helper so every string reaches the screen through the labels catalog (baseline scripts/block-copy-baseline.json, only shrinks). Use of the component contracts (options, list states, disabledReason) is held in review.'
  },
  {
    id: 'comments',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring' },
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'lint', by: 'require-authoring-standards' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'Implementation code carries no prose comments: only component API JSDoc (props, emits, slots, models, exposed members, exported types), tool directives, @deprecated and .js JSDoc type tags. prose-comment in the shared authoring-checks engine (comment-scan.js), one key per comment, scoped to every non-test source under packages/.'
  },
  {
    id: 'example-data',
    kind: 'construction',
    scope: 'general',
    enforce: [
      { surface: 'ci', by: 'check-authoring' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'Sample data uses example.com/.org/.net (RFC 2606), Acme as the one sample company, fictional US-format people, phones and addresses, and no national ID formats or masks. example-data:domain, :regional-format and :invented-brand in the check-authoring ratchet (src/eslint-plugin/lib/example-data.js) over src, blocks, examples, skills and rules; defaults and preselected options are held in review.'
  },
  {
    id: 'authoring-docs',
    kind: 'foundational',
    scope: 'ui',
    enforce: [
      { surface: 'write-time', by: 'validate-authoring-docs' },
      { surface: 'ci', by: 'check-authoring-docs' },
      { surface: 'ci', by: 'check-doc-size' },
      { surface: 'ci', by: 'check-docs-markdown' },
      { surface: 'ci', by: 'check-llms-size' },
      { surface: 'ci', by: 'visual' }
    ],
    note: "Rendered docs (rules, foundation skills, block guidelines, specs) label every example pair Do / Don't, colour its icons with --success-mark / --danger-mark, carry no task list and print no HTML comment: check-docs-markdown + apps/docs/test/content.test.ts (toolkit job) and the visual do-dont spec (contrast, light and dark). Skills (contributing/skills + skills/) and agents (contributing/agents + agents) carry conforming frontmatter (name==folder/filename, non-empty description, scope matching location; consumer skills azion-ui-* + status + last_updated) and no file-as-example refs. validate-authoring-docs blocks a new/edited doc write-time (exit 2); check-authoring-docs is the CI ratchet over all four populations; both share lib/authoring-docs-checks.mjs. Every .md file in the repository stays under the character limit of its kind (24,000 for what an agent follows, 40,000 for a document, no baseline): the same hook tells the agent at write time and check-doc-size holds it in CI, both on lib/doc-size.mjs, which also names the registers and the generated pages. Every component has one lean page in two renderings (package Markdown from build-llms.mjs, docs-site HTML plus the Markdown with examples inlined); the site serves its Markdown at the root in the package's llms/ layout (no /llms/ prefix) on https://design.azion.run, and the llms link tests fail an internal link that does not resolve. scope=ui: the standard about how the authoring/adoption bundle is shaped is DS-internal, even though the consumer skills it validates ship out."
  },
  {
    id: 'review-reading',
    kind: 'construction',
    scope: 'ui',
    enforce: [
      { surface: 'ci', by: 'check-reading-list' },
      { surface: 'review', by: 'required-approval' }
    ],
    note: 'contributing/skills/ui-craft/reading-list.json gives each kind of piece (component category, block group, example, demo, docs page) the 3 to 6 skills its ui-craft review reads and the questions it answers. check-reading-list fails a category or group without a row, a row that names a missing skill, a visual consumer skill no row reads, and a stale reading-list.md. The same script with --body (check:review-record) reports a pull request whose text does not name what was read for the pieces it changes: a warning before REVIEW_RECORD_BLOCKS_FROM (2027-01-29, in packages/ui/scripts/lib/reading-list.mjs), an error from that day.'
  }
]

export const STANDARDS_BY_ID = Object.fromEntries(STANDARDS.map((s) => [s.id, s]))
