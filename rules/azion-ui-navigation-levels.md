---
surfaces: [app, docs]
---

# Rule: navigation levels — the rail navigates, the page has only tabs

A console screen navigates in two places: the rail, which holds up to two levels, and the
`PageTabs` of the page. Nothing else inside a page navigates: no menu, no side list of pages, no
second row of tabs. When a page carries its own navigation, it repeats the rail, the reader cannot
tell which control says "where I am", and the extra column squeezes the content.

| Where | Control | Lists |
| --- | --- | --- |
| Rail, level 1 | `ConsoleLayout` `navigation` | products, and the resources of a product that has 3 or fewer, right there |
| Rail, level 2 | a drill level of the rail (`type: 'drill'`) | the resources of a product that has more than 3 |
| Page | `PageTabs` of a resource or of a split module | the pages of that resource or module |

The breadcrumb is not a level: it names where the reader is.

A drawer is not a level either. It has no route, and it opens only at the end of the path, over the
screen that owns its item: `rail (level 1 → level 2) → resource list → resource page → tab → drawer
(large) → nested drawer (medium)`.

## Every site with a header and a sidebar

The same two levels hold on any site whose header picks a part of the site and whose sidebar lists
that part's pages: a documentation site, this design system's own site, a console. The header is
the level above the sidebar; the sidebar under it has two levels at most.

| Where | Control | Lists |
| --- | --- | --- |
| Header | the site's sections (`AppHeader`, `DocLayout` `sections`) | the parts of the site |
| Sidebar, level 1 | `SidebarMenu` `groups` | the pages of the part the header picked |
| Sidebar, level 2 | the drill level of a level-1 row (`type: 'drill'`) | the children of that page (every component of a Components page), grouped inside the level |

A group title separates the siblings of one level. It never stands for the children of a row: those
live in that row's drill level (or, for a few, expanded in place under it), and the level opens with
the row's own page.

## A resource, its logs and its metrics

Every resource that serves traffic (workload, application, service, function and its invocations,
firewall, WAF, network list, revocation list, connector, custom page, domain, DNS zone, bucket,
database, data stream, deployment) offers its logs the same way, on its page and on its row in every
list. A resource Real-Time Metrics can filter by offers its metrics next to them.

| Part | Always |
| --- | --- |
| Where | the … menu. On a page with tabs, the `menu` of `PageTabs` with every action of the resource: it ends the tabs line, the same on every tab and on a phone, so no tab draws a second one and no item repeats a tab. On a page without tabs, `ResourceActions` at `size="medium"` in the summary card, or as the last heading action, at the end of the row on a phone too. In a list, `ResourceActions` with the row's `name` |
| Place in the menu | after the everyday actions, View logs then View metrics, right before the destructive group |
| Item | pass `logs-href` and `metrics-href` to `ResourceActions` or `PageTabs`, which add the links with their label, icon and place. Never write one as an item |
| View logs opens | Real-Time Events filtered to that resource, over the last 15 minutes (`/real-time-events?workload=storefront&period=15m`) |
| View metrics opens | Real-Time Metrics on the product that holds its data, filtered to that resource (`/real-time-metrics?product=applications&workload=storefront`) |
| Without the data | leave the address out and the item is not drawn. With neither address and no other action there is no menu |

Metrics has data for a workload, an application, a service, a domain, a function and its invocations,
and a DNS zone. It cannot filter by a firewall, WAF, network list, revocation list, connector, custom
page, bucket, database, data stream or deployment, so those offer View logs alone.

Metrics is a view of many resources and has no … menu: it keeps `View logs` as a button beside
its Period, with the period on screen. Account pages, members, tokens, versions and the parts of a
resource (a DNS record, a file, a table) have no logs or metrics of their own and offer neither.

## Do

- Give a page that has children a drill row on level 1 with no `href`: a click anywhere on the row
  opens its level. List the children in the level, grouped there (by category, by kind), after a
  first row that opens the page itself.
