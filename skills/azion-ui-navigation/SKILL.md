---
name: azion-ui-navigation
description: Which navigation shell a console page uses and how a reader moves through it: the persistent console shell (`ConsoleLayout`, composed once in App.vue) or the focused creation bar for create flows, the page body inside the layout, tabs as child routes and where the one primary button goes, rail levels, breadcrumbs, when a drawer may open and how deep drawers stack, creating a missing resource in place, and where the user lands after Create, Save, Deploy and Delete. Use when starting a page or a flow, wiring App.vue, the router or the navigation data, adding tabs, a breadcrumb or a drawer, writing a submit, cancel or delete handler, or when someone asks which header goes here, should this have a sidebar, how do I get back, or why the user disappeared on the create screen. Its reference files hold one task each: console shell, creation shell, page bodies, tabs, navigation levels, drawers, commit navigation and review.
status: active
last_updated: 2026-12-27
scope: general
enforced_by: [azion-ui-navigation-levels, azion-ui-accessibility, azion-ui-prefer-over-custom, ui-verify]
---

# Skill: azion-ui-navigation

## Purpose

Every screen in a console lives in one of **two** navigation shells, and picking the wrong one, or
worse, blending them, is where a prototype stops feeling like one product. A browse page with no way
back to the rest of the console strands the user; a focused create flow that keeps the full sidebar
lets the user wander off mid-task and lose their work. This pattern fixes which shell a page uses, how
each is composed on `@aziontech/ui`, and the one invariant they share: **the signed-in user is always
visible.** It is the layout-shell companion to [Forms](../azion-ui-form/SKILL.md) (what goes _inside_
a focused flow) and `azion-ui-ux-heuristics` (states + feedback).

## How to use

- `/azion-ui-navigation` Apply the shell rules below to any page or flow you build in this
  conversation.
- `/azion-ui-navigation <file>` Review the file against the rules and output, per gap:
  - the exact line / element (quoted),
  - which rule it breaks (1 short sentence),
  - the concrete fix, naming the shell or Azion UI primitive to use.

## When to invoke

- Starting a new page and deciding how it sits in the app (a hub page vs a create flow).
- The user asks "which header goes here", "should this have a sidebar", "how do I get back", "the user
  disappeared on the create screen".
- Reviewing a screen for whether it uses the right shell and shows exactly one header.

## Read next

Decide with the tables and the hard rules on this page, then open the one file your task needs.

| Your task | Open |
| --- | --- |
| Wire `App.vue`: the rail, the header, search, the account, a language switch, collapse and compact | [The console shell](references/console-shell.md) |
| Build a create, import or deploy-a-template flow: its route, its bar, the way out | [The focused creation shell](references/creation-shell.md) |
| Build a list, dashboard, form or workspace body: the inset, the heading, the controls row, the table | [Page bodies and module lists](references/page-body.md) |
| Build a resource page or a module with several pages: tabs, child routes, the button on the tab row | [Tabs and the primary button](references/tabs.md) |
| Write the navigation data or a breadcrumb, group many pages, link a row to a named route | [Navigation levels and breadcrumbs](references/navigation-levels.md) |
| Open a drawer, stack one, create a missing resource from a field, show help over a modal | [Drawers](references/drawers.md) |
| Handle Create, Cancel, Save, Deploy, Delete or a version switch; install the leave guard | [Commit navigation](references/commit-navigation.md) |
| Review a file | [Reviewing navigation](references/review.md) |

## How to find the components

Never guess an import path, and never copy one from another repo or sample app: files move. Resolve
every Azion UI primitive the same way:

