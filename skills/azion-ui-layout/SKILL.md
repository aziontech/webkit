---
name: azion-ui-layout
description: How a page built on @aziontech/ui gets its width, its inset from the app chrome and its vertical rhythm. Fixes the three-level page shape (boundary, parent section, band), the six measures and what picks one (the payload, never the URL), the two rhythm steps and the floor between two regions; its reference files hold the boundary with sticky bars and the control cap of a field row, the marketing site frame, and the device contract (viewport variants for the shell, container queries for anything that can sit in a drawer, split view or card, touch targets, reflow at 320 px). Everything comes from the `layout-*` utilities and tokens in @aziontech/theme: a page never writes its own `mx-auto max-w-*`, and full-bleed is the absence of a column class, not a `w-full`. Use when building any page, adding a sticky action bar, wondering how wide a page should be, or reviewing a page whose column drifts left, whose bar misaligns with the body it submits, or whose sections breathe unevenly.
status: active
last_updated: 2026-12-27
scope: general
enforced_by: [azion-ui-styling, azion-ui-tokens, azion-ui-direction, ui-verify, review]
---

# Skill: azion-ui-layout

## Purpose

A page makes exactly three layout decisions: **how far its content sits from the app chrome**
(boundary), **how wide the content column may get** (measure), and **how far things sit from each
other** (rhythm). `@aziontech/theme` ships all three as `layout-*` utilities and tokens, so a page
_names_ its decisions instead of re-deriving them.

This matters more than it sounds. A hand-rolled `mx-auto max-w-(--container-7xl)` is correct on the
page you write it on and wrong on the next one, because nothing ties the two together: one page caps
at `7xl`, the sibling tab caps at `6xl`, the sticky footer under them caps at neither, and the
buttons drift right of the form they submit. Naming the decision makes alignment structural: the
scrolling body and its action bar align because they carry the same class, not because two numbers
happened to match.

## How to use

- `/azion-ui-layout`: shape any page in this conversation with the system below.
- `/azion-ui-layout <file>`: review that page: per gap report the quoted line, the rule it breaks in
  one sentence, and the concrete fix.

Related: [List pages](../azion-ui-lists/SKILL.md) (the index page this shape carries) ·
[Create flows](../azion-ui-create-surface/SKILL.md) (page vs drawer, and the commit bar that must
align with its form) · [Navigation](../azion-ui-navigation/SKILL.md) (the shell that owns the boundary
on a padded page) · `/azion-ui-quick-cleanup` (tokens, typography, spacing scale).

## When to invoke

- Starting any new page, or asking how wide it should be.
- Adding a sticky action bar, tab bar, or footer under a scrolling body.
- Reviewing a page whose content drifts to the left edge on a wide screen, whose bar misaligns with
  the body above it, or whose sections breathe unevenly.
- You are about to write `mx-auto`, `max-w-`, `w-full`, or a page-level `p-(--spacing-*)`.
- The page changes width between two states (empty vs populated) or between two sibling tabs.

## Read next

This page decides the width, the inset and the rhythm of any page. Open one more file when the task
needs it. Sections keep their numbers across the files.

| Your task | Open |
| --- | --- |
| Add a sticky bar, fix a column that does not line up, size the control of a field row (3, 5, 7) | [The boundary, sticky bars and field rows](references/boundary-and-bars.md) |
| Build a marketing page: the framed column, the bar, card grids, the footer (6) | [The site frame](references/site-frame.md) |
| Make a layout hold on a phone, in a drawer or in a split view; touch targets and reflow (8) | [Devices](references/devices.md) |
| Review a file | [Reviewing a page layout](references/review.md) |

## 0. The app layout owns the chrome; a page is its body

Everything in this pattern is about the page **inside** the app's layout. The chrome around it is one
component, composed once in `App.vue` around `RouterView` (or in the one parent route component
around the routes that share it):

- **Console:** `ConsoleLayout`: rail, header, breadcrumbs, ⌘K palette, account. It renders the
  `<main>` and pads nothing: the page body carries its own boundary and measure
  (`layout-boundary` + `layout-column` on a list or form; a detail page opens flush on `PageTabs`).