- Put every product in the rail at level 1. A product with 3 or fewer resources lists them as rows
  under its name, on level 1. A product with more than 3 resources is one row that drills into
  level 2, where its resources are listed.
- Count a product's resources, not the rows of a group. A group title of level 1 (Build, Secure,
  Store, Observe) is a category of products, not a product: it holds as many product rows as the
  category has. The threshold applies to the resource lists of one product, listed as rows under
  that product's own row or behind its drill row.
- Point each rail row at a page that needs no resource: a first-level page or a resource list.
- Give a resource page one `PageTabs` row for its own pages, and nothing else that navigates.
- Keep a resource to 7 or fewer tabs. More pages than that are grouped: related pages become
  sections of one tab's page, under headings, not a menu.
- Offer each destination once per screen. Compare the `href`s (path without query and hash) of the
  rail rows, the open drill level included, and the tabs: no route appears twice.
- Derive every active row from the route. The rail and the tabs each mark exactly one row
  `aria-current="page"`, the marked rows describe the same place, and a control whose rows do not
  hold the current page marks none.
- Navigate to the resource's page when the reader opens, configures or edits a product or a
  resource (Configure, Settings, Edit), on the tab that holds it (`/settings`).
- Open a drawer only over the screen that owns its item: a tab of the resource, or the list that
  holds it. The first drawer is `size="large"`; a nested drawer is `size="medium"`, and there is at
  most one. A companion the reader keeps while moving between pages (the AI assistant, the Events of
  a resource) is a `DockedPanel` in the `docked-panels` slot of `ConsoleLayout`, not a drawer.
- Offer `Create <noun>` on every field that needs a resource that may not exist yet. It opens a
  drawer with that resource's create form over the form that needs it (`large` from a page, `medium`
  from a drawer), and saving selects the new resource. This holds for first-level resources too.

## Don't

- Do not render a navigation inside a page body: no `SidebarMenu`, no side list or column of pages,
  no `ToggleGroup`, `Select` or second tab row that switches between pages. Page navigation is the
  rail; a page has only its `PageTabs`.
- Do not add a third rail level, or a drill level for a product with 3 or fewer resources.
- Do not list the children of a row as more groups of the same level after the row's group: a
  `Product UI` group holding `Components`, followed by `Actions`, `Inputs`, … groups of every
  component. The groups read as peers of the row, and the reader cannot tell which row owns them.
- Do not make the arrow the only way to open a row's children.
- Do not use the header as a sidebar level, or the sidebar as a third level under it.
- Do not show `View logs` or `View metrics` as a button on a resource page or a tab row, give it
  another name or icon, or open it with no filter.
- Do not offer `View metrics` on a resource Real-Time Metrics cannot filter by: the page would show
  the whole account.
- Do not add rail rows that route into one resource, not even as shortcuts into a default resource.
  The rail opens the resource list; the resource's own pages are its tabs.
- Do not set an active row by hand (`activeKey`, a hard-coded `aria-current`) on a page whose route
  already matches a row.
- Do not open a drawer as the first surface of a product or a resource, or over a screen that does
  not own its item (configuring a product from the product list, a dashboard or the rail).
- Do not stack a third drawer, or a nested drawer as wide as its parent. A flow that needs a third
  layer is a page: open it in a new tab.
- Do not send the reader to another page to create a missing resource and come back. Only a create
  of several steps opens its page, in a new tab, with a `Refresh` on the field.
- Do not put `PageTabs`, a breadcrumb or any other navigation inside a drawer. A drawer that needs
  one is a page.

## Example

### Do

Edge DNS has 2 resources, so they sit on level 1. Security has more than 3, so it drills into
level 2. Every row opens a list; a policy's own pages are its tabs:

