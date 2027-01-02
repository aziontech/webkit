---
name: azion-ui-product-screens
description: Design, build or review Azion product UI on @aziontech/ui end to end — console screens and flows, signed-out pages (sign in, sign up, password reset, onboarding), settings, lists, create and edit flows, drawers and dialogs, the Marketplace and internal tools. Routes each design problem to the skill or rule that owns it, then runs the stages — check the wiring, classify, start each screen from a block, decide structure, build, copy, polish, verify, report. Its reference console-screens.md maps each Azion console screen (Workload, Application, Firewall, WAF, Function, Deployments, Object Storage, SQL Database, DNS, account and the rest) to the block and variant that draws it. Use for any product screen task, when a request names an Azion product, an API resource or a console route, or when a layout, screenshot or Figma frame of product UI has to be built. Azion web pages use azion-ui-site-pages.
scope: general
status: active
last_updated: 2026-12-29
enforced_by:
  [azion-ui-prefer-over-custom, azion-ui-component-states, azion-ui-accessibility, ui-verify, review]
---

# Skill: azion-ui-product-screens

Product UI is what people operate: the console, the Marketplace, partner surfaces and internal
tools. This pattern restates no design rule. It routes each design problem to the skill or rule
that owns it, and runs the order they apply in. Azion web pages (the site, landing pages) follow
[Building a site page](../azion-ui-site-pages/SKILL.md) instead: never compose product UI from page sections, and never apply an SD
rule to product UI. The `page/*` blocks (surface `site`) are whole marketing pages: never start a
console screen from one, and never start a site page from a product block.

Read every file from the installed package (`node_modules/@aziontech/ui/`, or `.agents/` once
`azion-ui sync` has copied the agent files), never from memory or an older copy. When an `.agents/`
copy and the package disagree, the package wins and `npx @aziontech/ui sync --check` reports the
drift.

## Routing table

Read the whole owning file before deciding. What enforces it is the owning file's own `enforced_by`: an
`azion-ui-<name>` value is rule `rules/azion-ui-<name>.md` (lint carries part of it), `ui-verify` is the
runtime check of `/azion-ui-verify`, and `review` is held by a person or a reviewing agent.

| Design problem | Owner |
| --- | --- |
| The right component for a UX moment; usability rules every surface follows | `/azion-ui-ux-heuristics`, rule `azion-ui-prefer-over-custom` |
| Loading, empty, partial, error and success states; async behaviour | [Loading, empty and error states](../azion-ui-states/SKILL.md), rule `azion-ui-component-states` |
| Form layout, grouping, labels, required and invalid fields, when to validate | [Forms](../azion-ui-form/SKILL.md) |
| Where a create, edit or settings flow lives (page or drawer), the commit bar | [Create flows](../azion-ui-create-surface/SKILL.md) |
| Where an error goes (field, section, toast, signed-out screen) and what it says | [Errors](../azion-ui-errors/SKILL.md) |
| Data tables: column model, toolbar, internal scroll, cell recipes | [Tables](../azion-ui-tables/SKILL.md) |
| The list page around a table: skeleton, search versus filters, filter bar | [List pages](../azion-ui-lists/SKILL.md) |
| Shells, navigation levels, breadcrumb, when a drawer may open | [Navigation](../azion-ui-navigation/SKILL.md), rule `azion-ui-navigation-levels` |
| Explaining a field, section, metric or page in place (info icon, help panel) | [In-product help](../azion-ui-in-product-help/SKILL.md) |
| Every interface string | [Interface text](../azion-ui-microcopy/SKILL.md), rule `azion-ui-strings` |
| Page width, inset from the chrome, vertical rhythm | [Page layout](../azion-ui-layout/SKILL.md), rule `azion-ui-page-layout` |
| Components only, tokens only, type hierarchy, spacing: the cleanup pass | `/azion-ui-quick-cleanup`, rules `azion-ui-tokens`, `azion-ui-styling` |
| Changing how a shipped component looks | rule `azion-ui-style-override` |
| Light and dark with no per-theme edits | `/azion-ui-theming-dark-mode` |
| Charts: series colours, re-theming, the chart's own states | [Charts and figures](../azion-ui-data-viz/SKILL.md) |
| AI chat, streamed answers, citations, approved actions | [AI chat and actions](../azion-ui-ai-surfaces/SKILL.md) |
| Accessibility: roles, keyboard, focus, reduced motion | rule `azion-ui-accessibility` |
| Motion: timing, easing, what may animate | `/azion-ui-motion-polish`, rule `azion-ui-motion` |
| The "feels finished" pass across a screen | `/azion-ui-final-polish` |
| Proving a screen works: both themes, widths, console errors, axe, states | `/azion-ui-verify` |
| Moving an existing app onto Azion UI, with a coverage scorecard | `/azion-ui-adoption` |
| Consuming the package: find, import, keep bundles small | `/azion-ui-usage`, rules `azion-ui-imports`, `azion-ui-performance` |
| A component the system does not ship | rule `azion-ui-construction-standards`, after `/azion-ui-adoption` files the gap |
| The Azion API from the browser; a Metrics or Events explorer | [Calling the Azion API](../azion-ui-azion-api/SKILL.md), [Query explorer](../azion-ui-query-explorer/SKILL.md) |
| API data: references by name, remote pickers, fresh lookups, typed records | [Showing API data](../azion-ui-api-data/SKILL.md), rule [azion-ui-api-data](../../rules/azion-ui-api-data.md) |
| A console's first run: sign-up, organization, first Home with the agent setup | [First run of a console](#first-run-of-a-console) below |
| Which block and variant draws an Azion console screen | [Console screens to blocks](references/console-screens.md) |
| Many resources at once, or an API with no screen | [One engine, many resources](references/one-engine.md) |

