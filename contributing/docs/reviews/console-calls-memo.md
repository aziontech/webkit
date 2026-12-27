> **Historical (2026-12-10).** All seven calls are confirmed and recorded in [`DECISIONS.md`](../DECISIONS.md) as F12-CC-1 to F12-CC-7.

# Console calls: the review's open questions, decided

The console review (`contributing/docs/CONSOLE_REVIEW_FOLLOWUPS.md`) left six items that needed a
maintainer's call. Each one was decided by the owner's standing rule: the highest UI standard,
industry practice, and consistency with the kit's specs. Each one is built, and recorded as
F12-CC-1 to F12-CC-7 in `contributing/docs/DECISIONS.md`. Every paragraph below says what changed,
why, and how to revert it. Each call is its own commit on `fase12/console-calls`, so a revert is
one `git revert`.

**Status: confirmed (2026-12-10).** All seven calls are confirmed as built (F12-OC-2). The revert
notes below stay as the way back if a later review reverses one.

## Detail page header (F12-CC-1)

**What.** A tabbed detail page has one `h1`, the resource name, before its tabs. It is
screen-reader only where the breadcrumb already shows the name. The heading inside each tab is a
level 2: `PageHeader` gains `headingLevel` (`1 | 2`, default 1), or the tab uses a `Subheader`.
`detail-resource`, `detail-version`, `detail-dns-zone`, `edit-resource` and `view-query-editor`
follow it, and a new test checks that ten tabbed pages each have exactly one `h1`.

**Why.** WAI and GOV.UK expect one `h1` per page, naming what the page is about. Before this
change, each tab drew its own `h1`, so the page's name changed with the tab, and the shell's route
focus landed on the tab's title instead of the resource.

**Revert.** Revert commit `4d356fce0`. That drops `headingLevel` (page-header spec v10) and the
screen-reader headings. The alternative is a visible name row above the tabs on every detail page.

## Active tab (F12-CC-2)

**What.** The active tab lives in the query (`?tab=versions`), not in a path segment.

**Why.** `ConsoleLayout` moves focus to the new page's `h1` on every path change (F12-CS-1). With
one path per tab, each tab press would pull focus off the tab list. The query keeps the tab in a
shared link and on reload, without a route change.

**Revert.** This change is in the same commit as F12-CC-1. To use path segments instead, change
the block hrefs and guidelines back to `/<resource>/<tab>`, and teach `ConsoleLayout` to skip
route focus when only the last segment changes.

## Create label casing (F12-CC-3)

**What.** Create and add labels are sentence case (`Create function`, `Add domain`). Product names
keep their capitals.

**Why.** 84 blocks already used sentence case, as do Cloudscape, Material, Atlassian and GOV.UK.
Only a few skills still asked for the entity's title case.

**Revert.** Revert commit `0bed14c9d`. This change is documentation only; no component reads the
label.

## Empty list state (F12-CC-4)

**What.** The screen follows the data:

- An empty first-level module list that has ways to start renders `state/state-first-use`, with no
  toolbar.
- Every other empty list renders the empty card in the table's place.
- A search that matches nothing keeps the toolbar and says `No matching <resources>`.

**Why.** Cloudscape and Polaris split the same way: first use is a page, while an empty
collection is a state of the table. Always showing the first-use screen would hide the toolbar on
tabs and sub-lists. Always showing the card would give a new account nothing to start from.

**Revert.** Revert commit `af75bcfa6`. This change is documentation only.

## Validation timing (F12-CC-5)

**What.** `SchemaForm` validates on submit by default. Errors appear after the first submit, then
clear as each field is fixed. `blur` and `input` remain options.

**Why.** Following "reward early, punish late" (GOV.UK, Nielsen Norman Group), a field is not
marked wrong while the person is still filling the form in. `SchemaForm` is new in 6.0, so the
default changes without a breaking release.

**Revert.** Revert commit `d5694fb2b`, which restores spec v9 and the `blur` default. Alternatively,
pass `validate-on="blur"` where one form needs it.

## Rail depth (F12-CC-6)

**What.** The wording now says that a level 1 group title (Build, Secure, Store, Observe) is a
category of products. It holds as many product rows as the category has, and the three-resource
threshold for a drill row counts one product's resources. The shell-console sample already
followed this rule; no code changed.

**Why.** Read the other way, every category with more than three products would need a drill row,
which is a third level that the rule forbids.

**Revert.** Revert commit `447068c9a`. This change is documentation only.

## TableCellStatus and StatusIndicator (F12-CC-7)

**What.** `TableCellStatus` renders a `StatusIndicator`: a severity dot and the word. It gains
`loading` (a spinner, and an ellipsis on the word) and drops `icon`. The empty dash and the
`neutral` default stay. A category in a cell is a `Tag`, so the shell-console account switcher's
type column now uses one.

**Why.** Before this change, one fact had two looks: a dot on detail pages and a chip in tables.
A chip on every row also spent the one chip the tables skill allows per row. Cloudscape, Vercel
and GitHub show a status as a dot and a word. `TableCellStatus` is new in 6.0, so removing `icon`
is not breaking.

**Revert.** Revert commit `567906f77`, which restores table spec v30 and the `Tag` rendering.
Visual baselines for every status column change with this call, and change again on a revert.
