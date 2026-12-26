---
name: azion-ui-layout
description: The page container system — how a page built on @aziontech/ui gets its width, its inset from the app chrome, and its vertical rhythm. Fixes the three-level page shape (boundary → parent section → band), the six measures and what picks one (the payload, never the URL), why the boundary is not part of the measure and what that buys, the two rhythm steps and the margin form for a band whose parent cannot carry a gap, the site frame, the control cap inside an item-group field row, and the device contract (viewport breakpoints for the shell, container queries for anything that can sit in a drawer, split view or card, touch targets, reflow at 320 px). Everything comes from the `layout-*` utilities and tokens in @aziontech/theme — a page never writes its own `mx-auto max-w-*`, and full-bleed is the absence of a column class, not a `w-full`. Use when building any page, adding a sticky action bar, wondering how wide a page should be, or reviewing a page whose column drifts left, whose bar misaligns with the body it submits, or whose sections breathe unevenly.
status: active
last_updated: 2026-11-29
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

- [Page layout](../azion-ui-layout/SKILL.md): shape any page in this conversation with the system below.
- `/azion-ui-layout <file>`: review that page: per gap report the quoted line, the rule it breaks in
  one sentence, and the concrete fix.

Related: [List pages](../azion-ui-lists/SKILL.md) (the index page this shape carries) · [Create flows](../azion-ui-create-surface/SKILL.md) (page vs
drawer, and the commit bar that must align with its form) · [Navigation](../azion-ui-navigation/SKILL.md) (the shell that owns
the boundary on a padded page) · `/azion-ui-quick-cleanup` (tokens, typography, spacing scale).

## When to invoke

- Starting any new page, or asking how wide it should be.
- Adding a sticky action bar, tab bar, or footer under a scrolling body.
- Reviewing a page whose content drifts to the left edge on a wide screen, whose bar misaligns with
  the body above it, or whose sections breathe unevenly.
- You are about to write `mx-auto`, `max-w-`, `w-full`, or a page-level `p-(--spacing-*)`.
- The page changes width between two states (empty vs populated) or between two sibling tabs.

---

## 0. The app layout owns the chrome; a page is its body

Everything in this pattern is about the page **inside** the app's layout. The chrome around it is one
component, composed once in `App.vue` around `RouterView` (or in the one parent route component
around the routes that share it):

- **Console:** `ConsoleLayout`: rail, header, breadcrumbs, ⌘K palette, account. It renders the
  `<main>` and pads nothing: the page body carries its own boundary and measure
  (`layout-boundary` + `layout-column` on a list or form; a detail page opens flush on `PageTabs`).
- **Site:** `SiteLayout`: `SiteHeaderSection`, the page's sections in its `<main>`, `SiteFooterSection` last.
- **Docs:** `DocLayout`: sticky header and rails around the article; the document scrolls. The
  article's anchored `DocHeading`s fill the outline rail on their own; the page passes nothing up.

A page never renders `AppLayout`, `Sidebar`, `AppHeader`, `SiteHeaderSection`, `SiteFooterSection`, a `Command`
palette or a second `<main>`. A copied block that still inlines a shell gives you its `<main>`'s
content and nothing else.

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
column, so the two add up and that section lands at twice the step.

It is safe to carry unconditionally. The utility zeroes its own margin when it happens to render
first, so a page with no heading, or one whose opening band is a `v-if`, opens at exactly the
boundary step. `v-if` bands are absent from the DOM, so `:first-child` reads the rendered truth.

## 2. The measure — six columns, picked by the payload

A page does not pick its own `max-w-*`. It carries one of six column classes, chosen by **what the
page's payload is**.

| Class                       | Measure                        | Today  | Payload                                                                                                       |
| --------------------------- | ------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------- |
| `layout-column`             | `--layout-measure`             | 1620px | **The standard page container.** Lists, home, product overviews, detail dashboards                            |
| `layout-column-focused`     | `--layout-measure-focused`     | 1024px | One task, still multi-column — a deploy hero, a running log, a review column                                  |
| `layout-column-form`        | `--layout-measure-form`        | 1024px | Settings and in-page edit forms — a single stacked column of fields                                           |
| `layout-form-create`        | `--layout-measure-form-create` | 1192px | Dedicated create pages (also retunes the control cap — see §7)                                                |
| `layout-column-form-single` | `--layout-measure-form-single` | 644px  | A single-column create form — one short stack of fields read top to bottom (`Create variable`, `Create team`) |
| `layout-column-content`     | `--layout-measure-content`     | 876px  | Prose — documentation, blog                                                                                   |

