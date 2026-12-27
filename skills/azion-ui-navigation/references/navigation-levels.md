# Navigation levels and breadcrumbs

What goes in the rail, what a page may navigate with, what the trail says at each level, and how
links reach the router. It is a reference file of [Navigation](../SKILL.md); read it when you write
the navigation data, split a product into pages or set a breadcrumb.

## The rail navigates, the page has only tabs

> **Page navigation lives in the rail. The rail has two levels at most, and a page has only its
> `PageTabs`. Nothing inside a page navigates to another page.**

| Where | Control | Lists |
| --- | --- | --- |
| Rail, level 1 | `ConsoleLayout` `navigation` | products, and the resources of a product that has 3 or fewer, right there |
| Rail, level 2 | a drill level of the rail (`type: 'drill'`) | the resources of a product that has more than 3 |
| Page | `PageTabs` of a resource or of a split module | the pages of that resource or module |

The breadcrumb is not a level; it names where the reader is ([Breadcrumb](#breadcrumb)).

1. **Three or fewer resources: level 1. More: level 2.** A product with 3 or fewer resources lists
   them as rows under its name on level 1. A product with more than 3 is one row that drills into
   level 2, where its resources are listed. There is no third rail level. The count is a product's
   resources, never the rows under a group title: a category group (Build, Secure, Store, Observe)
   holds as many product rows as it has.
2. **A page has only its tabs.** A resource page carries one `PageTabs` row for its own pages and
   nothing else that navigates: no `SidebarMenu`, no side column of pages, no `ToggleGroup`, `Select`
   or second tab row that switches pages.
3. **Seven tabs at most.** A resource with more pages groups them: related pages become sections of
   one tab's page, under headings. A resource that still does not fit is split into two resources,
   each with its own rail row.
4. **The rail never routes into a resource.** A rail row leads to a page that needs no resource: a
   first-level page or a resource list. Pages that exist only inside a resource (the rules of a
   policy, the records of a zone, the settings of one application) are that resource's tabs, reached
   from its list row. Never rail rows, not even as shortcuts into a default resource.
5. **A destination appears once per screen.** Compare the `href`s (path without query and hash) of
   the rail rows (the open drill level included) and the tabs: no route appears twice.
6. **Active states agree with the route.** The rail and the tabs each mark exactly one row
   `aria-current="page"`, derived from the route, and the marked rows describe the same place. A
   control whose rows do not hold the current page marks none.
7. **A row's children live in its own level, never in sibling groups.** A page that has children (a
   product's resources, a Components index with every component) is one row on level 1, a drill row
   with no `href`: a click anywhere on it opens its level. Its children are listed there, in groups,
   after a first row that opens the page itself. Never list the row on level 1 and then its children
   as more groups of the same level: those groups read as peers of the row, and the menu has silently
   become three levels flattened into one list. A group title separates the siblings of one level
   only.

**Sites with a header and a sidebar** (a documentation site, a design-system site) follow the same
levels: the header picks the part of the site, the sidebar's level 1 lists that part's pages, and a
page with children drills into level 2. The header is never a sidebar level, and the sidebar never
grows a third level under it. Build the tree as `SidebarMenu` data (`groups`, `type: 'drill'` with
`groups`), and derive `active-key` and `v-model:path` from the route, so Back, Forward and deep links
select the right row ([Links and Vue Router](#links-and-vue-router)).

**Don't** repeat a resource's pages in a second menu. A policy page with a rail that drills into the
default policy's pages, a breadcrumb, `PageTabs` and a `SidebarMenu` of the same pages in a left
column shows four navigations at once: the rail marks one policy's page while the content shows
another's, and the table keeps less than half of the width. Instead the rail drills into Security and
lists its resources (Policies, Certificates, Network lists…), Policies opens the policy list, and a
policy shows its pages as at most 7 tabs, with related pages as sections of one tab, and no menu in
the page.

Rule `azion-ui-navigation-levels` states the invariant. The lint `azion-ui/no-page-navigation-menu`
warns on a `SidebarMenu` in a page body, `SidebarMenu` warns in development when its data has a third
level or a group of children listed beside their row, `ConsoleLayout` warns in development when an
in-page `SidebarMenu` repeats a rail row, and `npx @aziontech/ui check` with `/azion-ui-verify` fail a
duplicate route or disagreeing active rows at runtime.

## Breadcrumb

In the console the trail is `ConsoleLayout`'s `breadcrumbs` prop, derived from the route meta. A
page that owns its trail (a loaded resource name, a control crumb) renders `ConsoleLayout.Breadcrumb`
with `items` instead: it replaces the layout's trail while the page is mounted. The trail is
top chrome that says _where you are_ below a module; it is not the page's title block, and it is
hidden on a compact layout only when the header is narrower than 28rem.

| Level | Items |
| --- | --- |
| **First level** — a module the rail routes to | `[]` — no trail; the page's `PageHeader` names the module |
| **Second level** — a resource you opened | `[{ label: 'Applications', href: '/applications' }, { label: application.name }]` |
| **Second level** — a sub-page that is not a record | `[{ label: 'Deployments', href: '/deployments' }, { label: 'Async deployment' }]` |
| **Third level** — a typed sub-collection | `[{ label: 'Edge DNS', href: '/edge-dns' }, { label: 'Zone', href: '/edge-dns' }, { label: zone.name }]` |
| **Focused creation flow** (the creation bar) | `[{ label: 'Applications', href: '/applications' }, { label: 'Create application' }]` |

These rules hold across every row:

1. **A first-level page passes no trail.** Its `PageHeader` already names the module; a lone crumb
   repeating it is a duplicate.
2. **The second-level crumb is the resource's own name**, not the page type: `azion-ui-sample-vue`, not
   `Application detail`. That name is the page's identity, which is exactly why a tabbed detail page
   needs no heading repeating it.
3. **Every non-last crumb links; the last crumb is the current page and never links.** In a focused
   flow the crumb links are the way out alongside the back button, and the last crumb repeats the
   create button's label exactly.
4. **A tab is never a crumb.** Switching tabs does not change the breadcrumb: the tab is second-level
   _navigation within one page_, and it already has its own visible bar. It travels in its child
   route's path, not in the trail.
5. **A switcher that ends the trail reads as a crumb.** A resource that lives in several environments
   (or versions) ends its trail on the current one as a switcher:
   `Workloads › workload_01 › Production ⌄`. The page composes it in the default slot of its
   `ConsoleLayout.Breadcrumb` (never `App.vue`'s `breadcrumbs` slot):
   `<Select variant="ghost" size="small">` with `aria-label` on `Select.Trigger` ("Switch
   environment"): no border or fill until hover, sized to its value. Never a bordered `Select` in the
   header, and never a trigger restyled with `!` overrides.

## Links and Vue Router

Inside `ConsoleLayout` and `DocLayout` the navigation is already wired: each row takes an `href`, the
layout pushes an in-app one through the router and matches the active row against the route.
Everything else that takes a destination (`SidebarMenu` nodes and `SidebarMenu.Item` in a site layout
of your own, `Breadcrumb` items, `Button`, `Link`) follows three facts:

- **The destination is `href`, and only `href`.** There is no `to`, and a `path`, `to`, `url` or
  `route` key on a nav node is not read: the row renders as a button with nowhere to go (lint
  `azion-ui/prefer-href-in-menu-node`). Do not confuse it with `v-model:path` on `SidebarMenu`, which
  is the drill stack (ancestor node ids), not a URL.
- **A named route becomes an `href`** through `router.resolve(to).href`; never put the route object on
  the node.
- **`useRouterLinks()` in `App.vue` routes the rest** ([Commit navigation](commit-navigation.md)):
  every in-app `href` goes through the router with no `@navigate` handler, and a modified click
  (Ctrl, ⌘, Shift, middle button) stays with the browser, so open-in-new-tab works.
