---
name: ui-craft
description: Contributor review gate for Azion UI itself — required on every new or changed component, example and block before its PR opens. Umbrella for UI taste and PRO UX on @aziontech/ui. Explains the 3 principles and the non-negotiable rules, then routes to the focused skills — mechanics (usage), structure (ux-heuristics, ui-states, form, create-surface, errors, tables, lists, navigation, microcopy), layout (the page container system), foundation (quick-cleanup), cross-cutting quality (theming-dark-mode, data-viz), polish (motion-polish, final-polish), verification (ui-verify), and adoption.
status: active
last_updated: 2026-12-28
scope: ui
enforced_by: [review]
---

# Skill: ui-craft

Part of [Build a component or a block](../../docs/BUILD_GUIDE.md), step 9 (`ui-craft` review): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

## Purpose

Make what Azion UI ships (components, their examples, and the blocks or screens agents copy) look and
feel like the design system intended: technical, minimal, polished, PRO-UX-first. This is the **map**
to a pack of focused skills: it carries the shared principles and routes each review to the skill
that owns the detail.

**Audience: people and agents developing Azion UI.** It lives in `contributing/skills/` and does not ship to
consuming projects (they start from `azion-ui-usage`). Every new or changed component, example or block
runs the review below before its PR opens; the findings go into the PR description. The
child skills are the consumer skills at the repository root: read them from `skills/azion-ui-<name>/SKILL.md` (the route `/azion-ui-states` is
`skills/azion-ui-states/SKILL.md`). A changed component's review covers every block that imports
it: find them with `grep -rl "@aziontech/ui/<name>" packages/ui/blocks`. On those blocks the review is read-only:
fix only a regression this change caused (a block that looked right on the base and looks wrong
with the change), and list every other finding in the PR with its reason, for its own issue. A
component PR never edits a block to clear an older finding.

## Start here: a screen begins from a block

Before any phase below, find out whether the screen already exists as an Azion UI block. Ask the
`azion-ui` MCP: `search_blocks` with the screen in plain words ("login", "account settings",
"delete confirmation"), then `get_block` with the best id. Copy that SFC and change only the
content; the routing below then reviews what you built. Only when no block fits, compose the screen
from components (`suggest_component`, `get_component`). A marketing band is a page section, not a
block (rule `azion-ui-sections`).

## How to use

- `/ui-craft`: apply the principles below to all UI work in this conversation and route to the
  right child skill for the task at hand.
- `/ui-craft <file>`: run the review of one piece (mandatory for a new or changed component,
  example or block):
  1. Print what to read: `pnpm --filter @aziontech/ui check:reading-list --changed` for the files the branch
     changed, or `node packages/ui/scripts/check-reading-list.mjs --kind component/chart` for one
     kind. It comes from [`reading-list.json`](reading-list.json), shown as a page in
     [`reading-list.md`](reading-list.md): 3 to 6 skills per kind of piece, and the questions the
     review answers.
  2. Read every skill of the row, and only those. The row is the least you read: when the piece
     holds something another skill covers (a card with a chart), read that skill too.
  3. Answer every question of the row, for the piece and each of its examples or variants.
  4. Put the findings in the pull request under one heading per skill, in the order of the
     progression below, with the `Read for <kind>: ...` line of each kind (the command prints it
     with `--changed --pr`). `check:review-record` looks for that line.

  On a component that draws no screen (an inline atom, a tag), skip the "Start here" block search.