```ts navigation.ts
const navigation = [
  {
    label: 'Edge DNS',
    items: [
      { id: 'zones', label: 'Zones', icon: 'az az-edge-dns', href: '/dns/zones' },
      { id: 'secondary', label: 'Secondary zones', icon: 'az az-edge-dns', href: '/dns/secondary' }
    ]
  },
  {
    label: 'Products',
    items: [
      {
        id: 'security',
        label: 'Security',
        icon: 'az az-shield',
        type: 'drill',
        groups: [
          {
            label: 'Security',
            items: [
              { id: 'policies', label: 'Policies', href: '/policies' },
              { id: 'certificates', label: 'Certificates', href: '/certificates' },
              { id: 'network-lists', label: 'Network lists', href: '/network-lists' },
              { id: 'waf', label: 'WAF rule sets', href: '/waf' }
            ]
          }
        ]
      }
    ]
  }
]
```

### Don't

A rail drill level whose rows route into one default policy; the same pages repeated by a
`SidebarMenu` inside that policy's tab would be wrong too:

```ts navigation.ts
const navigation = [
  {
    label: 'Security',
    items: [
      {
        id: 'private-access',
        label: 'Private access',
        icon: 'az az-lock',
        type: 'drill',
        groups: [
          {
            label: 'Rules',
            items: [
              { id: 'segments', label: 'App segments', href: '/policies/default/segments' },
              { id: 'access-rules', label: 'Access rules', href: '/policies/default/access-rules' }
            ]
          }
        ]
      }
    ]
  }
]
```

### Do (a site with a header)

The header picked Product UI. Components has children, so it is a drill row whose level opens with
the Components page, then one group per category:

```ts navigation.ts
const groups = [
  {
    label: 'Product UI',
    items: [
      { id: '/product-ui', label: 'Get started', href: '/product-ui' },
      {
        id: 'level:/components',
        label: 'Components',
        type: 'drill',
        groups: [
          { items: [{ id: '/components', label: 'Overview', href: '/components' }] },
          { label: 'Actions', items: [{ id: '/components/button', label: 'Button', href: '/components/button' }] },
          { label: 'Inputs', items: [{ id: '/components/input', label: 'Input', href: '/components/input' }] }
        ]
      }
    ]
  }
]
```

### Don't (a site with a header)

The same pages with the children of Components listed as sibling groups after the area's group:
three levels flattened into one list:

```ts navigation.ts
const groups = [
  {
    label: 'Product UI',
    items: [
      { id: '/product-ui', label: 'Get started', href: '/product-ui' },
      { id: '/components', label: 'Components', href: '/components' }
    ]
  },
  { label: 'Actions', items: [{ id: '/components/button', label: 'Button', href: '/components/button' }] },
  { label: 'Inputs', items: [{ id: '/components/input', label: 'Input', href: '/components/input' }] }
]
```

## Enforcement

- `azion-ui/no-page-navigation-menu` (ESLint, warning) flags a `SidebarMenu` rendered in a page body (under
  `views/` or `pages/`, or with a `PageHeader` / `PageTabs` import) outside a navigation host
  (`Sidebar`, `ConsoleLayout`, `DocLayout`, `AppLayout`). It has no exception. It is static and
  approximate, so it warns.
- `SidebarMenu` warns in development, in data mode, when its tree has a row that owns children on
  level 2 (a third level), or a group on level 1 whose every row routes under the `href` of a row in
  another group of level 1 (`/components/button` under `/components`). The groups of level 2 are
  not checked: their children cannot move into a drill without making a third level, so a mega-menu
  column of a site header may list the pages under another column's row.
- `ConsoleLayout` warns in development when a `SidebarMenu` in its default slot has a row whose `href`
  matches a rail row, naming both labels and the route.
- `npx @aziontech/ui check --url <url,...>` and `/azion-ui-verify` fail a visited route with a duplicate
  destination, more than one `aria-current="page"` in one control, or two controls whose current rows
  point at different routes.
- `/azion-ui-navigation` reviews the levels by hand.