- **Site:** `SiteLayout`: `SiteHeaderSection`, the page's sections in its `<main>`,
  `SiteFooterSection` last.
- **Docs:** `DocLayout`: sticky header and rails around the article; the document scrolls. The
  article's anchored `DocHeading`s fill the outline rail on their own; the page passes nothing up.

A page never renders `AppLayout`, `Sidebar`, `AppHeader`, `SiteHeaderSection`, `SiteFooterSection`, a
`Command` palette or a second `<main>`. A copied block that still inlines a shell gives you its
`<main>`'s content and nothing else.

## 1. Three levels, and no fourth

Every page is the same three nested decisions. Each level owns exactly one, and no level restates
another's.

```vue list-page.vue
<template>
  <!-- the page body, in the layout's <main> -->
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <PageHeader title="Applications" />

    <section class="layout-section-start flex flex-col gap-(--layout-section-gap)">
      <section class="flex flex-col gap-(--layout-group-gap)">…</section>
      <form class="flex flex-col gap-(--layout-group-gap)">…</form>
    </section>
  </div>
</template>
```

- **The heading** is `PageHeader` (`@aziontech/ui/page-header`): the page's only h1, its
  description, and the page's own actions. A band inside the page is titled by a `Subheader`
  (`@aziontech/ui/subheader`), or by a `SettingsGroup` (`@aziontech/ui/settings-group`)
  on a settings page: never by a second hand-written header block.
- **The boundary** (`layout-boundary`) sets the page's inset from the app chrome: sides, top and
  bottom, and its top inset is the space above the heading.
- **The parent section** spaces the sections inside it with `--layout-section-gap`. Every page carries
  one, whether it holds one section or seven, so the shape reads the same everywhere and a second
  section needs no rework.
- **Each section** spaces its own parts with `--layout-group-gap`: its title over its card, its
  controls row over the table those controls narrow.

**The page stack never carries a vertical `gap`.** It holds the heading and one element below it, and
that element carries the step. A `gap` is right on the parent section (within it, every child _is_ a
section, so one rule spaces them all) and wrong on the page stack (the heading and the parent are
different kinds of thing).

**`layout-section-start` goes on exactly one element per page stack**: the parent section directly
below the heading. Never on a section _inside_ the parent: `gap` and `margin` both apply in a flex
column, so the two add up and that section lands lower than its siblings.

It is safe to carry unconditionally. The utility zeroes its own margin when it happens to render
first, so a page with no heading, or one whose opening band is a `v-if`, opens at exactly the
boundary step. `v-if` bands are absent from the DOM, so `:first-child` reads the rendered truth.

## 2. The measure — six columns, picked by the payload

A page does not pick its own `max-w-*`. It carries one of six column classes, chosen by **what the
page's payload is**.

| Class | Measure | Today | Payload |
| --- | --- | --- | --- |
| `layout-column` | `--layout-measure` | 1620px | **The standard page container.** Lists, home, product overviews, detail dashboards |
| `layout-column-focused` | `--layout-measure-focused` | 1024px | One task, still multi-column — a deploy hero, a running log, a review column |
| `layout-column-form` | `--layout-measure-form` | 1024px | Settings and in-page edit forms — a single stacked column of fields |
| `layout-form-create` | `--layout-measure-form-create` | 1192px | Dedicated create pages (also retunes the control cap, [section 7](references/boundary-and-bars.md)) |
| `layout-column-form-single` | `--layout-measure-form-single` | 644px | A single-column create form — one short stack of fields read top to bottom (`Create variable`, `Create team`) |
| `layout-column-content` | `--layout-measure-content` | 876px | Prose — documentation, blog |

`layout-column` is the default. Take a different one only when the payload is **narrower**, never
wider.

Three things worth internalizing about the choice:

- **A single-column create form takes the narrow measure.** When the fields stack one under the other
  (label over control), the form measure stretches a short Key input to a 1000px bar and pushes Cancel
  and Create apart; `layout-column-form-single` holds the stack at 644px. Its `SaveBar` ends at the
  same column: `centered` centres itself, `plain`, `fade`, `docked` and `floating` take
  `column="form-single"`. A create page laid out in label-beside-control rows keeps
  `layout-form-create`, a settings page `layout-column-form`.