Which component exists, its API and import: the MCP (`suggest_component`, `get_component`) or
`catalog.json`. A component that is not there does not exist.

Agents to delegate to: `azion-ui-advisor` (which component and how), `azion-ui-reviewer` (review a
diff), `azion-ui-verifier` (drive the finished screen), `azion-ui-adopter` (set up the package),
`azion-ui-adoption-auditor` (how much of an app renders through Azion UI).

## First run of a console

Every console built on Azion UI greets a new account the same way, so the first minutes look and
work alike everywhere. The flow has three screens, each owned by one block; copy each block and
change only its content.

| Order | Screen | Block | Shell | Leaves to |
| --- | --- | --- | --- | --- |
| 1 | Sign up, then check your inbox | `auth/auth-sign-in` (SignUp) | signed out | the verified link, signed in |
| 2 | Organization, plan and profile | `account/account-onboarding-form` | signed out | Create organization, then Home |
| 3 | Home, first access | `dashboard/dashboard-home` (Empty) | console | the two doors, the command prompt (the agent setup card is in the console sidebar) |

- **Where a signed-in account lands.** Home, whatever the account owns; a deep link to a resource
  wins. There is no separate agent onboarding page.
- **The agent is complementary.** The console sidebar (`shell/shell-console`) renders the
  `AgentSetupCard` (`@aziontech/ui/agent-setup-card`) at its foot on every page, Home included: pick
  the agent, copy its MCP setup and the first prompt. Home itself does not render it. It is never a
  step that blocks the way to Home, and the doors to start without an agent stay on Home.
- **Dismiss for good.** The card's Dismiss sets `v-model:agent-setup` to `false`; store it on the
  server as the `ui.onboarding` user preference, never in local storage only, so it holds on every
  device.
- **Commands follow the Azion docs.** The Azion MCP servers take a personal token in
  `Authorization: Token <token>`; the card links Personal Tokens and writes the token into the
  snippet only when the app passes `token`. Never store it in the page or a committed file.
- **Connected means a real call.** Pass `agentConnection` only when the platform saw the agent's first
  call; a copy event is not a connection.
- **An app with no sign-up of its own** (it signs in with a personal token or a company login) lands
  on Home after sign-in; its sign-in page links to the platform's own sign-up.

## Workflow

Run the stages in order; ask the person at every fork the owning files leave open.

0. **Set up the project.** `@aziontech/ui` and `@aziontech/theme` are installed at a pinned
   version, `init` has wired lint, styles, the MCP and the `.agents/` files, the files are
   committed, `npx @aziontech/ui sync --check` reports no drift and `doctor` is clean (project
   contract: `docs/toolkit/CLI_SETUP.md`). Show the `init --dry-run` plan and get the person's yes before
   any setup, bundle update or CI change.
1. **Classify** the request: new screen, a block inside a screen, a multi-screen flow, a state or
   error fix, a copy change, a layout someone sent, or a review. Name the shell: signed in,
   focused creation, or signed out ([Navigation](../azion-ui-navigation/SKILL.md) confirms it).
2. **Start from a block.** For an Azion console screen, take its block and variant from
   [Console screens to blocks](references/console-screens.md) first; the block names are
   generic (`Service`, `Policy`) and the map says which Azion product each draws. For any other
   screen, `npx @aziontech/ui search` (or MCP `search_blocks`). Read the block with `view`
   (`get_block`), and copy it with `add`. A detail page is several blocks, one per tab. Search each
   tab. Map a sent layout region by region onto blocks; where it differs from the block, follow the
   block and list each difference for the person. A region no block draws is reported as a block
   for Azion UI to add. A request that covers many resources at once is planned with
   [One engine, many resources](references/one-engine.md), and its order is the person's decision.
3. **Decide the structure** from the routing table: states, forms, the create surface, errors,
   tables and lists, navigation, layout. Each decision cites the file it rests on. Structure comes
   before any polish.
4. **Build** with components the installed catalog has, tokens only, no restyling of a shipped
   component.
5. **Copy** every string under [Interface text](../azion-ui-microcopy/SKILL.md). Product names, terms, limits, plans
   and prices come from the `azion-kb` knowledge base. With no access to it, ask the person who
   requested the work and never invent a name, a price, a number or a claim.
6. **Foundation and polish:** `/azion-ui-quick-cleanup`, `/azion-ui-theming-dark-mode`,
   `/azion-ui-motion-polish`, then `/azion-ui-final-polish`.
7. **Verify:** lint and `azion-ui check`, then `/azion-ui-verify` (or the `azion-ui-verifier`
   agent): both themes, several widths, console errors, axe, every state, the primary interaction.
8. **Report:** what changed and the files touched; per region, the block it starts from; the
   package files read, with the version; findings by the file that owns them; missing blocks and
   components; differences from a sent layout; decisions left to the person.

## Guardrails

- Never write an Azion UI name from memory, and never restate a package rule as this pattern's: cite
  its file.
- Never raise a lint baseline or disable an Azion UI rule to make a gate pass.
- Never compose a screen from primitives when a block draws it.
- Never generate a screen or a form from an API contract: an OpenAPI schema is not a form design
  ([Forms](../azion-ui-form/SKILL.md), "From an API schema to controls").
- Do not commit or push unless the person asks.