- Ask the **Azion UI MCP**: `suggest_component` in plain words ("console layout", "breadcrumb", "page
  tabs").
- Or read **`node_modules/@aziontech/ui/catalog.json`**: every key under `imports` is a real
  published subpath. If a subpath is not a key there, it does not exist.

What each kind of screen starts from:

- **The console shell** is a component, `ConsoleLayout` (`@aziontech/ui/console-layout`), started from
  the `shell/shell-console` block.
- **The focused creation shell** is a block, not a component: `top-bar/top-bar-creation`
  (`npx @aziontech/ui view top-bar/top-bar-creation`). Every `create/*` block already renders its bar
  above its own `<main>`.
- **The other app layouts**: `SiteLayout` (`@aziontech/ui/site-layout`) for the marketing site and
  `DocLayout` (`@aziontech/ui/doc-layout`) for documentation, composed once around `RouterView` the
  same way.
- **Page bodies** use `page-header`, `page-tabs`, `tabs`, `breadcrumb`, `card` and `table`. For
  spacing, color and typography use the `@aziontech/theme` tokens (the Azion UI MCP lists them) and the
  `layout-*` utilities ([Page layout](../azion-ui-layout/SKILL.md)): never raw px.

## The two shells

A page picks **exactly one**. The choice is not stylistic: it follows from what the page is _for_.

| | **Persistent console shell** | **Focused creation shell** |
| --- | --- | --- |
| What it is | `ConsoleLayout`, composed **once** in `App.vue` around `RouterView` or in one parent route | The `top-bar/top-bar-creation` bar: one `AppHeader` (back + brand + breadcrumb + avatar), no rail |
| Use for | Hubs, lists, dashboards, settings — anywhere the user _browses_ and moves laterally | Create / import / deploy a template / wizard — a single task with a start and an end |
| Rail | **Yes** — the layout's navigation rail, built from your `navigation` data | **No** — removed so the task is the only focus |
| Header | The layout's: `breadcrumbs`, `SearchTrigger` (⌘K palette), your `actions` slot; **no account** | `AppHeader`: back button + Azion brand + breadcrumb + account avatar |
| Way out | Lateral — pick any other module from the rail or the ⌘K palette | Linear — the **back** button (and breadcrumb) returns to where the flow started |
| Signed-in user | **Only** the foot of the navigation (icon bar or rail footer, opening `account-menu`), from `account`; never the header | Header avatar (end of the bar) |
| Where the page lives | In the layout's default slot: the page is **only its body** (no `<main>`, no chrome) | A route rendered **outside** `ConsoleLayout`; the flow is a whole screen and owns its bar and its `<main>` |
| Typical pages | dashboards, list / index pages, settings hubs, resource-detail pages, edit and settings pages, version editors, deploy progress | create forms, imports, deploying a template, multi-step create wizards (`create/*`) |

## Where the primary button goes

There is exactly one answer per page shape:

| The page… | Second-level nav | The primary action sits… | Size |
| --- | --- | --- | --- |
| **Has tabs** (detail page, or a split module) | full-bleed tab bar | **on the tab row**, trailing the tabs, at the end of the row | `medium` |
| **Has no tabs** (a plain first-level list) | none | **in the `PageHeader`'s actions**, above the controls row | `medium` |

## What a click opens

| The reader clicks… | It opens | Why |
| --- | --- | --- |
| A product or module in the rail | its page (the list or the overview) | navigation, level 1 |
| A resource in a list (its row or its name) | the resource's page, on its tabs | navigation, level 2 |
| **Configure, Settings or Edit** on a product or a resource | **the resource's page**, on its settings tab (`/settings`) | configuring is a destination: reload, link, back, more tabs |
| Create a first-level resource, from its own module | the create page, in the focused shell | [Create flows](../azion-ui-create-surface/SKILL.md) |
| Add or edit an item that lives inside the resource (a rule, an origin, a record), from a tab | a **`large` drawer** over that tab | the tab behind it is the context |
| On a page, a field needs a resource that does not exist yet (a certificate for a workload) | a **`large` drawer** that creates it, over that page | create the missing piece where it is missing ([Drawers](references/drawers.md)) |
| Inside a drawer, a field needs a resource or an item that does not exist yet | a **`medium` drawer** stacked on the first | the same, without losing typed work ([Forms](../azion-ui-form/SKILL.md)) |
| A yes-or-no guard (remove, discard) | `ConfirmDialog`, over the page or over any drawer | a decision, not a surface |

## Hard rules

### Shells

- **One shell per page.** A page is a persistent-console page or a focused-creation page: never both,
  never neither.
- **`ConsoleLayout` is the console shell, composed once**, in `App.vue` around `RouterView` or in the
  one parent route of the console routes. Never hand-compose `AppLayout`, `Sidebar`, `SidebarMenu`,
  `AppHeader`, `SearchTrigger` or `Command` into a shell of your own, and never copy the chrome into a
  page.
- **A browse page is only a body.** No `<main>`, no header, no rail; it starts on its `PageHeader` or
  its `PageTabs`. Only a focused flow, rendered outside the layout, owns a `<main>`.
- **Exactly one `AppHeader` per page**: the layout's, or the creation bar.
- **A copied shell block stays where `add` wrote it, unedited.** Fill its props and slots from
  `App.vue`.
- **Focused flows have no rail, and always a way back.** Route them outside `ConsoleLayout`; drop the
  back button only on a terminal screen.
- **The user is always visible, in one place**: the foot of the navigation in the console, never its
  header; the end of the bar in a focused flow.
- **An avatar button's name starts with the initials it draws**: `JD, Jane Doe, Account menu`.
- **One search palette**, the layout's. Add groups through its `search` slot and open it from a page
  with `useConsoleLayout().openSearch()`. Never a second `Command` or `SearchTrigger`.

### Pages and tabs

- **The page body owns its boundary**: `layout-boundary` + a column class, or flush on `PageTabs`.
  Never a bespoke `p-(--spacing-*)` inset or `max-w-*`.
- **A first-level module list opens on its `PageHeader`**: title, one line of purpose, Documentation and
  the create action, then one band of controls and table, every control `medium`.
- **A list table lives in a flush, borderless `Card`** (`:padded="false"`, `Table :bordered="false"`).
  Never a bare bordered table, a table in a padded card, or a `PageHeader` in the card's `#header`.
- **One primary button per page**, where the table above puts it. A tab's own list never repeats it.
- **A tab is a child route.** The parent route's page renders the trail, the `h1`, `PageTabs` and one
  `Transition`; the child renders only the content below. Never a tab bar in each of two sibling
  routes.
- **A tabbed page renders no `PageHeader`.** The tab bar is navigation; a tab's own heading lives inside
  that tab, at level 2.
- **The name shows once.** Where the last crumb shows the resource name, the `h1` is `sr-only` and no
  visible heading repeats it.

### Levels and links

- **The rail navigates; the page has only tabs.** Two rail levels at most (a product's resources on
  level 1 when it has 3 or fewer, in a drill level when it has more), at most 7 `PageTabs`, and no menu
  or other navigation in a page (rule `azion-ui-navigation-levels`).
- **A destination appears once per screen**, and the rail never routes into a resource.
- **The navigation is data.** Rows carry an `href`, never `to`, `path` or `route`; the active row
  follows the route, so `active-key` stays empty.
- **The breadcrumb names the level.** No trail at first level; `module › resource name` at second level;
  every non-last crumb links; a tab is never a crumb.

### Drawers

- **A drawer is never the way in.** It opens only over the screen that owns its item: a tab of the
  resource, the list that holds it, or the form that needs it.
- **The first drawer is `large`, at most one `medium` drawer stacks on it, never a third**, and no
  drawer carries tabs, a breadcrumb or a menu. The AI assistant drawer is the one first drawer that is
  `medium`.
- **Create what is missing, where it is missing.** A field that needs a resource that may not exist yet
  offers `Create <noun>`, which opens that resource's create form in a drawer over the form and selects
  the new resource on save. Never send the reader away to create it.
- **Help over a modal shows in place** (`Hint`, `Popover`), never in the tools region behind it.

### Commits

- **Create replaces the route with the new resource** (a versioned one: its draft version) and its toast
  names it, with no Open action. Save, Save and build and Deploy stay. Delete from the resource page
  replaces to the list. A version switch is a route change.
- **Leaving a dirty form, version editor or drawer asks through the one route guard**
  (`installLeaveGuard` + `useLeaveGuard`), and a long run reports through `useAsyncRun`.

## References

- **Companion patterns:** [Page layout](../azion-ui-layout/SKILL.md) (the boundary and column of the
  body), [List pages](../azion-ui-lists/SKILL.md) (the index page around the table),
  [Forms](../azion-ui-form/SKILL.md) (what fills a focused flow),
  [Errors](../azion-ui-errors/SKILL.md) (where a failure on the page goes), `azion-ui-ux-heuristics`
  (states + feedback), [Loading, empty and error states](../azion-ui-states/SKILL.md) (locking +
  toast), `azion-ui-quick-cleanup` (components + tokens).

## How to check it works

- Every hard rule above holds on the screen; `/azion-ui-navigation <file>` lists the gaps.
- Switching tabs moves only the content below the tabs; the tab bar does not re-enter.
- The rail and the tabs each mark one `aria-current="page"` row, and both describe the same place.
- From a dirty form, the back button, a crumb and a rail row all ask before leaving.
- `/azion-ui-verify` passes on the page in both themes, on a phone and on a desktop.