- **A form is capped for pairing, not for legibility.** Past ~1200px the extra width lands entirely
  inside the controls: the label sits at the far left of a 1600px row from the input it names, and
  the eye travels the whole measure to pair them.
- **Prose is capped by typography, not by layout.** Past ~90 characters the eye loses the start of
  the next line on the return sweep. That limit has nothing to do with how wide the payload is, which
  is why it is far tighter than every other measure and why it does **not** move when a rail collapses
  and frees up room.
- **The cap is named for the payload, never for the section.** A documentation _article_ takes the
  content measure; the documentation _home_ (a directory of cards, not read line by line) takes a
  wider one. What picks the column is the payload, never the URL.

**Full-bleed is the absence of all six**, never a `w-full`.

**The band picks the class, not the file.** A tab showing a table is measured as data even when the
tab beside it is a form. And within one band the class must be the same everywhere it has to align:
the scrolling body _and_ its sticky bar, or the footer's buttons drift right of the form they submit.

**Keep the measure identical across sibling states.** A page that changes width when the account
gains its first resource reads as two different pages; give the empty state the same column as the
populated one.

### Why the numbers are what they are

The measures are rungs of the shared container ladder: an anchored geometric progression. A page
snaps to the scale; the scale does not bend to a page. If a review asks for "about 1300", the answer
is the rung, not a new number.

**The boundary is padding that rides on the column class**: when `layout-boundary` or
`layout-boundary-inline` sits on the same block as the measure, the cap grows by exactly the inset, so
a self-padded page, a padded pane and a sticky bar all land on the same content column. The mechanism,
the bar sample and the control cap are in
[The boundary, sticky bars and field rows](references/boundary-and-bars.md).

## 4. Rhythm — two steps, and no third

| Token | Today | Between |
| --- | --- | --- |
| `--layout-section-gap` | `--spacing-xl` | the sections of a parent |
| `--layout-group-gap` | `--spacing-md` | the parts inside one section |

That is the whole scale. A third step is how a page starts drifting from its siblings.

The section step is deliberately one stop larger than the boundary step: the page opens tight under
its heading, then separates its sections more firmly than the parts inside any one of them. The space
_above_ the first section belongs to the boundary and the space _between_ sections belongs to the
parent, so either retunes without the other, and every page follows, because no page restates a step.

**Prefer the `gap` form.** The band element is normally the wrapper, and `gap-(--layout-group-gap)` on
it names the group in the markup.

**`layout-group-start` is the fallback** for the one case a parent cannot cover: a group whose parts
are already direct siblings of the page stack, where adding a wrapper is the wrong answer.

A tab strip and its panel are one band too: the panel starts one group step below the strip.
`Tabs.Content` carries that top padding itself (a Markdown `<Tabs>` in `DocMarkdown` renders on it
too), so never add a margin or a `gap` between `Tabs.List` and the panels.

A common miss: a controls row and the table it narrows are **one band**, joined at the group step.
The section step is the gap _above_ the band, not inside it.

**A filter sits above everything it changes, and changes nothing above it.** The eye reads a filter
as acting on what follows it, so a control that also changes content above it (a year picker beside a
chart that also rewrites the metric tiles over the chart) breaks the link between cause and effect. A
page-wide filter opens the band it filters, over every metric, chart and list it narrows; a filter in
a card header narrows that card and what sits below it, never a card above. When a part above must
stay unfiltered, its label says so ("this year", "all categories").

**The group step is the floor.** No two regions of a page: a banner (`Alert`), a card, a framed
table, a section heading: ever sit closer than `--layout-group-gap`. The usual way to break it is a
parent section with no `gap` of its own: a page-level `Alert` above the first `SettingsGroup` lands
flush against that section's heading, because the band only spaces itself from the bands before it.
A banner that speaks for the whole page is a child of the parent section like any band, and the
parent's `gap-(--layout-section-gap)` spaces it. Tighter steps belong _inside_ one unit: a card's
rows, a list's items, a chat message's parts, a label over its own field.

## Hard rules

### Do

