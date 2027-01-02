# Console review follow-ups: what each lane did

The state of the proposals in [`CONSOLE_REVIEW_FOLLOWUPS.md`](./CONSOLE_REVIEW_FOLLOWUPS.md), one section per
lane, oldest first. Read the item there, then search its name here before you start on it: a later
section can close what an earlier one left.

## Status after the P1 and P2 lane (2026-12-10)

Done (decisions F12-P12-1 to F12-P12-12 in `DECISIONS.md`): the "Live on API v6" sections and
adapters of the P1 table, the `/v6/` paths in `skills/azion-ui-azion-api`, the CreatePurge layer
and the file-browser path; the Nuxt toolkit; the detail variants; the 403 and session rows of the
decisions table; the refresh row; the `useCollection` options for `PropertyFilter`; the `DataTable`
action column name; the `Select.Item` footer icon; the V2.2 defects of edit-function, the file
browser breadcrumb, the error page reference line, the Home Recents and the create drawer
fieldset; the sign-in and create-page contradictions of V1.1; the vue-i18n plural note. The API
gaps are split in `API_V6_GAPS.md`.

Left, each with a recommendation for the maintainers:

| Item | Recommendation |
| --- | --- |
| Detail page header and active tab | A tabbed detail page keeps one `h1` (the resource name, in `PageTabs`' heading row) and each tab is its own route; `PageHeader` gains a heading level option for a tab heading (V2.1), so the Settings tab of `edit/edit-resource` stops drawing a second `h1`. |
| Create label in block copy | Follow the microcopy rule (`Create <Object>`, sentence case for the object: "Create domain") and fix the skill's `Create Network List` example, not the blocks. |
| Empty list | Keep both and say when: `state/state-first-use` when the account never created the resource (a first visit), the table's `EmptyState` card when the list was emptied or the filter set holds nothing. |
| Validation timing | Keep "on submit" for forms built from blocks; `SchemaForm` defaults to `blur` because its schema is unknown at build time. State the exception in its spec rather than change the default. |
| Rail depth | Re-check the `shell/shell-console` sample against `azion-ui-navigation-levels`; drill any product group over three resources. |
| `TableCellStatus` against `StatusIndicator` (V1.1) | Resource state is `StatusIndicator`; `TableCellStatus` renders a `StatusIndicator` for a resource state and keeps the `Tag` only for a job outcome. Needs a spec change of the table cell presets. |
| Shell regions marked required | State in `shell/shell-console` guidelines the data source of Create, Agent and System status and that a console with no source omits the region. |
| Blocks hard-code English copy | A typed `labels` prop per block, with English defaults in its own catalog, starting with `auth/auth-sign-in` and `dashboard/dashboard-home`; lint literal user-facing strings in files recorded in `azion-ui.blocks.json`. A cross-block change: its own lane. |
| axe `region` on `ConsoleLayout` | Make the sidebar root a landmark (`aside` with the navigation name) so its brand header and account footer sit in it. It changes the landmark tree of every console screen and their ARIA snapshots: do it with the snapshot refresh. |
| `require-authoring-standards` in the consumer preset | Done 2026-12-10 (F12-CL-4): the rule stays in the presets, because ten shipped consumer rules name it as their gate; the consumer rule accepts one tagged, file-level JSDoc header (V2.3). |
| Skills that ship reference files | Let `sync` and `init` copy a skill's whole folder, so the product map can live beside `azion-ui-azion-resources`. |
| Remaining V2.1 components | `CodeEditor` `submit` hook (Ctrl Enter inside Monaco), `Select` trigger passing Ctrl Enter to the form, `PropertyFilter` suggestion reopening, double fetch with `routerAdapter`, `StatTile` dash for `null`, `LanguageSelect` search threshold, `TableCellStatus` loading, `SettingsGroup` copy-link name: each is a spec change of its component. |
| Remaining V1.2 gaps and V2.3 | The read-only rule list, the edit-function loading state and the query editor's tables not available state are done (see below). Left: a read-only version of a resource whose editing lives on the Settings tab, the FunctionInstance drawer's pending and load-error states, the `defineProps` type import through `~` in Nuxt (a doctor check), checksums that go stale after a fix in a copied part, and baselines of the non-default states. |

## Status after the console-shell lane (2026-12-10)

Done (decisions F12-CS-1 to F12-CS-4 in `DECISIONS.md`):

- Route focus: `ConsoleLayout` focuses the new page's first `h1` after every route path change, in one place; pages no longer do it in `onMounted` (`rules/azion-ui-keyboard.md` says so). Tests: `console-layout.test.ts` › focus on route change.
- One-crumb trail: `ConsoleLayout.Breadcrumb` warns in development when its trail holds one crumb and no control. Tests: `console-layout.test.ts` › one-crumb trail in development.
- Toast region: `shell/shell-console` renders no `Toaster`; the app's `ToastPlugin` mounts the one region, and a second `Toaster` no longer changes the plugin's `duration`. Tests: `toast.test.ts` › a second Toaster beside the plugin; `shell-console.test.ts` › mounts no toast region of its own.

Not done here: the axe `region` row is lane `fase12/kit-fixes` (the Sidebar root as a named `nav` landmark); re-run the a11y harness over the console blocks after the lanes merge, and refresh the ARIA snapshots there.

## Status after lane NP (2026-12-10)

Done (decisions F12-NP-1 to F12-NP-6 in `DECISIONS.md`, contract and review in
`packages/ui/docs/reviews/new-parts-np.md`, in git at 855e584364): the two P2 rows "A reference shows its name" and "One
status chip per row; a category is quiet" ship as parts. `useReferenceLabels`
(`@aziontech/ui/use-reference-labels`) batches the lookup of the ids on screen and tells a missing
id (`Unknown <noun> (ID n)`) from a failed lookup (`Name unavailable (ID n)`); no
`TableCellReference` (F12-NP-4). `TableCellCategory` (`@aziontech/ui/table-cell-category`) draws a
category in one neutral colour; ten blocks use it, and `detail/detail-version` resolves its Function
column through `useReferenceLabels`. `skills/azion-ui-api-data` § 2 and `skills/azion-ui-tables`
teach both.

Left:

| Item | Recommendation |
| --- | --- |
| Lint rule on a category `Tag` in a cell | `azion-ui/prefer-table-cell-category`: a `Tag` with no `severity` (or a constant one) inside a `#cell-*` slot of `DataTable` suggests `TableCellCategory`. |
| Visual baselines of the touched screens | Regenerate with `baselines-regenerate` once the branch is pushed: the CellPresets example and the eleven blocks changed pixels (F12-NP-6). |
| Recorded block copies in `apps/demos` | Done: `apps/demos/src/blocks/view-table.deployments.ts` is re-recorded from the block and no longer maps `environmentSeverity`. |
| Raises of `config-provider` and pt-BR | The two `referenceLabels` strings raise `config-provider` and `locales-pt-BR` by 0.1 KB each; the `Budget-raise:` lines wait for the owner (R4-OD-3). |

## Status after lane PV (2026-12-10)

Done (decisions F12-PV-1 to F12-PV-13 in `DECISIONS.md`):

- V2.1 components: `CodeEditor` emits `submit` on Ctrl or Cmd Enter, inside Monaco too (F12-PV-1);
  a closed `Select` or `MultiSelect` trigger passes Ctrl or Cmd Enter to the page instead of opening
  (F12-PV-2); `PropertyFilter` closes its list after a token is added, and Enter on a whole property
  name starts a filter on that property (F12-PV-3); `useCollection` with `routerAdapter` fetches once
  per change (F12-PV-9); `StatTile` with no trend values reads as a dash, with no chart band
  (F12-PV-4); `LanguageSelect` shows search only past seven options (F12-PV-5); `TableCellStatus`
  `loading` comes from lane console-calls (F12-CC-7), so this lane's own version is reverted (F12-PV-6); `SettingsGroup` names its button "Copy section link", described by the
  heading (F12-PV-7); `PageHeader` takes `headingLevel` (F12-PV-8).
- P2 "blocks hard-code English copy": `auth/auth-sign-in`, its token card and
  `dashboard/dashboard-home` read every string from a typed catalog and take `labels` (F12-PV-13).
- `azion-ui/prefer-table-cell-category` flags a `Tag` that is the whole content of a table cell and
  has no or a constant severity (F12-PV-11).
- `sync` and `init` ship every Markdown file of a skill's folder, so a skill can keep reference
  files beside `SKILL.md` (F12-PV-12).
- `apps/demos/src/blocks/view-table.deployments.ts` is re-recorded from the block (F12-PV-10).

| Item | State |
| --- | --- |
| Product map as a reference file | Done in lane SR (F12-SR-1, F12-SR-2): the docs site renders reference files, and the map is `skills/azion-ui-product-screens/references/console-screens.md`. |
| Lint of literal strings in recorded blocks | Not built: the catalogs come first; lint a block once every block carries one. |
| `labels` on the other blocks | Every other block takes a catalog when its copy is next touched (`contributing/rules/blocks.md`). |
| `MultiSelect` Ctrl Enter | Covered by the shared trigger composable and the `Select` test; no test of its own. |
| Visual baselines of the touched screens | Regenerate with `baselines-regenerate` once the branch is pushed (StatTile empty, the three blocks). |

## Status after lane LB (2026-12-10)

Done (decisions F12-LB-1 to F12-LB-5 in `DECISIONS.md`): the PV rows "Lint of literal strings in
recorded blocks" and "`labels` on the other blocks". All 79 blocks with copy read it from a typed
English catalog beside them and take `labels`, pages and parts alike; `auth/auth-sign-in` keeps its
en, pt-BR and es catalog complete. The repo rule `blocks/no-literal-copy` fails a literal
user-facing string in a block page, part or helper (`lint:quality`, lint-staged, a canary); its
baseline is empty. The sample documentation pages of `shell/shell-docs` are content and are listed
in `scripts/block-copy-content.json`.

Left:

| Item | Recommendation |
| --- | --- |
| Recorded block copies in `apps/demos` | Re-record them from the blocks: the copies keep the old helper signatures (`auth-sign-in` `email-field` now takes `placeholder`; `account-user-profile` option helpers take the copy; dashboard chart data props are `periods`). They still build as they are. |
| Translated block catalogs | Blocks ship English; an app passes `labels`. pt-BR and es catalogs per block are a later call, written by AI like the component catalogs (row 1.9). |
| Visual baselines | Regenerate with `baselines-regenerate` once the branch is pushed; English output is unchanged by design, so only the few reworded defaults move pixels. |

## Status after lane MK (2026-12-10)

Done (decisions F12-MK-1 to F12-MK-3 in `DECISIONS.md`):

- V1.2 "Shortcuts and editors": `edit/edit-rule-builder` runs Save on Ctrl or Cmd Enter pressed
  inside a Monaco `CodeEditor` placed in its form, once and without a new line, through the press
  `CodeEditor` hands on (F12-PV-1); the guidelines say not to bind `submit` to Save as well
  (F12-MK-1). A real Monaco test proves it.
- V2.1 "Monaco theme": the failing token was Monaco's own `operator.sql` (`#778899`, 3.64:1 on the
  light editor), inherited from the base theme because it is more specific than our `operator`
  rule; the theme now overrides it and every other base rule under WCAG AA, and a test checks every
  token in both themes (F12-MK-2, F12-MK-3).

