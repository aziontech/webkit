# Azion UI demos

`@aziontech/ui-demos` is a routed Vue 3 app that shows Azion UI blocks working together as a
product, on mock data. It is assembled the way a consumer would assemble one: every block was
copied with the CLI from the workspace package into `src/blocks/`, and each route in `src/pages/`
renders its block, passes it the demo's data (the shared store) and handles the events it emits
(navigate, update the store, show a toast). `azion-ui.blocks.json` records where each copied file came
from, so `npx @aziontech/ui diff <file>` shows what the demo changed and
`npx @aziontech/ui check --strict` fails when a copy is not its canonical block.

```bash
pnpm dev:demos       # dev server
pnpm build:demos     # static build in apps/demos/dist
pnpm preview:demos   # preview the build on http://localhost:4174
```

`preview:demos` serves the build with the docs server (`apps/docs/scripts/serve.mjs --root dist
--spa`), so the demos get the same security headers as the docs: `nosniff`, a strict referrer
policy and a content security policy that allows only the app's own scripts and the hash of its
inline theme script. A host that deploys the demos sends the same headers (see the docs README,
"Build and deploy").

## Flows

| Route                                                                                                                      | Page (block)                                                                                                                     | What it does                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/site`                                                                                                                    | `page/page-home` in `shell/shell-site`                                                                                           | Home from the page JSON: centred hero with the client marquee, platform, solutions, proof, closing                                                                                                                                                                                                                                                                                                               |
| `/site/pricing`                                                                                                            | `page/page-pricing`                                                                                                              | Plan cards with the billing period switch, the plan matrix, the billing FAQ                                                                                                                                                                                                                                                                                                                                      |
| `/site/products/sql-database`                                                                                              | `page/page-product`                                                                                                              | The product pattern (SD-22): highlights, features, use cases, code, quotes, FAQ, closing                                                                                                                                                                                                                                                                                                                         |
| `/site/blog`                                                                                                               | `page/page-blog`                                                                                                                 | Featured articles, the filtered index with Load more; Subscribe shows the newsletter's success                                                                                                                                                                                                                                                                                                                   |
| `/site/contact`                                                                                                            | `page/page-contact`                                                                                                              | The sales form (validation, sending, sent), the contact channels and the FAQ                                                                                                                                                                                                                                                                                                                                     |
| `/console`                                                                                                                 | `dashboard/dashboard-home` in `ConsoleLayout` (`shell/shell-console`)                                                            | The console home: usage, the first-access steps, the domain check and the panels; Create project opens `/console/create`                                                                                                                                                                                                                                                                                         |
| `/console/create`                                                                                                          | `create/create-hub`                                                                                                              | Creation Center: connect GitHub (fills the sample accounts), import a repository or start from a template                                                                                                                                                                                                                                                                                                        |
| `/console/create/templates/:slug`, `/console/create/import/:repository`                                                    | `create/create-deploy-template`                                                                                                  | Connect Git first, then the deploy form; Deploy creates the resource and opens its deploy page                                                                                                                                                                                                                                                                                                                   |
| `/console/projects/:id`                                                                                                    | `detail/detail-resource`                                                                                                         | A project the home lists, as a resource detail; an unknown id shows the not-found part. `/console/projects` redirects to `/console/resources`                                                                                                                                                                                                                                                                    |
| `/console/resources`                                                                                                       | `view/view-table`                                                                                                                | List with filters, preferences and row actions (View, Deploy, Delete)                                                                                                                                                                                                                                                                                                                                            |
| `/console/resources/new`                                                                                                   | `create/create-page`                                                                                                             | Create with validation; Create resource adds it, toasts and opens its detail                                                                                                                                                                                                                                                                                                                                     |
| `/console/resources/:id`                                                                                                   | `detail/detail-resource`                                                                                                         | Detail of the resource; Resource actions → Copy URL, Settings (opens the edit page)                                                                                                                                                                                                                                                                                                                              |
| `/console/resources/:id/edit`                                                                                              | `edit/edit-resource`                                                                                                             | Edit with the save bar; Save updates the store, toasts and returns to the detail                                                                                                                                                                                                                                                                                                                                 |
| `/console/resources/:id/delete`                                                                                            | `edit/edit-delete-dialog` over the list                                                                                          | Typed confirmation; Delete removes the row, toasts and closes                                                                                                                                                                                                                                                                                                                                                    |
| `/console/resources/:id/deploy`                                                                                            | `state/state-async-submit`                                                                                                       | A deploy that runs outside the page: progress toast, then a toast with **Edit** and **Redeploy**                                                                                                                                                                                                                                                                                                                 |
| `/console/settings`                                                                                                        | `settings/settings-general`                                                                                                      | The account General page: organization, appearance, language and region; the save bar mounts once a field changes, and leaving with edits asks first                                                                                                                                                                                                                                                             |
| `/console/settings/usage`                                                                                                  | `account/account-usage`                                                                                                          | Plan usage by band; Change plan opens `/console/settings/billing`                                                                                                                                                                                                                                                                                                                                                |
| `/console/profile`                                                                                                         | `account/account-user-profile`                                                                                                   | The whole profile page: contributions year over year, then the profile, security, notification and preference tabs; Save updates the account menu and toasts                                                                                                                                                                                                                                                     |
| `/console/onboarding` → `/plan` → `/profile`                                                                               | `account/account-onboarding-form`                                                                                                | One wizard, its step bound to the route; creating the organization goes to the list                                                                                                                                                                                                                                                                                                                              |
| `/console/assistant`                                                                                                       | `ai/ai-chat`                                                                                                                     | AI assistant: prompt, streamed answer with reasoning and sources, suggestions; How is shop.example.com doing? draws the `get_metrics` result as stat tiles, Diagnose acme-store streams a structured answer into a key-value list; Show me the cache overview for acme-store streams a `render_ui` tree drawn with `GenerativeView` (tiles, a chart, a list and a Purge the cache button that asks for approval) |
| `/console/assistant/mcp-app`                                                                                               | `ai/ai-chat`                                                                                                                     | Show the traffic of acme-store calls `render_ui`; the Azion UI MCP App from `@aziontech/ui-mcp` draws it in `McpAppFrame`, and the page answers the handshake and allow-lists `purge_cache`                                                                                                                                                                                                                      |
| `/console/workloads/storefront`                                                                                            | `ai/ai-chat-drawer`                                                                                                              | A workload page whose Agent button opens the assistant in a drawer (a modal sheet on a phone); the same tool, structured and generated views as `/assistant`                                                                                                                                                                                                                                                     |
| `/console/settings/credentials`                                                                                            | `settings/settings-api-key`                                                                                                      | Integration API keys: pick a provider (GitHub, GitLab, Bitbucket, OpenAI, etc.), save, test and remove a key; `?provider=` picks one, and `/console/settings/api-keys` redirects here                                                                                                                                                                                                                            |
| `/console/support`                                                                                                         | `view/view-ticket-inbox`                                                                                                         | Ticket inbox: saved views with live counts, filters, bulk Assign, Change status, Merge and Close                                                                                                                                                                                                                                                                                                                 |
| `/console/support/tickets/new`                                                                                             | `create/create-ticket`                                                                                                           | Create a ticket: adds it, toasts with Open ticket and opens it; Save and add another stays                                                                                                                                                                                                                                                                                                                       |
| `/console/support/tickets/:id`                                                                                             | `detail/detail-ticket`                                                                                                           | One ticket: send a reply or a note, change status and properties, insert a canned response, Reopen                                                                                                                                                                                                                                                                                                               |
| `/console/support/customers/:id`                                                                                           | `detail/detail-customer`                                                                                                         | Customer profile: their tickets, activity and notes; New ticket opens create with the requester                                                                                                                                                                                                                                                                                                                  |
| `/console/support/settings/canned-responses`                                                                               | `settings/settings-canned-responses`                                                                                             | Canned responses: create, edit, duplicate and delete; the ticket composer inserts the same list                                                                                                                                                                                                                                                                                                                  |
| `/console/services/:id`                                                                                                    | `detail/detail-resource` ServiceOverview                                                                                         | One service with its environment switch; `/console/services` opens the seeded service                                                                                                                                                                                                                                                                                                                            |
| `/console/network-lists`, `/console/network-lists/:id`                                                                     | `view/view-network-lists`                                                                                                        | Network lists: filter, view, duplicate and delete; the detail page lists a list's entries                                                                                                                                                                                                                                                                                                                        |
| `/console/workloads`, `/console/workloads/:id`                                                                             | `view/view-table`, `detail/detail-resource`                                                                                      | The resources store under Workloads labels; a row opens its resource, Create opens the resource form                                                                                                                                                                                                                                                                                                             |
| `/console/domains`, `/console/domains/create`                                                                              | `detail/detail-domains-card`, `create/create-page`                                                                               | The domains of the account and the create form                                                                                                                                                                                                                                                                                                                                                                   |
| `/console/deployments`, `/console/deployments/:id`                                                                         | `view/view-table` (deployments), `detail/detail-deployment-logs`                                                                 | Deployments and one deployment's logs; the details card links its workload, resource and settings                                                                                                                                                                                                                                                                                                                |
| `/console/applications`, `/console/applications/:id`                                                                       | `view/view-card`, `detail/detail-resource` Application                                                                           | Application cards; a card opens that application                                                                                                                                                                                                                                                                                                                                                                 |
| `/console/functions`                                                                                                       | `edit/edit-function`                                                                                                             | The function editor (no function list block exists yet)                                                                                                                                                                                                                                                                                                                                                          |
| `/console/variables`                                                                                                       | `edit/edit-variables`                                                                                                            | Environment variables and secrets                                                                                                                                                                                                                                                                                                                                                                                |
| `/console/connectors`, `/console/connectors/:id`, `/console/connectors/new`                                                | `view/view-connectors`                                                                                                           | Connectors, one connector and the create form                                                                                                                                                                                                                                                                                                                                                                    |
| `/console/custom-pages`, `/console/custom-pages/:id`, `/console/custom-pages/new`                                          | `view/view-custom-pages`                                                                                                         | Custom pages, one page and the create form                                                                                                                                                                                                                                                                                                                                                                       |
| `/console/marketplace`, `/console/marketplace/:id`, `/console/marketplace/:id/configure`                                   | `view/view-marketplace`                                                                                                          | Marketplace solutions, one solution and its configure step                                                                                                                                                                                                                                                                                                                                                       |
| `/console/firewall`                                                                                                        | `view/view-rule-list`                                                                                                            | Firewall rules seeded from the block sample, with the rule builder drawer                                                                                                                                                                                                                                                                                                                                        |
| `/console/edge-dns`                                                                                                        | `detail/detail-dns-zone`                                                                                                         | The sample zone and its records                                                                                                                                                                                                                                                                                                                                                                                  |
| `/console/waf-rules`                                                                                                       | `view/view-waf-tuning`                                                                                                           | WAF matches to tune                                                                                                                                                                                                                                                                                                                                                                                              |
| `/console/certificate-manager`, `/console/certificate-revocation-lists/:id`                                                | `view/view-revocation-lists`                                                                                                     | Revocation lists and one list; an unknown id shows `state/state-error-page`                                                                                                                                                                                                                                                                                                                                      |
| `/console/object-storage`, `/console/object-storage/:bucket`                                                               | `view/view-file-browser`                                                                                                         | The bucket list (name, size, region, created) from the Buckets part, then one bucket's files                                                                                                                                                                                                                                                                                                                     |
| `/console/sql-database`                                                                                                    | `view/view-query-editor`                                                                                                         | Tables, a query and its results, the history                                                                                                                                                                                                                                                                                                                                                                     |
| `/console/data-stream`                                                                                                     | `edit/edit-resource` DataStream                                                                                                  | The data stream settings with its template editor                                                                                                                                                                                                                                                                                                                                                                |
| `/console/edge-pulse`                                                                                                      | `dashboard/dashboard-health-score` RealUser                                                                                      | Real-user health; each incident opens Real-Time Events                                                                                                                                                                                                                                                                                                                                                           |
| `/console/real-time-metrics`                                                                                               | `dashboard/dashboard-analytics`                                                                                                  | Traffic charts over the time range                                                                                                                                                                                                                                                                                                                                                                               |
| `/console/real-time-events`                                                                                                | `view/view-events-explorer`                                                                                                      | Event search and the event detail                                                                                                                                                                                                                                                                                                                                                                                |
| `/console/real-time-purge`                                                                                                 | `create/create-page` CreatePurge                                                                                                 | The purge form (focused)                                                                                                                                                                                                                                                                                                                                                                                         |
| `/console/settings/build-deployment`, `environments`, `users`, `teams`, `tokens`, `mfa`, `sessions`, `activity`, `billing` | the `account/*` blocks and `detail/detail-environment`                                                                           | The account settings pages; teams opens `teams/new` and `teams/:id`, billing opens the change-plan drawer and the add-card drawer, and `/console/settings/invoices` redirects to billing                                                                                                                                                                                                                         |
| `/console/create/success`, `/console/create/deploying`, `/console/create/import`                                           | `create/create-deploy-success`, `create/create-deploy-progress-dialog`, `create/create-resource-picker`                          | The steps after a template is picked                                                                                                                                                                                                                                                                                                                                                                             |
| `/console/marketplace/templates`                                                                                           | `view/view-template-browser`                                                                                                     | A template opens its create page                                                                                                                                                                                                                                                                                                                                                                                 |
| `/console/workloads/new`, `/console/workloads/:id/deploy`, `/console/workloads/:id/checklist`                              | `create/create-drawer`, `create/create-deploy-drawer`, `detail/detail-production-checklist`                                      | Add domain and deploy open over the page                                                                                                                                                                                                                                                                                                                                                                         |
| `/console/domains/:id`                                                                                                     | `detail/detail-resource` parts                                                                                                   | The domain summary                                                                                                                                                                                                                                                                                                                                                                                               |
| `/console/functions/:name` (overview, `code`, `settings`, `invocations`, `source`, `get-started`)                          | `detail/detail-resource`, `edit/edit-function`, `detail/detail-invocations`, `detail/detail-source`, `detail/detail-get-started` | One function in tabs; Source reads, edits and saves its files                                                                                                                                                                                                                                                                                                                                                    |
| `/console/observe/*`                                                                                                       | `dashboard/dashboard-*`, `view/view-events-explorer`                                                                             | Analytics, alerts, dashboards, events, the executive summary, experience, service monitoring and traffic                                                                                                                                                                                                                                                                                                         |
| `/console/secure/overview`, `scans`, `waf-tuning`                                                                          | `dashboard/dashboard-security`, `dashboard/dashboard-scan-results`, `view/view-waf-tuning`                                       | Security posture and scans                                                                                                                                                                                                                                                                                                                                                                                       |
| `/console/secure/rules`, `/new`, `/:id/edit`                                                                               | `view/view-rule-list`, `edit/edit-rule-builder` over the list                                                                    | Rules by phase; Add rule and Edit open the rule builder drawer                                                                                                                                                                                                                                                                                                                                                   |
| `/console/sql-database/schema`                                                                                             | `edit/edit-schema`                                                                                                               | The table schema editor                                                                                                                                                                                                                                                                                                                                                                                          |
| `/console/settings/billing/costs`, `/console/settings/organization`                                                        | `dashboard/dashboard-breakdown`, `account/account-hierarchy`                                                                     | The cost breakdown and the organization tree                                                                                                                                                                                                                                                                                                                                                                     |
| `/console/chat`, `/console/chat/c/:chatId`                                                                                 | `shell/shell-ai-chat`                                                                                                            | The full-page chat                                                                                                                                                                                                                                                                                                                                                                                               |
| `/console/states/*`, `/console/states/edge-error`                                                                          | `state/state-*`                                                                                                                  | Error, first use, loading, form validation and project intake                                                                                                                                                                                                                                                                                                                                                    |

## Installable flows

Every route belongs to one flow in `flows.json` (home, create, onboarding, resources,
network-lists, settings, profile, assistant, workload, support, sign-in, secure, store, observe,
site, docs, workloads, deployments, applications, functions, variables, connectors, custom-pages,
marketplace). `pnpm --filter @aziontech/ui
build:catalog` writes them into `catalog/demos.json` `flows` with the pages, block copies and glue
each one runs, and `npx @aziontech/ui add flow/<name>` installs exactly those files into an app
(`add flow` lists them), with the flow's routes generated from `src/routes/*.ts` into the app's
`src/router/flows/<name>.ts` (static `meta` only; a title or breadcrumb computed at run time falls
back to the route's `indexTitle`). Glue imports the router as the default export of `src/router`, so
the same copy runs in a create-vue app (`src/router/index.ts`). The demo bar's Flows menu is generated from the same list, so a new route
shows up there once it is in a flow; `labels` names a route whose title is set at run time.
The store is in memory, so a session can delete the seeded resource the resource and workload
links open (`1020655`): the Flows menu and the index then open the first resource left, or the
list when none is left (`liveResourcePath` in `src/lib/store.ts`), and a reload seeds it again.

### The content file of a flow

`flows/<flow>.md` holds what a script cannot know about a flow: its purpose, when to use it and when
not, one step per route, the states to open and how to adapt it. `build:catalog` copies it into
`catalog/demos.json` as the flow's `guide`, and from it come the docs page
`/product-ui/demos/<flow>`, its Markdown and the States menu of the demo bar. Every flow has one:
`check:demos` fails a flow without it, a route without a step and a state on another flow's
address.

A state opens by its address: `/console?state=loading`, `empty` or `error`
(`src/lib/demo-state.ts`).

## The demos gate

`pnpm --filter @aziontech/ui check:demos` (gate `demos`, run in CI and before every push) fails:

- a file in `src/blocks` that is not its canonical block (`azion-ui check --strict`), or that the
  manifest does not record. Change a block upstream in `packages/ui/blocks`, then copy it again
  with `add <block> --dest src/blocks --force`; never edit a copy.
- a `.vue` outside `src/pages` and `src/blocks` that `demos-allowed.json` does not list under
  `chrome` with its reason: the demo bar, and the demo-only screens no block draws yet (the domain
  and function not-found and summary cards, the Marketplace header, the workspace switch dialog and
  the organization, group and workspace create drawers, F13-RF-DEMOS-3), and an import of a file that is not
  a page, a block copy, an entry or glue listed in `demos-allowed.json`. Glue is pure data, the
  router or a store: no `.vue`, no Azion UI component and no `h()`.
- a CSS variable or an import a block copy takes from the demos app (`--demo-viewport-height`,
  `../router`): a block reads only theme and Azion UI tokens.
- a stale `catalog/demos.json`, a flow route that does not exist and a route in no flow.
- a content file that names no flow, misses a section, misses a step for a route or names an unknown
  route, opens a state outside the flow's routes, or is over 3,000 characters.
- a link that lands on not-found: every `to`, `href`, `router.push`, route `example` and path
  constant in `src` resolves against the real route table, and a param must be an id the seed
  lookups in `demos-allowed.json` know. `apps/visual/tests/demo-links.spec.ts` crawls every in-app
  link of every demo route in Chromium to back it.

The gate takes no exception list: a `demos-exceptions-must-reach-zero.json` in the app fails it,
empty or not. A copy that needs a change gets it upstream as a block option, and a link gets a real
page with seeded data.

Blocks keep the product's short paths (`/workloads`, `/settings/teams`, `/home`, `/login`); the
route tables a starter ships redirect them into the console: `/<segment>/…` to `/console/<segment>/…`
(`CONSOLE_SEGMENTS` in `src/routes/app.ts`, query and hash kept), `/home` to `/console`, `/login` and
`/signup` to `/console/auth/sign-in` and `/console/auth/sign-up` (`src/routes/auth.ts`). The website
samples link to the live azion.com with absolute URLs, and `src/lib/site-links.ts` maps the pages
the demo serves back to `/site/*` and `/docs`.

## Website (`/site`)

Each page is one `SitePage` over the page JSON `{ hero, sections }` in the block's `sample.ts`
(`contributing/docs/PATTERNS.md` maps every band to the example it was seeded from). The routes are
in `src/routes/site.ts`; the `/site` layout route (`src/pages/site/site-layout-page.vue`) renders
the `shell/shell-site` block around them, with the bar's Pricing, Blog and Contact pointed at the
demo routes, and the routes take the focused shell so the console layout stays out.
`apps/visual/tests/site-demos.spec.ts` screenshots and tests each route.

## Areas

The demos have three areas, the same three values as the block `surface` label: `/console` (the
console), `/site` (the marketing site) and `/docs` (the documentation site). `src/router.ts` builds
its routes from one file per area, each an `export default` array of `RouteRecordRaw`:
`src/routes/app.ts`, `src/routes/site.ts`, `src/routes/docs.ts` and `src/routes/auth.ts` (the
sign-in flow, under `/console/auth/**`). `src/routes/demo.ts` holds only the demo index on `/`, so a
starter, which drops it, keeps the short-path redirects of `app.ts` and `auth.ts`. A route marks its area's landing page with
`meta: { home: true }`, gives a page with parameters a working address in `meta.example`, and gives
its title in `meta.title` (a string, or a function of the route for a title that names a record).
`src/lib/pages.ts` sets the document title, moves focus to the new page's `h1` and adds the not-found
page.

`src/app.vue` is the root: `ConfigProvider`, the `RouterView`, the demo bar and the toaster. Each area
brings its own shell as a parent route. `/console` renders `src/pages/console-shell-page.vue`, which
renders the clean `shell/shell-console` copy (`src/blocks/shell-console.vue`) once around its
`RouterView` and only wires it: the demo's navigation (`src/lib/navigation.ts`, the block's `sampleNavigation` under `/console`
plus the Agent, Resources and Support entries), the breadcrumbs
from the route meta, the Create menu, the account menu entries, the workspace switch (the block's
`hierarchy` and `v-model:workspace-key`, the ⌘O switch dialog and the create drawers), the ⌘K palette's recent resources
and, on the Agent routes, the block's `agent-history` part in the rail. Its first child, `/console`, is the console
home. Every browse route (list, detail, edit, deploy, settings, assistant) is a child of that route and renders only its page body; the
detail, edit and deploy pages set their own trail with `ConsoleLayout.Breadcrumb`. The focused flows
(create, create ticket and the onboarding steps) carry `meta: { shell: 'focused' }` and sit beside
the shell route, with their own header and no rail.

## Demo index

`/` lists every demo route by area with the blocks it uses (each linked to its guidelines on the
docs site) and the tests that cover it. The list is `@aziontech/ui/catalog/demos.json`, which
`pnpm --filter @aziontech/ui build:catalog` generates from `src/routes/*.ts`, `azion-ui.blocks.json`,
`agent-tasks.json` and the visual specs, so it ships in the package and the MCP tool `search_demos`
answers from it: a request ("ticket inbox", "delete dialog") returns the route, its blocks, its page
files, its tests and the `create` command that starts an app from the same pages. A new route shows
up after `build:catalog`; `check:catalog` fails while the index is stale. The index reads the route
files without running them, so write each route as an object literal with a string `path` and a
`component: () => import('../pages/<page>.vue')` (or a `const` holding one).

The bar at the bottom corner switches the flow (or opens the index), the theme (light / dark), the direction (left to
right / right to left) and the language (English / Português, through the opt-in
`@aziontech/ui/locales/pt-BR` catalog on `ConfigProvider`). The settings can also be given in
the URL: `?theme=light&dir=rtl&lang=pt-BR`.

## Sign-in flow and docs area

Both areas render outside the console shell (`meta: { shell: 'focused' }`); their routes live in
`src/routes/auth.ts` and `src/routes/docs.ts`.

| Route                                                | Screen (block)                             | What it does                                                                                                                                  |
| ---------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `/console/auth/sign-in`                              | `auth/auth-sign-in`                        | Email, then password; a correct password opens the two-step code                                                                              |
| `/console/auth/forgot-password`                      | `auth/auth-sign-in` (reset and sent steps) | Send reset link, Check your inbox, Set a new password                                                                                         |
| `/console/auth/reset-password`                       | `auth/auth-sign-in` (new-password step)    | Reset password returns to sign in with Password updated; `?token=expired` opens Reset your password with a warning                            |
| `/console/auth/sign-up`                              | `auth/auth-sign-in` SignUp                 | Work email and password, then Check your inbox; the same answer for an address that already has an account                                    |
| `/console/auth/verify?email=`                        | `auth/auth-sign-in` CheckInbox             | Where the link went, Resend email, Return to sign in                                                                                          |
| `/console/auth/two-step?email=`                      | `auth/auth-sign-in` MfaCode                | 6-digit code or a recovery code; an accepted code opens the console home                                                                      |
| `/console/auth/invite/acme-developer`                | `auth/auth-sign-in` Invite                 | Join Acme: full name and password, Accept invitation opens the console home; `/invite/expired` explains who to ask                            |
| `/docs`                                              | `shell/shell-docs` Landing                 | Docs home in `DocLayout`: rail, search (⌘K) and footer                                                                                        |
| `/docs/get-started/first-deploy`                     | `shell/shell-docs` Article                 | The guide, with the outline                                                                                                                   |
| `/docs/applications`                                 | `shell/shell-docs` Reference               | One API reference page                                                                                                                        |
| `/docs/agent-setup`, `/docs/agent-setup/claude-code` | `shell/shell-docs` AgentSetup, AgentGuide  | Connect an agent, then one agent's guide                                                                                                      |
| `/docs/release-notes`                                | `DocChangelogEntry`                        | Releases, each one an outline entry; `/docs/changelog` redirects here                                                                         |
| `/docs/:page+`                                       | `shell/shell-docs` Topic                   | Any page of the block's `sampleTopics` tree: its trail, child pages, related pages and pager; an address not in the tree shows Page not found |

The sign-in page answers like a server, after 600 ms: the password `wrong-password` is a 401 (on
the password field), `locked@example.com` a locked account, `limited@example.com` a rate limit,
`error@example.com` a 500, `unavailable@example.com` a 503 and `timeout@example.com` no answer
(each in the card notice); any other pair signs in. On the code screen `000000` is rejected and
`999999` gets no answer. The whole flow follows the demo language (English, Português).

The auth copies are the block as shipped: the SignUp, CheckInbox and MfaCode variants take the
account, `loading` and the hrefs as props and emit `submit`, `resend` and `verified`, so the pages
in `src/pages/auth/` play the server. The pages pass `class="max-h-(--demo-viewport-height)"` to
the frame so it stops above the demo bar.

## Agent tasks

`agent-tasks.json` holds one task per main flow above (create, change, deploy, install, open a record, ask the assistant), written the way an agent uses a page: steps by
ARIA role and accessible name (`click button "Create resource"`, `type textbox "Name" "shop-api"`,
`expect text "shop-api was created."`), the same steps as `npx @aziontech/ui page` and the
`check_page` tool of the MCP server. `apps/visual/tests/agent-tasks.spec.ts` runs every task against
the built demos in the `visual` job, so a flow an agent cannot finish fails like a broken test. Try
one by hand against `pnpm preview:demos` (run it from `packages/ui`, which has Playwright):

```bash
node src/cli/cli.js page http://localhost:4174/app/resources \
  'type combobox "Filter resources" "resource-02"' 'press Enter' 'expect no link "resource-01"'
```

When a flow changes, change its task in the same commit; a new flow gets a task.

## Add or change a flow

A demo flow goes from a request to a pull request like a block. Open an issue from **New demo
flow** (`.github/ISSUE_TEMPLATE/new-demo-flow.yml`), then follow the "Demo flow" section of
[`contributing/docs/BUILD_GUIDE.md`](../../contributing/docs/BUILD_GUIDE.md#demo-flow): pages
from block copies only, the route in `flows.json`, a task in `agent-tasks.json`, a missing piece
built as a block first with `block-new`, and `pnpm --filter @aziontech/ui check:demos` before the
pull request.

## How it was built

```bash
cd apps/demos
node ../../packages/ui/src/cli/cli.js add shell/shell-console --dest src/blocks
node ../../packages/ui/src/cli/cli.js add view/view-table --dest src/blocks
node ../../packages/ui/src/cli/cli.js add account/account-onboarding-form --dest src/blocks
# … one `add` per block in the table above
```

`add` writes kebab-case files named after the block (`view-table.vue`) with its parts and sample
data beside it (`view-table-resource-row-actions.vue`, `view-table.sample.ts`); parts the demo never
renders are dropped with `remove <path>`. Every copy is its canonical block byte for byte (`add`
rewrites the local imports and keeps them sorted), so `npx @aziontech/ui diff <file>` lists nothing.
What a screen needs from the app comes in through the block's props, slots, `labels` and events,
and the pages hold that wiring:

- A page that renders a full-height block passes `class="max-h-(--demo-viewport-height)"` to its
  root, so it stops above the demo bar (F12-DS-7), and its links (`home-href`, `list-href`,
  `tickets-href`).
- `async-submit-page.vue` creates the deploy run once with the block's `createAsyncSubmitRun`,
  names the resource through `asyncSubmitServiceLabels` and passes `:show-toasts="false"`, so the
  run, not the page, owns the toasts and keeps reporting after you leave the page.
- `edit-resource-page.vue` asks before a route change drops unsaved edits through the block's
  `confirmLeave()`.
- The `ai-chat` pages pass `:history="false"`; the chat history lives in the shell's side menu
  (the `shell-console` `agent-history` part).
- Unknown records render blocks too: a resource the `detail-resource` `resource-not-found` part, a
  ticket, customer, network list, service, bucket or revocation list `state/state-error-page`.
- `support-inbox-page.vue` reads `?organization=` (the customer page's Organization link) and
  passes it to the inbox as a default Organization filter.

To update after a release, run `npx @aziontech/ui check --strict`; for each block it reports, look at
`npx @aziontech/ui diff <file>`, copy it again with `add <block> --dest src/blocks --force`;
a page that needs more from a block gets it upstream as a block option.

Outside this repository the same commands are `npx @aziontech/ui add <block>`. The shared
pieces are small: `src/lib/navigation.ts` (the rail and palette data), `src/lib/store.ts` (the resources, seeded from the `view/view-table` sample the table copy brings), `src/lib/deploy.ts` (the deploy run and its
toast), `src/lib/mock-request.ts` (the fake refresh delay the list pages share), `src/lib/copy-name.ts` (the `-copy` name a duplicate gets), `src/lib/download.ts` (saves a file the page holds), `src/lib/assistant.ts` (the assistant's canned answers), `src/lib/assistant-model.ts` (TanStack AI's `fakeText` model behind `useChat`, run in the browser with no server or key, with a deployment tool that asks for approval and a `get_metrics` client tool that runs in the browser, and a structured answer (`chat({ outputSchema, stream: true })` on a fake model that writes the schema's JSON as its answer, the way a provider with native structured output does); the pages draw the tool result with the block's `tool` slot through the block part `AiChatMetricsView` (`src/blocks/ai-chat-metrics-view.vue`, loading while the tool runs, read with `toolOutputOf`), leave every other tool to its row, and draw the structured answer with the `structured` slot through the block part `AiChatStructuredFields`, which fills in while it streams; a `render_ui` tool whose arguments stream in pieces draws the model's own view with `GenerativeView` from the partial arguments (`generativeTreeOf` from `@aziontech/ui/utils/generative`; the trees are the block's samples, picked in `src/lib/assistant-views.ts`), and a generated action runs only when the block's `sampleGenerativeActions` allows it (`src/lib/assistant-actions.ts`): `purge_cache` sends a prompt the model answers with a `purge_cache` call that asks for approval, any other action shows a toast and runs nothing. The fake connection and the `render_ui` tool are shared with the MCP App page in `src/lib/fake-model.ts`, and `src/lib/mcp-app-model.ts` also answers the MCP App's JSON-RPC messages), `src/lib/settings.ts` (theme, direction, language, reduced motion) and `src/router.ts`. Styles come in through
`src/azion-ui.css` (the theme, `@aziontech/ui/styles` and the `azion-ui.sources.css` the Azion UI Vite plugin writes from the demos' imports, the setup `azion-ui init` gives an app) and `src/styles/main.css` (the app's own base styles), and the app
lints with the strict `@aziontech/ui/eslint-plugin` preset and the Azion UI Stylelint config. Blocks import their images from `@aziontech/ui/assets/<file>`, so the demos have no public folder.

Every route is screenshotted by the styled visual suite (`apps/visual`, `tests/demos.spec.ts`),
which also runs the flows end to end (create, edit, delete, deploy toast, onboarding, assistant).

## Known gaps

Found while writing the content files of the flows (2026-12-21, ROADMAP BD-9). The flows' pages do not
promise any of these.

- **Settings:** saving a payment method asks for the card twice, and payment information is not
  saved; Refresh on teams, tokens and MFA does nothing; deactivate, reactivate and resend in Users
  are not kept; a deployment row of an environment opens a not-found page; applying a deployment
  setting to existing resources is lost on the next change; moving, labeling or deleting in the
  organization page is only a toast.
- **Profile:** the avatar upload and removal, Manage tokens and the watched link do nothing.
- **Agent and Chat:** Share, Rename, Archive, Delete and Branch do nothing; an unknown chat id opens
  the start screen; Try again in the chat history rail does nothing.
- **Support:** Merge ignores the ticket the person chose to keep.
- **Secure:** saving or deleting a rule under `/console/secure/rules` does not change the list; Held
  deliveries and Early delivery alerts do nothing; allowed WAF matches stay in the table; Import zone
  file shows on an empty zone and does nothing.
- **Store:** Sort, Prettify and Toggle columns do nothing; the Schema page keeps its own tables.
- **Observe:** a new period leaves the sample figures as they are on five dashboards; an alert or an
  incident opens an unfiltered list; two pairs of routes draw the same page.
- **Create:** the import picker is not linked from the Creation Center; an unknown template slug
  shows the sample template; Import from Git in the template browser links to a missing route.
- **Resources and Workloads:** the actions of a service and its Deployments and Settings tabs lead
  nowhere, and every service id shows the same service; some deployments link to an empty project; a
  new domain or network list is not added to its list; the Edit action of a domain opens another demo.
- **Applications and Functions:** the Build and Settings tabs, the menu and New version of an
  application do not work; the code and settings routes of a function draw two tab bars; its source
  and invocation pages accept any name.
- **Marketplace and States:** the catalog does not link to the details page, only one solution has
  one, and the two pages keep separate install lists; Cancel on the form validation page does nothing;
  canceling every upload counts as uploaded.
- **Docs:** Copy as Markdown and View as Markdown do nothing on an article.
