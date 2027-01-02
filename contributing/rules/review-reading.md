---
paths:
  - 'contributing/skills/ui-craft/**'
  - 'contributing/hooks/lib/component-categories.mjs'
  - 'packages/ui/scripts/check-reading-list.mjs'
  - 'packages/ui/blocks/**/block.json'
  - 'skills/*/SKILL.md'
---

# Rule: review reading: each kind of piece has its reading list

The `ui-craft` review is required on every new or changed component, example, block, demo and docs
page. It used to send every review through the same 17 skills, so a review of a button read about
tables. Now one table says what to read for each kind of piece:
[`reading-list.json`](../skills/ui-craft/reading-list.json). People read it as
[`reading-list.md`](../skills/ui-craft/reading-list.md), which the script writes.

## The rule

1. **Every kind has a row.** A kind is a component category (`component/chart`), a block group
   (`block/view`), `example`, `demo` or `docs-page`. A new category or group adds its row in the same
   pull request.
2. **A row has 3 to 6 skills and its questions.** `quick-cleanup` and `verify` are in every row. The
   other skills are the ones whose subject the piece holds.
3. **Every visual skill has a reader.** A consumer skill in `skills/` is in at least one row, or in
   `notVisual` with the reason. A new skill says in `skills` when it is read.
4. **Nothing is hidden.** The page lists, per skill, which kinds read it and why the others do not.
   A rule a kind no longer reads about still holds: the gates and the questions of every kind check it.
5. **The pull request says what was read.** One line per kind of piece changed:
   `Read for component/chart: azion-ui-quick-cleanup, azion-ui-data-viz, ...`. The row is the least; naming more is fine.

## The commands

| Command | Does |
| --- | --- |
| `pnpm --filter @aziontech/ui check:reading-list --changed` | prints what to read and answer for the files this branch changed |
| `pnpm --filter @aziontech/ui check:reading-list --changed --pr` | prints only the lines for the pull request |
| `node packages/ui/scripts/check-reading-list.mjs --kind block/view` | the same for one kind |
| `node packages/ui/scripts/check-reading-list.mjs --write` | writes `reading-list.md` after an edit of the JSON |
| `pnpm --filter @aziontech/ui check:reading-list` | the gate: rules 1 to 4, and the page in sync |

## Enforcement

`check:reading-list` is the `reading-list` gate: it blocks on the branch and on the pull request.
`check:review-record` reads the pull request text for rule 5. It warns until 2027-01-29 and blocks
from that day, by itself: the date is `REVIEW_RECORD_BLOCKS_FROM` in
[`reading-list.mjs`](../../packages/ui/scripts/lib/reading-list.mjs), the one place to change it. After
you fix the text, push, or close and reopen the pull request, so a new run reads it.

- **Do:** change the row when a review keeps finding something its skills do not cover.
- **Don't:** add a skill to every row to be safe. Six is the limit; a row that lists everything is
  read by nobody.
- **Don't:** remove a skill from a row without its reason in `readWhen`.