| Item | State |
| --- | --- |
| APCA of the dark code colours | Dark `--code-syntax-function` (brand orange) and `--code-syntax-comment` are Lc 44 to 47, under Lc 60: owner call. |
| `view/view-query-editor` Ctrl Enter in Monaco | Its own item (FU V1.1), after lanes block-states and console-calls merge. |

## Status after the CLI leftovers lane (2026-12-10)

Done (decisions F12-CL-1 to F12-CL-5 in `DECISIONS.md`): the pre-commit hook `init` writes lints the
resolved app source (`src/`, the Nuxt `srcDir`, `app/` or the root) and an earlier hook is pointed
there; the Vite plugin's default sources file is `<src>/azion-ui.sources.css` of the project, so
Nuxt takes `azionUi()`; `init` edits a plain `nuxt.config` (with a dry-run diff) and refuses any
other shape with the lines to merge; `require-authoring-standards` stays in the consumer presets
and accepts a tagged file header.

## Status after the a11y-sweep lane (2026-12-10)

Done (decisions F12-AX-1 to F12-AX-12 in `DECISIONS.md`): the a11y harness now also runs axe
`label-content-name-mismatch` (label in name, WCAG 2.5.3), which axe marks experimental and the tag
filter had skipped. The sweep over every block and example, light and dark, found that rule on the
focused bar account button, the Sources and Citation chips, the LogViewer level toggles, the
ConversationHistory group headers, the Trace timeline bars, the story card links of
`StoryIndexSection` and `ClientStoryColumnsSection` and the `+N` hostnames button of
`detail/detail-resource`, and `color-contrast` on the Monaco bracket colours and on a Meter value
past its limit. Each is fixed in the component or block, with a test that fails without the fix.