`layout-column` is the default. Take a different one only when the payload is **narrower**, never
wider.

Three things worth internalizing about the choice:

- **A single-column create form takes the narrow measure.** When the fields stack one under the other (label over control), the form measure stretches a short Key input to a 1000px bar and pushes Cancel and Create apart; `layout-column-form-single` holds the stack at 644px (owner decision OD-1129-7). Its `SaveBar` ends at the same column: `centered` centres itself, `plain`, `fade`, `docked` and `floating` take `column="form-single"`. A create page laid out in label-beside-control rows keeps `layout-form-create`, a settings page `layout-column-form`.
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

## 3. The boundary is not part of the measure

`layout-boundary` sets all three insets; `layout-boundary-inline` sets the sides only, for a band
that takes the page's side inset but owns its own vertical padding (a sticky bar, whose `py` is a bar
height, not a page boundary).

Who carries it depends on the shell:

- Inside `ConsoleLayout` (and every app layout) the page carries the boundary **itself**: the layout
  pads nothing, so the body puts `layout-boundary` on the same block as the measure.
- A **padded** container you own (a split view's pane, a scroll box around a capped block) can carry
  the boundary _outside_ the capped block instead, so the measure lands as content width.

Those two would normally disagree. With `box-sizing: border-box`, 1620px of cap minus 24px a side is
a 1572px content column: 48px narrower than the same measure gives a padded page. That is the
measure describing something other than content, which is the one job it has.

**So when the boundary rides along, the cap grows by exactly the inset it now contains.** Both shapes
resolve to the same content column at every viewport, which means a page can gain or lose its own
boundary (pick up a tab bar, drop one, move from padded to self-padded) without moving a pixel.

This is automatic, and it is the reason a sticky bar works:

```vue create-page.vue
<template>
  <div class="overflow-auto">
    <form class="layout-column-form layout-boundary-inline flex flex-col pt-(--layout-section-gap)">
      …
    </form>
  </div>

  <footer
    class="layout-column-form layout-boundary-inline sticky bottom-0 flex justify-end gap-(--spacing-sm) py-(--spacing-md)"
  >
    <Button
      variant="ghost"
      label="Cancel"
    />
    <Button label="Save" />
  </footer>
</template>
```

Same column class, same inline boundary, on both, so the bar's buttons land inside the form's own
right edge by construction. `SaveBar variant="plain"` (`@aziontech/ui/save-bar`) is this footer,
already carrying `layout-column-form layout-boundary-inline`; reach for it instead of writing the bar. Naming the inline half is what lets the measure rule see a self-inset
band and treat it exactly like the scrolling body it sits under.

**The boundary is padding, never margin.** A top margin on an `h-full` child of a padded scroll box
overflows by exactly the margin: `h-full` resolves against the parent's content box, the margin sits
outside it, and the overflow lands as a silent clip at the bottom of a table.

## 4. Rhythm — two steps, and no third

| Token                  | Today          | Between                      |
| ---------------------- | -------------- | ---------------------------- |
| `--layout-section-gap` | `--spacing-xl` | the sections of a parent     |
| `--layout-group-gap`   | `--spacing-md` | the parts inside one section |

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
`Tabs.Content` carries that top padding itself (a Markdown `<Tabs>` in `DocMarkdown` renders on it too), so never add a margin or a
`gap` between `Tabs.List` and the panels.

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

## 5. Every value is a reference

Layout tokens are a **derived** group: each one is a `var()` reference to the spacing or container
scale. Never a literal length.

That indirection is the point. The spacing scale is already fluid: `--spacing-lg` is 1rem, then
1.5rem from `sm`, and `var()` is substituted at _use_ time on the element, so a layout token follows
the breakpoint override without owning a breakpoint map of its own. A layout token with its own map
would duplicate the spacing scale and let the two drift.

Practical consequence: you never write a responsive variant for the boundary or the rhythm. They are
already responsive.

## 6. The site frame

The marketing site has its own column, and it is a **frame** rather than a content cap.

```vue site-layout.vue
<template>
  <div class="layout-column-site border-x border-(--border-default)">…</div>
</template>
```

`layout-column-site` is inset from the window **at every width**, which is the whole reason it is a
utility rather than a `max-w-()`. On a wide screen the inset is free: the measure is narrower than the
window, the column centres, and its rules read as the page's vertical frame with canvas either side.
Below the cap that stops doing anything (the column becomes the window) and the rules land _on_ the
window edges, where a hairline is not a frame, it is a seam against the bezel.

One `min()` covers the whole range with no breakpoint: the cap is whichever binds first, the measure
or the window less a boundary a side. The two mechanisms hand off to each other, so a phone gets the
same framed column a desktop gets.

**It carries no padding, deliberately.** The inset belongs to the frame, not to the copy: the bands
inside are grids whose hairline rules have to reach the frame's own verticals, and a padding here
would pull them off it. A band that wants its content inset too adds `layout-boundary-inline` on top.

The site bar is **one rung wider** than the page, via `--layout-measure-site-header`. A bar is chrome,
not content: it carries the brand at one end and the account actions at the other, held apart by a
navigation region that ran out of room on a laptop when held to the reading frame. It is the one band
allowed outside the frame, and it says so in a token of its own, which is what keeps the exception
reviewable in both directions. Nobody widens the bar by retuning the page, and nobody widens the page
by retuning the bar.

The bar is **`--layout-header-height`** tall (56px, the `AppHeader` height). A band that fills the
first screen under it takes that token out of the screen: `HeroSection` does by default (`headerOffset`),
and a bare `Hero variant="screen"` takes `offset="var(--layout-header-height)"`. Never a literal.
A sticky part further down (a plan table's head row) sticks at **`--layout-sticky-top`**, which
defaults to the bar's height, so it stops right under the bar. Inside a scroller with no bar above
it (a preview card, an embedded frame) set `--layout-sticky-top: 0` on that scroller; otherwise the
sticky part is pushed down at rest and covers what follows it.

**A grid of cards fills its rows.** A framed or divided card grid (`CardGrid`, and every section
built on it) takes `columns` as the most a row may hold, not how many it must: by default
(`layout="balanced"`) it uses the fewest rows that cap allows on the narrowest track count that keeps
them, so a count that splits evenly fills every row: under three columns 2 > halves, 3 > thirds,
4 > 2 × 2. A short last row keeps the column width and leaves its trailing tracks empty, as azion.com
does (5 > 3 + 2, 7 > 3 + 3 + 1; under four, 7 > 4 + 3): a stretched last cell reads as a different,
wider card. `layout="fixed"` is for tiles whose width must not change (square logo walls, a cell
spanning rows or columns, a floor that keeps its track count).

**The footer closes the frame and nothing follows it.** `SiteLayout` places `SiteFooterSection` as its last
child, unwrapped: a page never adds one. The page ends on its bottom bar at every width: the brand
leads the social row from `md`; on phones there is no wordmark row and the status line stacks over
the language select.

## 7. The control cap in a field row

An item-group field row is two columns: the content names the field (title + guidance) on the left,
the actions hold the control on the right.

```vue settings-page.vue
<template>
  <div class="layout-field-control">
    <Select
      v-model="region"
      :options="regions"
      class="w-full"
    >
      <Select.Trigger />
      <Select.Content />
    </Select>
  </div>
</template>
```

`layout-field-control` is `flex-1` + `justify-end` capped at `--layout-measure-control`, so the row
stays two-column at every viewport: the control side yields to a long field name instead of wrapping
and controls inside still pass `w-full` to fill the cap.

The cap decides where the control actually **sits**: raise it and the control grows leftward toward
the label that names it; lower it and the control pins to the right edge with the gap opening up in
between.

The default (256px) is deliberately tight, because a settings row reads as "name: current value" and
a narrow value column keeps a scannable right edge down the whole card. **A create page inverts that
priority**: the fields _are_ the payload, several carry their own descriptions, and the user is
filling them in rather than scanning them, so `layout-form-create` retunes the cap to 472px for
everything inside it. One token, retuned per band, instead of a width re-typed on every row.

## 8. Devices — the window, the box, the finger

A component does not know whether it is on a 1440 px page or in a 400 px drawer, so it must not
ask the window. Two scales (both in `@aziontech/theme`, "Breakpoints and container sizes"):

| Question               | Scale            | Variants                       | Use it for                                                      |
| ---------------------- | ---------------- | ------------------------------ | --------------------------------------------------------------- |
| How big is the window? | `--breakpoint-*` | `sm:` `md:` `lg:` `xl:` `2xl:` | the shell (sidebar ↔ drawer), overlays as sheets, page boundary |
| How big is my box?     | `--container-*`  | `@container` + `@sm:` `@md:` … | everything inside a band, a card, a drawer, a split view        |

```vue usage-page.vue
<template>
  <section class="@container/usage flex flex-col gap-(--layout-group-gap)">
    <div class="grid grid-cols-1 gap-(--spacing-md) @xl/usage:grid-cols-2">…</div>
  </section>
</template>
```

The components that live in panels already do this, so a page gets it for free: `Table` (the grid
scrolls sideways inside its own viewport; `stackable` opts a short list into label/value cards),
`PageHeader` and `Subheader` (actions drop under the title, full width), `SettingsRow` (a field moves
under its copy on a phone, the description wraps in full; `stackable` stacks it in a drawer-width box too), `SettingsGroup`, `SaveBar` (actions stack full width, Save on top),
`Card` (its content is `@container/card`), `Alert` (the action takes its own line), `EmptyState`,
`Pagination` (the strip and page-size control wrap under the info text; the page list stays whole), `Wizard` (the rail hides when the
wizard is narrow), `HelpPanel`, `ChartCard`, `StatTile`, and the body of every dialog and drawer
(`@container/panel`). `KeyValueList` picks its column count from its own width: two
facts share a row from 288 px, so a phone and a drawer show columns and not a long list; a value that
does not fit half a row takes the whole row, and a name longer than the row wraps in full.
`Field orientation="responsive"` follows whichever container encloses it.

The window still owns the shell:

- `ConsoleLayout` measures its own width (through `AppLayout`): below 768 px the rail moves into
  the layout's navigation drawer, opened from the header's menu button; on a header under its `@xs`
  (a 320 px phone) the brand mark drops out of the header and stays in the drawer. `DocLayout` moves its rail
  into a drawer below `lg` and shows the outline rail from `xl`.
- Below `md` a `Dialog` or `Drawer` is a bottom sheet; below `sm` it is a full-height, full-width
  sheet, and its `PanelFooter` actions stay pinned and stretch.
- Ultra-wide (1920, 2560 px): the column classes of section 2 cap the content, so wide screens add
  margin. Never widen a band to "use the space".

Containment has one cost: a box with `@container` has no intrinsic width. Put it only on a box whose
width comes from its parent (block, grid track, `flex-1`), never on `inline-flex`, `w-fit` or a
popover.

Touch: every target is at least 24 × 24 px, 44 × 44 px on a coarse pointer. The Azion UI controls do
it without changing their drawn size (an invisible hit area under `pointer-coarse:`); in your own
markup prefer a larger hit area over a larger control. Anything shown on hover is also shown on
focus and under `[@media(hover:none)]:`.

Reflow (WCAG 1.4.10): the page works at 320 px with no horizontal page scroll. Only code, logs,
tables in scroll mode and marquees scroll sideways, inside their own box. Give fixed-width demo
wrappers `w-full max-w-*`, rows that hold several controls `flex-wrap`, and flex items that hold
truncating text `min-w-0`.

## Hard rules

### Do

- Keep the column class identical across a band's parts that have to align: the scrolling
  body and its sticky bar, and across sibling states of the same page (empty vs populated).
- Put the boundary on a block as **padding**, never margin.
- Carry `layout-section-start` on exactly one element per page stack. Never on a section
  inside the parent: `gap` and `margin` add up.
- Pick the measure from the payload, never from the route, and only ever narrower than
  `layout-column`.
- Reflow at 320 px with no horizontal page scroll.
- Lay facts out with `KeyValueList` at its default `columns`; 3 or 4 only when it spans the page.

### Don't

- Cut the value of a fact with `truncate` or `line-clamp-*`: a long name wraps, a long text takes
  `expandable`, a key takes `CopyText`.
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
- Name a physical side: `ps-`/`pe-`, `ms-`/`me-`, `start-`/`end-`, `text-start`,
  `border-s`, so the same page mirrors under `dir="rtl"` (the boundary, the sticky bar and the field
  row's control column included). `azion-ui/no-physical-direction` blocks `pl-`/`mr-`/`left-`/`text-right`;
  "left" and "right" in this pattern read as "start" and "end" in a right-to-left page (rule
  `azion-ui-direction`).
- Use a viewport variant (`md:`, `lg:`) for a layout inside a band, card or panel; use a
  container variant (`@md:`) so it survives being moved into a drawer or a split view.
- Hand-roll a fixed `grid-cols-3` / `grid-cols-4` of cards whose count varies, pad a list
  to fill the last row, or pick `columns` from the item count: compose `CardGrid` and let its
  default balanced layout fill the rows.
- Wrap `SiteFooterSection` or `SiteHeaderSection` in a bordered or padded `div`; they draw their own rules.
- Compose the chrome in a page: one `ConsoleLayout` / `SiteLayout` / `DocLayout` in
  `App.vue`, and every page is only the body of its default slot.
- Cap the app layout: `ConsoleLayout`'s rail, its header and its content region stay
  fluid. The cap lives on the page's own column.
- Size a page body with `calc(100dvh - …)` to fill the space under the header: inside
  `ConsoleLayout` a workspace page puts `data-layout-fill` on its root (lint
  `azion-ui/no-viewport-height-calc`).

## Review output

Per gap:

```
✗ ApplicationsList.vue:12
  quoted: <main class="mx-auto w-full max-w-(--container-7xl) p-(--spacing-lg)">
  rule:   a page carries a column class and a boundary, never a hand-rolled cap — and no main,
          which the app layout owns
  fix:    <div class="layout-column layout-boundary flex min-w-0 flex-col"> — the cap then grows
          by the inset it contains, so this page and a padded sibling land on the same column

✗ CreateWorkload.vue:84
  quoted: <footer class="sticky bottom-0 mx-auto max-w-(--container-4xl) px-(--spacing-lg)">
  rule:   a bar aligns with the body it submits by carrying the SAME column class
  fix:    layout-column-form layout-boundary-inline — the form above uses layout-column-form

✗ ZoneDetail.vue:31
  quoted: <section class="layout-section-start flex flex-col gap-(--layout-section-gap)">
            <section class="layout-section-start …">
  rule:   layout-section-start belongs to exactly one element per page stack
  fix:    drop it from the inner section — the parent's gap already spaces it; carrying both
          lands this section at twice the step

✗ DeploymentSettings.vue:27
  quoted: <section class="layout-section-start flex min-w-0 flex-col">
            <Alert … />  <div><SettingsGroup …/></div>
  rule:   the parent section carries the section step; without it the banner sits flush on the
          first band's heading
  fix:    <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">

✗ Settings.vue:55
  quoted: <div class="flex flex-1 justify-end" style="max-width: 256px">
  rule:   the control cap is a token so a band retunes all of its rows at once
  fix:    class="layout-field-control"
```

Close with `Layout sound` or `N gaps — fix before polish`.

## References

- [List pages](../azion-ui-lists/SKILL.md): the index page this shape carries, and the controls-row band.
- [Create flows](../azion-ui-create-surface/SKILL.md): where a create lives, and the commit bar that must align with its form.
- [Navigation](../azion-ui-navigation/SKILL.md): the app layout (`ConsoleLayout`) and the focused creation shell, and the page body inside them.
- `/azion-ui-quick-cleanup`: tokens, typography hierarchy, the spacing scale these derive from.
- **Foundations > Layout and devices** on the docs site (`pnpm dev:docs`): every measure and utility.
- `semantic/layouts` in `@aziontech/theme`: the tokens and utilities themselves, with the reasoning
  for each decision recorded beside it.

## How to check it works

- The page carries a column class chosen by its payload, or none at all, deliberately, for
  full-bleed.
- No `mx-auto`, `max-w-*`, or `w-full` standing in for the container system.
- The boundary is on the page body (the app layout pads nothing), as padding, and the cap absorbs it.
- The page renders no `<main>`, shell or chrome of its own: it is the body of the app layout's slot.
- Exactly one `layout-section-start` per page stack; no vertical `gap` on the page stack.
- Rhythm is the two steps only: section between sections, group inside one.
- No two page regions (banner, card, framed table, section heading) closer than the group step.
- A controls row and the thing it narrows sit in one band at the group step.
- Every filter sits above everything it changes and changes nothing above it.
- A sticky bar carries the same column class and `layout-boundary-inline` as its body.
- Sibling states of the page (empty, populated, each tab) resolve to the same column.
- Field rows use `layout-field-control`, not a hand-set width.
- Verified at phone, laptop and ultrawide in both themes with `/azion-ui-verify`.