- Keep the column class identical across a band's parts that have to align: the scrolling
  body and its sticky bar, and across sibling states of the same page (empty vs populated).
- Put the boundary on a block as **padding**, never margin.
- Carry `layout-section-start` on exactly one element per page stack. Never on a section
  inside the parent.
- Pick the measure from the payload, never from the route, and only ever narrower than
  `layout-column`.
- Reflow at 320 px with no horizontal page scroll.
- Lay facts out with `KeyValueList` at its default `columns`; 3 or 4 only when it spans the page.

### Don't

- Cut the value of a fact with `truncate` or `line-clamp-*`: a long name wraps, a long text takes
  `expandable`, a value people copy takes `CopyText`, on one line.
- Hand-roll a page cap: no `mx-auto max-w-(--container-*)`, no `max-w-[…]`, no `max-w-5xl`
  on a page root. Carry a column class.
- Use `w-full` to mean full-bleed. Full-bleed is the absence of a column class.
- Put a vertical `gap` on the page stack itself.
- Introduce a third rhythm step beside `--layout-section-gap` and `--layout-group-gap`.
- Stack two page regions (a banner, a card, a framed table, a section heading) closer than
  `--layout-group-gap`; the parent section carries its `gap` even when its first child is a banner.
- Let text sit on a border or divider: a block above or below a rule pads both block
  sides, at least `--spacing-2xs` and `--spacing-md` in a card region.
- Write a responsive variant for the boundary or the rhythm: the tokens are already fluid.
- Name a physical side: `ps-`/`pe-`, `ms-`/`me-`, `start-`/`end-`, `text-start`, `border-s`, so the
  same page mirrors under `dir="rtl"` (the boundary, the sticky bar and the field row's control column
  included). `azion-ui/no-physical-direction` blocks `pl-`/`mr-`/`left-`/`text-right`; "left" and
  "right" in this pattern read as "start" and "end" in a right-to-left page (rule
  `azion-ui-direction`).
- Use a viewport variant (`md:`, `lg:`) for a layout inside a band, card or panel; use a
  container variant (`@md:`) so it survives being moved into a drawer or a split view.
- Hand-roll a fixed `grid-cols-3` / `grid-cols-4` of cards whose count varies, pad a list
  to fill the last row, or pick `columns` from the item count: compose `CardGrid` and let its
  default balanced layout fill the rows.
- Wrap `SiteFooterSection` or `SiteHeaderSection` in a bordered or padded `div`; they draw their own
  rules.
- Compose the chrome in a page: one `ConsoleLayout` / `SiteLayout` / `DocLayout` in
  `App.vue`, and every page is only the body of its default slot.
- Cap the app layout: `ConsoleLayout`'s rail, its header and its content region stay
  fluid. The cap lives on the page's own column.
- Size a page body with `calc(100dvh - …)` to fill the space under the header: inside
  `ConsoleLayout` a workspace page puts `data-layout-fill` on its root (lint
  `azion-ui/no-viewport-height-calc`).

## References

- [List pages](../azion-ui-lists/SKILL.md): the index page this shape carries, and the controls-row
  band.
- [Create flows](../azion-ui-create-surface/SKILL.md): where a create lives, and the commit bar that
  must align with its form.
- [Navigation](../azion-ui-navigation/SKILL.md): the app layout (`ConsoleLayout`) and the focused
  creation shell, and the page body inside them.
- `/azion-ui-quick-cleanup`: tokens, typography hierarchy, the spacing scale these derive from.
- [Layout and devices](https://design.azion.run/foundations/devices) on the docs site: every measure
  and utility.
- `@aziontech/theme/layout`: the tokens and utilities themselves.

## How to check it works

- Every rule above holds: the page carries one column class or, deliberately for full-bleed, none; the
  boundary is on the page body; the rhythm is the two steps only.
- The page renders no `<main>`, shell or chrome of its own.
- Each filter changes nothing above it, and a controls row sits in one band with what it narrows.
- Sibling states of the page (empty, populated, each tab) resolve to the same column.
- Field rows use `layout-field-control`, not a hand-set width.
- Verified at phone, laptop and ultrawide in both themes with `/azion-ui-verify`.