- Keyboard: focus reaches the page heading after a route change from the command palette or the
  compact drawer (F12-CS-1), immediate or late; a row menu's Delete confirmation closes on `Esc` and
  focus returns to the row's actions trigger; tabs follow the shared tabs pattern check; dialogs and
  drawers return focus to their trigger.
- The `region` and `empty-table-header` rows were fixed by lane kit-fixes (F12-KF-3); the re-run finds
  neither.

What the harness does not count as a finding, and why (F12-AX-8, F12-AX-12):

| Case | Reason |
| --- | --- |
| A tree parent row | axe reads the child rows inside it as its label; the row's own words are in its name |
| A conversation row with its metadata | the metadata is the row's `aria-describedby` description, not its label |
| A link around an illustration (`MediaSplit` media link) | the words drawn in the `svg` or `role=img` are part of a picture, not the link's label |
| A media link around an inert console mock-up (`MediaSplitSection` widget) | the mock-up is an `inert`, `aria-hidden` picture of a console; the link repeats the band's primary action and takes no focus |
| The account switcher of `shell/shell-console` | the initials belong to the `Avatar`, a `role=img` already named by the account; the account name it shows is in the button's name |
| Monaco view lines reported `incomplete` for contrast | the layered DOM defeats axe's background lookup; `code-editor-monaco.test.ts` measures every token at 4.5:1 in both themes instead |
| A middle dot between two words | axe keeps `·` as text, so the dot is drawn as generated content |