A skill outside the row is not a rule that stopped counting: the non-negotiable rules below, the
questions every kind answers and the gates hold for every piece.
[`reading-list.md`](reading-list.md#what-each-kind-does-not-read-and-why) says which kinds no
longer read each skill and why. A new component category or block group needs its row in the same
pull request ([`review-reading`](../../rules/review-reading.md)).

## The 3 principles

1. **Tech language.** Infrastructure-grade product UI: copy and visuals are precise, calm, and literal.
   No emoji-as-decoration, no marketing fluff inside the product.
2. **Minimal and polished.** Remove before you add. Every element earns its place; ornament is the
   exception that has to justify itself.
3. **PRO UX first.** Get flow, states, and feedback right before any aesthetic pass. A beautiful
   screen with a missing empty/error/loading state is not done.

## The non-negotiable rules (detail lives in the owning skill)

1. **Components only**: compose from `@aziontech/ui`; never hand-roll a button/input/modal/
   dropdown the system ships. (Find them via the Azion UI MCP `suggest_component` or
   `node_modules/@aziontech/ui/catalog.json`.) See `/azion-ui-usage`, `/azion-ui-adoption`.
2. **Tokens only**: color, typography, shape, spacing, shadow come from `@aziontech/theme`; no hex,
   `rgb`, `hsl`, or Tailwind palette. See `/azion-ui-quick-cleanup`.
3. **Typography hierarchy**: only the `text-*` tokens, never inverted (`text-heading-* >
   text-body-* > text-label-* > text-overline-*`). See `/azion-ui-quick-cleanup`.
4. **Spacing rhythm**: one `--spacing-*` step, applied consistently. See `/azion-ui-quick-cleanup`.
5. **One content column**: inside a vertical list (nav rail, menu, settings list, any stack of rows),
   **every row's content starts on the same x**, whatever the row is. A section title's text, a row's
   leading glyph, and a row with no glyph at all all begin on that one column; a row that reserves a
   glyph box pads by the column minus the glyph's own centring, so the glyph (not the box) lands on
   it. Nesting shifts the whole column by exactly one indent step, so the alignment cascades at every
   depth instead of being re-derived per level.
   Three things follow, and each is a real bug when skipped:
   - **Never reserve an empty glyph box.** A box with no glyph in it misreports where the row's
     content starts: the label sits off the column its siblings hold, and anything drawn from that
     content (a tree rail, a hover surface) anchors to blank space. Render the box only when there is
     a glyph.
   - **Derive the indent from tokens, never a literal.** Hold the step and the column in two custom
     properties and compute everything else from them, so an elbow or rail cannot come unstuck from
     the rows it connects. Avoid any `--spacing-*` token that is redefined at a breakpoint: the
     column would drift as the viewport grows.
   - **Structure lines live in the gutter, never over a row.** A tree rail, elbow or depth guide
     stops at the row's box edge, not at its text. The row's hover and selected surfaces fill that
     box, so a line drawn any further is painted underneath them and reads as a glitch on exactly
     the states a user interacts with.
   - **Verify it by measuring, not by looking.** Read the rendered `x` of each row type and assert
     they are equal, and assert a rail's right edge never exceeds the row surface's left edge. A 4px
     break is invisible in review and obvious in production.
6. **Contain the page**: a page carries a `layout-*` column class, a boundary and the two rhythm
   steps; never a hand-rolled `mx-auto max-w-*` and never a raw `px`/`rem` width. The full container
   system (measure, boundary, rhythm, the site frame) lives in `/azion-ui-layout`.
7. **Token motion only**: `animate-*` utilities + `duration-*`/`ease-*` tokens, with a
   `motion-reduce:*` escape; no animation library. See `/azion-ui-motion-polish`.
8. **Accessible by construction**: labels, focus, ARIA state, target size. See `/azion-ui-form`,
   `/azion-ui-verify`.
9. **Works in both themes**: style through role tokens so light and dark need no per-theme edits.
   See `/azion-ui-theming-dark-mode`.
10. **One shape per recurring element, built once**: a name that leaves the screen, a domain cell, a
    category chip: each is **one shared component** composed everywhere, never markup re-typed per
    call site. Re-typed markup does not drift on one axis, it drifts on all of them at once: a
    dozen copies of the same link turned into four glyphs, four icon sizes, two underline states and
    a tooltip on two of twelve. The tell is a `<template>` you could paste into another file
    unchanged; extract it instead. Details in `/azion-ui-tables`.
11. **The rail navigates; a page has only tabs**: the rail holds two levels at most (a product's
    resources on level 1 when it has 3 or fewer, a drill level when it has more), and a page has
    only its `PageTabs` (at most 7), never a menu. A destination appears once per screen, the rail never routes into a resource, and every level's active row agrees with
    the route. Details in `/azion-ui-navigation` (rule `azion-ui-navigation-levels`).

> Accessibility is enforced by the shipped `accessibility` rule and verified at runtime by
> `/azion-ui-verify` (axe on the rendered screen).

## Keyboard

Every new or changed block, example and console-facing component holds the console keyboard
contract (consumer rule `rules/azion-ui-keyboard.md`, owner decision KB01). Check it with the keyboard
alone before the PR opens; the `keyboard` check of the styled visual suite drives the same keys over
every block and demo, and each overlay and list component's browser test covers the keys inside it.

- **Focus on open.** A task (create page, form drawer or dialog) opens with focus in its first
  field; a browse page (list, detail, settings) opens with focus on its `h1` (`tabindex="-1"`, no
  ring drawn on the heading).
- **`Esc`.** Closes the top layer only (menu, then dialog, then drawer, through the shared overlay
  stack). On a full-page task it is Cancel, through the unsaved-changes guard; on a browse page it
  does nothing.
- **Submit and save.** `Enter` submits a short single-line form; `⌘ Enter` (`Ctrl Enter` off Apple)
  submits from a textarea, the code editor, a form dialog or drawer and a create page, with `Kbd`
  on the primary (never on Hide, Close, Done, Cancel or a confirm); `⌘ S` (`Ctrl S`) saves a page that has a `SaveBar`
  and prevents the browser's save.
- **Search and help.** `⌘ K` is the layout's palette only; `/` focuses the page's search field when
  it has one; `?` opens the list of every shortcut the screen answers, and nothing is missing from it.
- **Lists and tables.** Arrows move between rows, `Enter` opens, `Space` selects, `Delete` asks
  first; after a delete focus moves to the next row, else the previous one, else the list.
- **Focus after an action.** Closing returns focus to the trigger; focus never lands on `body`.
- **Typing is safe.** No single-key shortcut fires in an `input`, `textarea`, `contenteditable` or
  combobox, or with a modifier held; no shortcut takes a key the browser or a screen reader needs.
- **Shown where offered.** A menu item or bar that has a shortcut prints it with `Kbd` and sets
  `aria-keyshortcuts` on its control; never plain `Cmd+S` text, never one platform's key hard-coded.

## The progression — route by phase

Review in this order; polish amplifies a sound structure, it can't rescue a broken one. Read only
the skills in the reading list of the piece's kind: this table gives their order and what each one
is for.

| Phase      | Goal                                                                                                                                      | Skill                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Start      | The whole screen from its block: `search_blocks` → `get_block`, change only the content                                                   | `azion-ui` MCP                |
| Mechanics  | Import path, tokens, tree-shaking                                                                                                         | `/azion-ui-usage`             |
| Structure  | Right component + Nielsen heuristics; the 3 states must exist                                                                             | `/azion-ui-ux-heuristics`     |
| Structure  | Full loading/empty/error/partial state surface + async scope-lock & toasts                                                                | `/azion-ui-states`            |
| Structure  | Accessible forms: fieldset/legend, submit-time required/invalid                                                                           | `/azion-ui-form`              |
| Structure  | Where a create lives: page vs drawer, the Advanced band, the commit bar                                                                   | `/azion-ui-create-surface`    |
| Structure  | Where a failure goes: the field, a section Alert, a toast, the auth card                                                                  | `/azion-ui-errors`            |
| Structure  | Data tables: data-driven `<DataTable :data :columns>`, toolbar, internal scroll, cell recipes — the cross-resource link every screen uses | `/azion-ui-tables`            |
| Structure  | The index page around the table: one band, search vs filters, the chip filter bar                                                         | `/azion-ui-lists`             |
| Structure  | The two console shells; one AppHeader; user always visible; one navigation per level                                                      | `/azion-ui-navigation`        |
| Structure  | Every string: punctuation, sentence case, label vs message, one word per concept                                                          | `/azion-ui-microcopy`         |
| Layout     | The page container system: measure, boundary, rhythm, the site frame                                                                      | `/azion-ui-layout`            |
| Foundation | Deslop: components-only, tokens-only, typography hierarchy, spacing rhythm                                                                | `/azion-ui-quick-cleanup`     |
| Quality    | Both themes work with zero per-theme edits                                                                                                | `/azion-ui-theming-dark-mode` |
| Quality    | Charts mapped to tokens: form by question, palette, anatomy                                                                               | `/azion-ui-data-viz`          |
| Polish     | Smooth motion with tokens only                                                                                                            | `/azion-ui-motion-polish`     |
| Polish     | The "feels finished" cross-screen sign-off, incl. an earned delight moment                                                                | `/azion-ui-final-polish`      |
| Verify     | Drive the screen: both themes, widths, console, axe/a11y, states                                                                          | `/azion-ui-verify`            |
| Migrate    | Adopt Azion UI incrementally in an existing app; coverage scorecard                                                                       | `/azion-ui-adoption`          |

## When to invoke

- Building or reviewing a product screen/flow-diagram that consumes `@aziontech/ui`.
- The user asks for "polish", "make this feel better", "deslop", "is this good UX", "review this UI".
- You're about to write UI on top of Azion UI and want the constraints and the right child skill loaded.

## Definition of Done

- [ ] Every skill in the reading list of the piece's kind was read (structure before polish), every
      question was answered, and the PR names what was read.
- [ ] Every component is from `@aziontech/ui`; every visual value is a token.
- [ ] Structure is sound (states, feedback, a11y) before any polish or delight was added.
- [ ] Every filter sits above everything it changes and changes nothing above it (rule
      `azion-ui-page-layout`).
- [ ] The keyboard contract holds (focus on open, `Esc`, `⌘ S`, `/`, `?`, list keys, nothing fires while typing).
- [ ] The screen was verified for real (`/azion-ui-verify`), not assumed: both themes, no console errors.