## Status after the followups-sweep lane (2026-12-10)

Every item still open in this file, in ROADMAP and in the lanes not merged yet is now one list,
classified, in `contributing/docs/reviews/f12-open-items.md` (decisions F12-FU-1 to F12-FU-4). Done
here: the shell's Create links to the create hub, and its guidelines name the source of Create,
Agent and the status foot (the P2 row "Shell regions marked required"); the first-use command size,
Home's loading owner, the drawer opened from a URL flag, two breadcrumbs on one page and the
`fieldset` wrapper (V1.1 and V1.2). The account button's initials against its name (V2.1) was tried
and left for the owner: axe compares the visible text, so hiding the avatar does not satisfy it.

## Status after the block-states lane (2026-12-10)

Done (decisions F12-BS-1 to F12-BS-4 in `DECISIONS.md`):

- **Query editor, tables not available (V1.2 reduced states).** `view/view-query-editor` takes
  `tablesUnavailableReason` and draws Tables not available with Open editor and Retry, in the
  pane and the side panel, instead of No tables yet (variant TablesUnavailable).
- **Read-only rule list (V1.2 read-only).** `view/view-rule-list` takes `readonly` and
  `readonlyReason`: a Read-only tag and notice, no reorder, switch, edit or Add rule (variant
  Readonly).
- **Function editor loading (V1.2 loading).** `edit/edit-function` has Loading and LoadError on
  the block data contract (`loading`, `error`, `retry`; the save flags are now `saving` and
  `saveError`), and its guidelines say where the `h1` goes.

Still open from V1.2 and V2.3: the read-only version of a resource whose editing lives on the
Settings tab, the FunctionInstance drawer's pending and load-error states, and the V2.3 tooling
items (the Nuxt `~` type import, stale checksums, baselines of the non-default states).

## Status after the reduced-states lane (2026-12-10)

Done (decisions F12-RS-1 to F12-RS-6 in `DECISIONS.md`), each with a test, its `block.json` and
guidelines, and the API gap in `API_V6_GAPS.md`:

- **First use with one method and no promos (V1.2 reduced states).** `state/state-first-use` takes
  `methods` and `promos`; one way in makes its button the primary and no promo row is drawn
  (variant SingleMethod).
- **A server list that cannot filter by a column it names.** `view/view-table` takes
  `filterableKeys` and passes it to `CollectionControls`; the filter offers only those, a note
  names the rest, the columns stay.
- **Download CSV in server mode.** `view/view-table` takes `exportAll` and writes every match;
  without it the button reads Download this page as CSV.
- **A version page that cannot tell which version serves.** `detail/detail-version` takes
  `liveUnknownReason`; a built version offers Deploy behind a confirmation, never Revert or a
  Deployed tag (variant LiveUnknown).
- **Create route with no form or no create endpoint.** The new `state/state-create-unavailable`
  (variant NoEndpoint).

Still open from V1.2 reduced states: the shell without an agent or system status, and the rule
list without `active` or a locked rule.

## Status after the block-states-2 lane (2026-12-10)

Done (decisions F12-BS2-1 to F12-BS2-5 in `DECISIONS.md`):

- **Read-only version settings (V1.2 read-only).** `detail/detail-version` draws the Settings tab of
  a version that is not a draft as values with a Read-only tag and a notice (`readonlyReason`), not
  as disabled controls (variants Deployed, UnknownState).
- **FunctionInstance drawer (V1.2 loading).** `create/create-drawer` takes `edit-key`,
  `instance-loading` and `instance-error` and emits `edit` and `retry`: skeletons, or a danger
  alert with Retry, and Save disabled with its reason (variants InstanceLoading, InstanceError).
- **V2.3 tooling.** `doctor` warns on a `defineProps` type imported through a Nuxt alias; `check`
  ignores a copy already equal to the canonical block, and `diff --rehash` (named `--accept` until F13-RF-CLI-1) refreshes the recorded
  checksums; a variant marked `"visual": true` gets styled baselines at light 1280 and dark 390.
  Left: the baselines of the 28 marked states are recorded only by `/baselines-regenerate` on a
  pushed branch (until then those shots report as pending, not failed), and the other non-default
  states wait to be marked.

## Status after the console-calls lane (2026-12-10)

Decided by the best recommendation and built (decisions F12-CC-1 to F12-CC-7 in `DECISIONS.md`);
`contributing/docs/reviews/console-calls-memo.md` (in git at 855e584364) gives one paragraph per call (what, why, how to
revert) for the owner to confirm. These are the rows of "Left" in the P1 and P2 lane status, and
the matching rows of "P1: decisions for maintainers":

- Detail page header (F12-CC-1): one `h1` per tabbed page, the resource name, before the tabs (screen-reader only where the breadcrumb shows it); a tab's heading is a level 2 through the new `PageHeader` `headingLevel`, so the Settings tab of `edit/edit-resource` no longer draws a second `h1`. Test: `src/test/blocks/tabbed-page-headings.test.ts`.
- Active tab (F12-CC-2): the tab lives in `?tab=`, not in a path segment, because a path change runs the shell's route focus (F12-CS-1) and would pull focus off the tab list. This departs from the earlier recommendation of one route per tab, for that reason.
- Create label (F12-CC-3): sentence case everywhere (`Create function`); the skills now match the blocks.
- Empty list (F12-CC-4): `state/state-first-use` for an empty first-level module list with ways to start, the empty card for every other list.
- Validation timing (F12-CC-5): `SchemaForm` validates on submit by default; the earlier recommendation (keep `blur`, state the exception) was not taken, because the form pattern's own timing is the better default and SchemaForm is unreleased.
- Rail depth (F12-CC-6): the sample conforms; the rule now says a group title is a category and the threshold counts one product's resources.
- `TableCellStatus` against `StatusIndicator` (F12-CC-7): `TableCellStatus` renders a `StatusIndicator`, gains `loading` (the V2.1 "`TableCellStatus` loading" item) and drops `icon`; a category is a `Tag`. A job outcome is a status too, so the earlier split (a `Tag` for a job outcome) was not kept: one look per fact.
  Not done here: `useReferenceLabels` / `TableCellReference` / `TableCellCategory`, the shell regions, the block copy catalogs, the axe `region` row, the consumer preset, skill reference files and the other V2.1 and V1.2 rows stay as listed above. The visual baselines of the tabbed blocks (screen-reader headings only, no pixel change expected) and of every status column (dot instead of chip) need a refresh after merge.

## Status after the a11y-rerun lane (2026-12-10)

Done (decisions F12-AR-1 to F12-AR-5 in `DECISIONS.md`) on the merged tree (19c7ef1b4):

- The "re-run the a11y harness over the console blocks" item from the console-shell lane is closed. All 80 console blocks pass the light, dark, media and open passes after two block fixes: the settings-loading state of Connectors and Custom Pages is a named busy status, and the Environment policy notice is a list item. Tests: `view-connectors.test.ts`, `view-custom-pages.test.ts`, `detail-environment.test.ts`.
- The ARIA snapshots: the existing ones still match; `screen-reader.test.ts` › console blocks now pins the shell's landmarks (the Sidebar `nav` of F12-KF-3, the header, the main) and the header tree.
- The header account button was read twice after the merge ("AC, Amy Chen, AC, Amy Chen, account menu"). `ConsoleLayout` now passes the label alone; `AppHeaderAccount` writes the name (`AC, Amy Chen, Account menu`, F12-OC-4).
- `MultiSelect` has its own Ctrl Enter test (the V2.1 item left by lane PV).
