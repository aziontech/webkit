# ShellConsole

The application shell every signed-in page renders inside. The user browses and moves laterally between modules, so the shell keeps the whole product one step away: the navigation (an icon bar with the symbol, one button per group and the account at its foot, beside the sidebar with the open group's rows under the header), one global header (breadcrumbs, search, the app's actions; never the account) and the ⌘K palette. All of that is one component, `ConsoleLayout`: this block is the app's `App.vue`, compose it once around `RouterView` and every console page is only the body rendered through its default slot. The body here is a stand-in for `view/view-table`.

## When to use

- The root of a console app: every browse page (first-level lists, Home and dashboards, resource details with their tabs, settings) renders inside it, and so does every edit: a resource's Settings tab, its version editor (`detail/detail-version`) and the drawers opened from them.

## When not to use

- Create, import and deploy-a-template flows (`/<product>/new`, `create/create-hub`, `create/create-deploy-template`): use the focused shell headed by `top-bar/top-bar-creation`, with no rail. Editing an existing resource stays in this shell.
- Signed-out screens: `auth/auth-sign-in` with `top-bar/top-bar-auth`.
- Documentation and marketing: `shell/shell-docs`, `shell/shell-site`.
- A page needing the resizable split panel: compose `AppLayout` directly for that page.

## Building blocks

### A. Shell — `ConsoleLayoutRoot` (required)

Composed once in `App.vue` around `RouterView` (imported from `console-layout-root` and bound as `ConsoleLayoutRoot`, the PascalCase of the path, since the root has no dot-notation parts; a page that renders `ConsoleLayout.Breadcrumb`, as DetailPage does, imports the compound `console-layout` instead). `navigation` is the console tree as data: groups `{ id, label, icon, items }` of rows `{ id, label, icon, href }` (an in-app `href` is followed with the app's router, an external one loads normally; `tagValue` for a `Preview` badge; a row with `type: 'drill'` and `groups` opens a level). Every group carries an `id`, a `label` and an `icon` (its button in the activity bar), and every row an `icon`. Inside a drill level the way out is `SidebarMenu.Back`, the trail of the levels above it (`Menu › Applications`, each crumb returns to its level) over the current level's title, which becomes one chevron with a tooltip in the icon rail. The active row follows the current route: the block's `active-key` prop is empty by default, so with the app's own `navigation` and no `active-key` the layout matches the route; the states, whose preview has no router, pass `active-key="applications"` with the sample tree. `breadcrumbs` (a prop of this block, passed to the layout) takes a static trail from the route meta (`{ label, href? }`, the last crumb, the current page, without `href`; empty on a first-level page); a page that owns its trail renders `ConsoleLayout.Breadcrumb` instead, and a workspace page puts `data-layout-fill` on its root. `account` is the signed-in user. The layout renders the rail (resizable and collapsible, a drawer below 768 px of its own width), the header, the `SearchTrigger` wired to the ⌘K `Command` palette (every navigation page is listed), the account at the foot of the navigation, and the single `<main>`; a page opens the same palette with `useConsoleLayout().openSearch()`.

### B. Actions — `Button` (required)

In the `actions` slot: Create (`primary`, `medium`, with its icon) while not compact. It starts a new project, so it is a link to the app's create hub (`create/create-hub`; `create-href`, `/create` by default), a plain anchor the app's router follows (a document-level in-app link handler, or the router's own link interception), and it also emits `create` `(event)` for an app that opens the hub itself (`router.push('/create')` after `preventDefault`). With `create-items` it becomes a `DropdownMenu` (the `DropdownMenu.Trigger` wraps the `Button`, or the `IconButton` while compact) listing one `DropdownMenu.Item` per entry (`href` when set) and emits `create-select` `(event, value)`; the page's own create action stays in the page body. In the page body: Documentation (`outline`) and the create action, and Upgrade to Pro as an item of the account menu. A console with no create hub drops Create from its copy rather than shipping a button that does nothing.

### C. Agent — `HighlightButton` (required)

The AI assistant entry in the `actions` slot, after Create, while not compact. Its data source is the app's assistant: a console without one passes an empty `agent-href`, which leaves Agent out (both forms), and nothing else moves (NoAgent). It goes to the assistant page, so it is a link (`agent-href`, `/assistant` by default, followed with the app's router), not a button. With `agent-panel` it opens the assistant beside the page instead: a button with `aria-expanded` that toggles `v-model:agent-open`, which the app binds to the `ai/ai-chat-drawer` it renders in `docked-panels`; while the header is compact, and on the assistant's own page (where the app turns `agent-panel` off), it stays the link.

### D. Hints — `Tooltip` (required)

Names every icon-only control: the compact Create and Agent, and the bell.

### E. Icon actions — `IconButton` (required)

Create and Agent while the `actions` slot's `compact` is true (Agent keeps its `href`); the bell in Notifications.

### F. Palette groups — `Command` (required)

In the layout's `search` slot: the block's own `search` slot first (`{ query }`, the app's `Command.Group`s), then Recents (only while the query is empty) and Actions, as `Command.Group`s of `Command.Item`s. Create emits `create` and Switch theme toggles the theme; every other value (`recent:<id>`, any `action:<id>` the app adds, the app's own) is forwarded as `search-select` `(event, value)` for the app to route. The navigation pages are added by the layout, which follows their `href` itself.

### G. Account menu — `DropdownMenu` (required)

In the `account-menu` slot, the `parts/console-account-menu.vue` part (`account`, `items`, `hierarchy`, `workspace-key`, `v-model:theme`), as `DropdownMenu.Group`s: identity, the `account-items` group (Your profile first, `value="profile"`, `az-user`, then Account settings and Personal Tokens when left out; an entry takes `value`, `label`, `icon`, `href`, and `type="checkbox"` with `selected` for a preference toggle), the Organization row, the theme, Docs (linking to `docs-href` when set), Log out, and the Upgrade to Pro item over the system status foot. Every action in it is a `DropdownMenu.Item`, so the arrow keys reach all of them; the Theme row is the one control row (H). The layout opens it from the account avatar at the foot of the icon bar (from the account row in a rail without the activity bar), never from the header (P below). The layout emits `account-select` `(event, value)` for each item; the block answers `logout` by emitting `sign-out` `(event)`, forwards every other value (`profile`, `settings`, `personal-tokens`, `docs`, `upgrade`, the app's own) as its own `account-select` `(event, value)`, and clears nothing itself.

#### Organization row — `DropdownMenu.Sub`

Right after the account group, the `parts/organization-row.vue` part (`hierarchy`, `workspace-key`): its own `DropdownMenu.Group` labelled `Organization`, added without touching the groups around it; an app with its own account menu drops the same part in after its account group: one `DropdownMenu.SubTrigger` naming the organization of the account the console works in (the organization's mark: a square `Avatar` with `pattern="marble"` seeded by its name in the `colors` picked at onboarding, never initials; the organization's name and, muted after a `·`, the group or workspace when it is not the organization itself). It opens a sub-menu on hover, click or the arrow toward it (inline under the row on a phone): the organizations as items under `Organizations`, each with its mark (`organization:<id>`, the current one `selected`), then Switch account (`az-sort`), Manage resources (`az-sitemap`, the account-hierarchy page) and Create organization (`az-plus`). The tree is the `hierarchy` prop (the same Organization, Group and Workspace tree AccountSwitch lists) and the current account `v-model:workspace-key`; an empty `hierarchy`, or a key outside it, hides the row. Every value goes out as `account-select`; AccountSwitch answers `switch-account` by opening its dialog and an `organization:<id>` by switching to it.

### H. Theme — a `ThemeSwitcher` row (required)

Inside the account menu, its own `DropdownMenu.Group` holding one row (the `theme-row` part): the label `Theme` as plain text and a small `ThemeSwitcher` (System, Dark, Light) at its end, bound through the menu's `v-model:theme` to the shell's `useColorMode()`. Only the switcher is interactive: the row is not a menu item, takes no hover and emits nothing, and picking a theme keeps the menu open.

### I. System status — `StatusIndicator` (required)

At the foot of the account menu: `All systems operational` with `success` severity; switch severity and label when the status page reports an incident. The source is the status page's summary, fetched by the app (the block fetches nothing); pass it as `system-status` (`{ severity, label }`), and pass `null` while it has not answered or when the console has no status source, which drops the foot rather than claim the systems are fine (NoAgent). Left out, the foot reads All systems operational.

### J. Page title — `PageHeader` (stand-in body)

The list page's title and description, with Documentation and the create action in its `actions` slot.

### K. Table frame — `Card` (stand-in body)

Flush (`:padded="false"`), standing in for the page body; the list page's controls row and table come from `view/view-table` (Table toolbar parts), never a hand-built row of buttons in the shell.

### L. Agent history — `ConversationHistory` (AgentHistory)

The `AgentHistory` part (`parts/agent-history.vue`) in the `activity-panel` slot of an agent page, for the AI group (`id === 'ai'`), in place of the plain chat list: grouped by status, with projects, the toolbar (search, sort), times, New chat, New project and remove. It takes `v-model` (the open chat id), `v-model:items`, `v-model:projects`, `v-model:open-keys`, `v-model:open-section-keys` (the sections `recents`, `working` and `settled`), `v-model:project-sort`, `now` and `labels`; every list starts empty, and the app passes its own chats. It applies pin, lock, archive, rename, move and project pin to its `items` and `projects` models. Deleting a chat or a project asks first in a `ConfirmDialog` and emits `remove` `(event, item)` or `project-remove` `(event, project)`: the row stays until the app takes it out of `items` or `projects`, the dialog stays open while `deleting` is set and shows `deleteError` in a danger `Alert` so the person can try again; a deleted project's chats stay. It opens the layout's palette from its search with `useConsoleLayout({ optional: true })?.openSearch()`, and emits `create` `(event, project?)` for New chat and a project's new chat, which carries its project (the app routes it to an empty chat), `project-create` `(event)` for New project, `item-share` `(event, item)` for a chat's Share and `project-settings-open` `(event, project)` for a project's Settings, so the app opens its own dialogs.

### M. Plan usage — `Tag`

Plan usage sits at the foot of the icon bar, above the account, whether the sidebar is open or collapsed, and never in the sidebar: the block fills the layout's `sidebar-secondary` slot (`{ rail, compact }`) and renders `parts/sidebar-limits.vue` only in the icon bar's render (`rail`). It takes the limits as `limits` (empty, the default, hides the item) and the usage page as `usage-href`. It is the app's content, not part of `Sidebar`. It is one icon item, the size of the icon bar's buttons, with a warning dot while any limit is at 80% or more, never a card. Hovering or focusing it opens a `HoverCard` beside the bar with every limit by share used, each row with a `parts/usage-gauge.vue` ring, the amount used and the amount included, a warning `Tag` counting the near limits and `Button` Upgrade plan, which emits `upgrade`; pressing the item goes to the usage page. In the compact drawer (`compact`) it is not rendered. Filling `sidebar-secondary` yourself replaces it.

### N. Agent setup — `Button`, `ThirdPartyLogo`

Set up your coding agent sits above Plan usage at the foot of the sidebar (`parts/sidebar-agent-setup.vue`, in the same `sidebar-secondary` fill): one full-width outline `Button` (`medium`, the height of the controls around it) that leads with the stacked marks of the coding agents (Claude, Codex, Gemini, Cursor, as `ThirdPartyLogo`) and has no description, inside a `Tooltip` (`Copy the setup prompt`). Pressing it copies `agent-prompt` (empty, the default, hides the button) and emits `agent-prompt-copy`; for two seconds the label reads `Prompt copied` under a check, at the same width, and the change is announced through `useAnnouncer`. A copy the browser refuses reads `Could not copy`. Hovering or focusing the button reveals a small ghost `IconButton` with an `X` at its end (`Dismiss agent setup`, tooltip `Dismiss`; always shown on touch), outside the copy button so the two controls never nest; the label truncates to make room. Dismiss sets `v-model:agent-setup` to `false`, removes the button in both the sidebar and the rail, and moves focus to the next control at the foot of the sidebar (Plan usage). It is an action, not a link. While the sidebar is collapsed (`rail`) it is one ghost `CopyButton` with the same glyph above the Plan usage gauge, named `Copy the coding agent setup prompt`; in the compact drawer it is not rendered.

### O. Activity bar — `ConversationHistory` (required)

`activity-bar` on the layout: the navigation is two bars. The icon bar never collapses: the Azion symbol on top, orange on a dark tile the size of the account avatar, one button per navigation group (`id`, `label`, `icon`: Overview, AI, Build, Secure, Store, Observe, Settings) and, at its foot, the account avatar with the account menu. The header starts with the button that hides and shows the sidebar, before the breadcrumbs, in the same place in both states. The sidebar sits under the header and lists only the open group's rows, icon and label, under the group's name as their heading, bound with `v-model:activity-key` and opened on the group of the current page; it has no brand row and no account row, so Plan usage sits at its foot. Overview holds Dashboard, the console's first page (`dashboard/dashboard-home`), and Activity Feed. Only the sidebar collapses, its column closing while it fades: from that button, ⌘B, the open group's button, or a drag of its edge past the minimum, which follows the pointer; pressing any group's button opens it again on that group, and so does pulling or pressing the collapsed edge. No button opens a menu on hover. Every page keeps the icon bar, the AI chat included, so the reader can always leave for another product. Below 1024px the menu button opens one list of levels instead of the two bars: the groups, then the rows (or the chats) of the group picked, opened at the group of the current page, with Menu at the top to go back to every group. AI is a group with no rows: its panel comes from the layout's `activity-panel` slot, a `ConversationHistory` of the person's chats bound to `v-model:active-chat-key`, emitting `chat-create` from New chat.

### P. Account placement — `ConsoleLayoutRoot` (required)

The signed-in account (avatar, name and the account menu) has one home in this shell: the foot of the navigation. With the activity bar it is the avatar at the foot of the icon bar, which never collapses, so the account is on screen at every width the bar shows; in the compact drawer it is the account row at its foot. A rail without the activity bar keeps it as the account row at the rail's foot, which becomes the avatar in the icon rail. The global header carries no user account (the organization switcher of AccountSwitch is not the user's profile and keeps its place): it holds the button that hides the sidebar, the breadcrumbs, search and the app's actions only, so the identity is not shown twice and the header keeps its width for the trail and Create. The account returns to a top bar only where the navigation is gone: the focused creation shell (`top-bar/top-bar-creation`), whose bar ends on the account avatar because there is no rail to hold it, and the signed-out bar has no account at all (`top-bar/top-bar-auth`). `ConsoleLayout` enforces it: its header renders no avatar, whatever the app passes.

## Data

`shell-console.vue` exports `ShellConsoleProps`, `ShellConsoleRecent`, `ShellConsoleCreateItem`, `ShellConsoleAccountItem`, `ShellConsoleSystemStatus` and `ShellConsoleLimit`. Every data prop starts empty: left out, the rail has no rows, the rail's foot shows no account and no account menu, the palette lists no recents, and the AI panel, Plan usage, the agent setup button and the Organization row stay empty or hidden, so a copy shows only what the app passes and never sample content. The sample data lives in `sample.ts` as `sampleShellConsole` (the tree, Applications as the active row, the account, the recents, the chats with their `now`, the limits, the agent prompt, the account tree and the workspace), which the states bind with `v-bind`; the app passes its navigation file, its signed-in user and its own data instead. The states render the shell and fill its slots instead of copying it:

| Slot                | Scope                              | What goes in it                                                                                                                 |
| ------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `actions`           | `{ compact }`                      | Header actions after Create and Agent (the Notifications bell).                                                                 |
| `sidebar-header`    | `{ compact }`                      | Content at the top of the sidebar (the AccountSwitch switcher).                                                                 |
| `activity-panel`    | `{ id, compact, closeNavigation }` | The body of a navigation group with no rows (the AI chats; the AgentHistory part); `closeNavigation` closes the compact drawer. |
| `sidebar-secondary` | `{ rail, compact }`                | Content pinned at the foot of the sidebar, in place of the agent setup button and Plan usage.                                   |
| `header-leading`    | `{ compact }`                      | Content before the breadcrumbs in the header (the switcher while compact).                                                      |
| `search`            | `{ query }`                        | The app's palette groups, before Recents.                                                                                       |
| `notifications`     |                                    | Flash messages above the page body.                                                                                             |
| `tools`             |                                    | The tools region beside the content (the notification list, a `HelpPanel`).                                                     |
| `docked-panels`     |                                    | The panels that stay while the page changes: the assistant and Events, each a `DockedPanel`.                                    |
| `default`           |                                    | The page body (`<RouterView />` in the app); a stand-in list page when empty.                                                   |

| Prop                      | Type                               | What it does                                                                                                                                |
| ------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `activeKey`               | `string`                           | The rail row to mark current. Left out, the layout follows the route.                                                                       |
| `breadcrumbs`             | `BreadcrumbItemData[]`             | The trail of the current page from the route meta; `[]` on a first-level page.                                                              |
| `toolsLabel`              | `string`                           | Accessible name of the tools region the `tools` slot fills.                                                                                 |
| `navigation`              | `ConsoleLayoutNavGroup[]`          | The rail's navigation tree; empty leaves the rail without rows.                                                                             |
| `createHref`              | `string`                           | Where Create links when it has no menu; empty keeps it a button that only emits `create`.                                                   |
| `agentHref`               | `string`                           | Where Agent links; empty leaves Agent out, for a console with no assistant.                                                                 |
| `agentPanel`              | `boolean`                          | Agent toggles `v-model:agent-open` while the header is not compact, for an assistant in `docked-panels`.                                    |
| `createItems`             | `ShellConsoleCreateItem[]`         | Entries of the Create menu; empty keeps Create a single link to `createHref`.                                                               |
| `accountItems`            | `ShellConsoleAccountItem[]`        | The account menu's first group. Left out, Account settings and Personal Tokens render.                                                      |
| `docsHref`                | `string`                           | Where the account menu's Docs item links; empty keeps it a plain item.                                                                      |
| `account`                 | `ConsoleLayoutAccount`             | The signed-in account at the rail's foot, with the account menu; left out, the rail shows no account.                                       |
| `recents`                 | `ShellConsoleRecent[]`             | The pages the search palette lists under Recents; empty leaves Recents out.                                                                 |
| `systemStatus`            | `ShellConsoleSystemStatus \| null` | The system status at the account menu's foot. Left out, All systems operational renders; `null` leaves the foot out.                        |
| `chats`                   | `ConversationHistoryItem[]`        | The AI chats the AI panel of the activity bar lists.                                                                                        |
| `now`                     | `string`                           | Reference time for the ages of the AI chats, as ISO 8601. Empty uses the nearest `ConfigProvider` `now`, then the current time.             |
| `limits`                  | `ShellConsoleLimit[]`              | The plan's metered resources, in the Plan usage popover at the foot of the sidebar; empty hides the item.                                   |
| `usageHref`               | `string`                           | Where the Plan usage item leads: the app's usage page.                                                                                      |
| `agentPrompt`             | `string`                           | The prompt Set up your coding agent copies, above Plan usage at the foot of the sidebar; empty hides the button.                            |
| `hierarchy`               | `ShellConsoleSwitchAccount[]`      | The account tree (organizations, groups and workspaces) behind the account menu's Organization row; empty hides the row.                    |
| `labels`                  | `ShellConsoleLabels`               | Copy that replaces the English defaults, key by key.                                                                                        |
| `v-model:tools-open`      | `boolean`                          | Whether the tools region beside the content is open.                                                                                        |
| `v-model:agent-open`      | `boolean`                          | Whether the assistant's panel is open; Agent toggles it with `agentPanel`.                                                                  |
| `v-model:navigation-open` | `boolean`                          | Whether the rail is expanded; `false` leaves its icon rail. Persist it, it is the person's choice.                                          |
| `v-model:activity-key`    | `string`                           | The navigation group open beside the activity bar (`ai` for the chats); empty follows the current page.                                     |
| `v-model:active-chat-key` | `string \| null`                   | The chat open in the AI panel; `null` starts a new one.                                                                                     |
| `v-model:workspace-key`   | `string`                           | Id of the account in `hierarchy` the console works in; the account menu's Organization row names its organization and it.                   |
| `v-model:agent-setup`     | `boolean`                          | Whether Set up your coding agent shows at the foot of the sidebar; Dismiss sets it to `false`, so persist it to remove the button for good. |

| Event               | Payload          | When                                                                                                                                                                                                                       |
| ------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sign-out`          | `(event)`        | Log out in the account menu was chosen.                                                                                                                                                                                    |
| `create`            | `(event)`        | Create in the header (full or compact) or the palette's Create action.                                                                                                                                                     |
| `create-select`     | `(event, value)` | An entry of the Create menu (`create-items`) was chosen.                                                                                                                                                                   |
| `search-select`     | `(event, value)` | Any other palette value: `recent:<id>` or an `action:<id>` the app added.                                                                                                                                                  |
| `account-select`    | `(event, value)` | Any other account menu value: `profile` (Your profile), `settings`, `personal-tokens`, `docs`, `upgrade`; from the Organization sub-menu `organization:<id>`, `switch-account`, `manage-resources`, `create-organization`. |
| `chat-create`       | `(event)`        | New chat in the AI panel.                                                                                                                                                                                                  |
| `upgrade`           | `(event)`        | Upgrade plan in the Plan usage card.                                                                                                                                                                                       |
| `agent-prompt-copy` | `(event, value)` | Set up your coding agent at the foot of the sidebar copied its prompt; `value` is the prompt.                                                                                                                              |

```vue
<ShellConsole
  :navigation="navigation"
  :account="user"
  :breadcrumbs="route.meta.breadcrumbs ?? []"
  @create="router.push('/create')"
  @search-select="(_event, value) => openRecent(value)"
  @account-select="(_event, value) => router.push(accountRoutes[value])"
  @sign-out="signOut"
>
  <RouterView />
</ShellConsole>
```

Handle it where the session lives: clear the token (`sessionStorage.removeItem`, the in-memory ref) and route to sign-in (`router.push('/login')`). When this block is the app's `App.vue`, there is no parent to listen, so either mount it with the handler (`createApp(App, { onSignOut })`) or render it from a thin `App.vue` (`<ConsoleShell @sign-out="signOut" />`). Never leave Log out as a menu item that does nothing.

## Do

- Compose `ConsoleLayoutRoot` once in `App.vue` and render every browse page through its default slot; replace this block's stand-in body with `<RouterView />`.
- Keep the navigation in one data file shared by the app; the rail and the palette both read it.
- Give every row an `href` (never `to` or `path`); derive a static `breadcrumbs` trail from the route.
- Let a detail page set its own trail, control crumb included, with `ConsoleLayout.Breadcrumb`.
- Open a page's help from `ConsoleLayout.ToolsTrigger` in its `PageHeader` `meta` slot, with the `HelpPanel` in `tools`.
- Frame a list or form body with `layout-boundary` + `layout-column`; open a detail body flush on `PageTabs`.
- Route `create-select`, `account-select` and `search-select` in the app, and leave `create-href` and `agent-href` plain links its router follows.
- Render the assistant and Events once, in `docked-panels`, and store where the reader keeps them; a panel inside a page closes with it.
- Put an agent page's chats in the `activity-panel` slot with the `AgentHistory` part, for the AI group.
- Install `ToastPlugin` once in the app entry (`createApp(App).use(ToastPlugin)`, `bottom-end` by default); it mounts the app's one toast region, and the shell and its pages only call `toast`.

## Don't

- Don't render `AppLayout`, `Sidebar`, `AppHeader`, `SearchTrigger`, a `Command` palette or a `<main>` in a page; the layout owns them.
- Don't render a `Toaster` in the shell or a page next to `ToastPlugin`; the app has one toast region.
- Don't focus the page `h1` from a page's `onMounted`; the layout focuses it on every route change.
- Don't put a page's control crumb in `App.vue`, or size a body with `calc(100dvh - …)`.
- Don't render the rail on a create, import or deploy-a-template flow; do keep it on edit and settings pages, which live inside this shell.
- Don't pass `active-key` to fake the active row when the app has a router; leave it empty and the route decides.
- Don't fork the account menu or the Create action to add an entry; pass `account-items` or `create-items`.
- Don't add page actions to the global header; they belong to the page's header, controls row or tab row.
- Don't hide the account when the sidebar is collapsed or the navigation is the drawer: it stays at the foot of the icon bar.
- Don't put the signed-in user's avatar, profile button or account menu in the header, through `actions`, `header-leading` or anything else; it lives at the foot of the navigation (P). The organization switcher of AccountSwitch is a different control: it picks the workspace, not the person, and may sit in `header-leading` while compact.
- Don't build usage or any other card into the rail's navigation or into `Sidebar`; pass it through `sidebar-secondary`, and give it a one-button form for the icon bar.
- Don't leave a group without an `icon` or a row without one: the icon bar draws the group's button from it, and the sidebar lists the rows with theirs.
- Don't show the plan limits in a plain tooltip on the icon bar; the `HoverCard` lists them where the pointer already is.
- Don't render the account switcher in both `sidebar-header` and `header-leading` at once; pick by the slots' `compact`.
- Don't leave an empty account table when the list fails to load; show the danger `Alert` with Try again in its place.
- Don't open the notifications region as a popover over the page; it is the layout's tools region beside the content.
- Don't open page help from a boxed `IconButton`, a typed `?` or a `Tooltip` beside the title; the page's `Info` link is the one way in.

## Copy

- **Translate or reword through `labels`:** every string lives in `console-copy.ts`; pass `labels` with any key (`{ createApplication: 'Criar aplicação' }`) to replace it.
- **Palette groups:** `Recents`, `Actions`; the layout's placeholder `Search pages and commands` and its empty line come from the locale catalog.
- **Navigation and menu items:** nouns as the module pages are titled (`Your profile`, `Personal Tokens`, `Activity history`, `Build and deployment`, `Account settings`); Azion product names keep theirs (`Edge DNS`, `Real-Time Metrics`). No ampersand.
- **Status:** a short state, not a sentence: `All systems operational`.
- **Load failure:** what failed, as a sentence: `The account list could not be loaded.`; the action is `Try again`, the word every block uses (auth included).
- **Header actions:** `Create`, `Agent`.
- **Agent setup:** `Set up your coding agent`, then `Prompt copied`; the tooltip says what a press does: `Copy the setup prompt`. The dismiss control is named `Dismiss agent setup`, its tooltip `Dismiss`.
- **Plan usage:** `Plan usage`, `2 Near Limit`, `Upgrade plan`; a limit reads amount used, a slash, amount included (`88 GB / 100 GB`).
- **Module create:** `Create` plus the entity: `Create application`.

## Accessibility

- One `main` (the layout's), one `banner` (the header), the rail as a labelled navigation (`Main navigation`); the page body starts with its `h1` (`PageHeader`).
- ⌘K / Ctrl K opens the palette, announced through `aria-keyshortcuts` on the search; focus returns to the trigger on close.
- The rail's drawer traps focus while open, closes on `Escape` and when a row is chosen, and returns focus to the menu button.
- Icon-only controls have both an `aria-label` and a tooltip.
- The bell is a toggle (`aria-pressed`) and names the unread count; unread items carry a visually hidden `Unread:` prefix, not colour alone.

## States

- ListPage: a first-level list page in the `ConsoleLayout` default slot: no breadcrumb on a first level, the page opens on its `PageHeader` (title, description, Documentation and the create action) over the page body. The controls row and the table belong to `view/view-table`, which builds them from the Table toolbar parts; the shell does not draw them.
- DetailPage: a resource detail page rendered through `ConsoleLayout`. The page body sets its own trail with `ConsoleLayout.Breadcrumb`: Applications and the application as `items`, then the environment in its slot, a `Select` with `variant="ghost"` and `size="small"` labelled `Switch environment` (a search `Input`, each environment tagged with its deployment policy, a muted line when nothing matches, Add environment at its foot). While compact the header hides the crumbs but keeps the environment `Select` in place of the brand, so Deploy always has its target in view; the body repeats the rest of the trail under `md` in its own `nav` row named Application (a ghost back `IconButton` to Applications and the application name). The default slot is flush and opens on a full-bleed `PageTabs` (Overview, Deployments, Settings, the outlined Deploy in `#actions`), sticky at the top of the layout's scrolling region so it stays in view while the tab content scrolls under it; no `main` of its own, the layout owns it.
- Notifications: the ListPage through `ConsoleLayout` with the bell after Create and Agent in the `actions` slot; it toggles the layout's tools region (`v-model:tools-open`, `tools-label="Notifications"`), a region beside the content and a drawer when narrow. The `tools` slot holds the list as `Item.List` of `Item` rows (`Item.Media type="icon"` toned through `data-type`, title, description, time, `Item.Actions`), five at a time with `Show older` for the rest: unread items marked with a `New` tag (and a visually hidden `Unread:` prefix), Edit and Redeploy on each deploy, Mark all as read, Clear all (it empties the list and toasts `Notifications cleared.` with Undo, which brings them back), and the `ListState` empty state `You are all caught up` once cleared. The failed deploy also shows as a flash Alert (Edit, Redeploy) in the `notifications` slot above the page. The bell's `aria-label` carries the unread count, `aria-pressed` follows the region, and the `Badge` on it is hidden from assistive technology.
- PageHelp: the ListPage through `ConsoleLayout` with page help. `ConsoleLayout.ToolsTrigger` is first in the `PageHeader`'s `meta` slot, so the `Info` link (named `Info about applications`) sits right after the h1 on the same line; it toggles the layout's tools region (`v-model:tools-open`, `tools-label="Help"`, a drawer when narrow), carries `aria-expanded` and, while open, `aria-controls` on the region's body. The `tools` slot holds the `HelpPanel` topic: what an application is, when to create one, and the Learn more link to the documentation. The region's close button closes it as well; focus stays on the link.
- AccountSwitch: the ListPage through `ConsoleLayout` with the current account in the `sidebar-header` slot, full width at the top of the sidebar (square `Avatar` with its initials, the name, a sort glyph), `Switch account (Ctrl+O)` on its tooltip (to the right) and `aria-keyshortcuts`; the rail slot renders nothing while `compact` is true, and the same switcher moves to the `header-leading` slot, before the breadcrumbs, with the avatar and the chevron only (the name stays in its `aria-label`). It and the shortcut open a large `Dialog`, rendered beside the layout, with a search `Input` (name, ID or client ID) over a `Table` of the account tree: organizations, groups and workspaces indented by depth, expand and collapse buttons with `aria-expanded`, each name a button that switches, `Current` on the active one, type (Organization, Group, Workspace) as a medium `Tag`, ID and client ID as `TableCellId`. Each name is a `TableCellLink` with the account's icon. The tree is the `accounts` prop; the app loads it when `v-model:open` turns true and sets `loading`, which shows the `Table` loading rows, or `error`. The table pages ten rows at a time (`paginated`). Choosing an account closes the dialog and emits `choose` `(event, account)`; the app switches, then sets `v-model:activeKey` and toasts `Switched to <name>.` itself, so the screen never claims a switch that did not happen (choosing the current account only says so). Choosing an organization in the account menu's Organization row does the same, and its Switch account opens the dialog. The footer shows the current account and Account settings. A search with no match shows Clear search. The search `Input` takes its `id` from `useId()` so the dialog can focus it on open.
- AgentHistory: the ListPage through `ConsoleLayout` on an agent page: the AI group is open (`activity-key="ai"`) and the `activity-panel` slot holds the `AgentHistory` part (named `Agent chats`) in place of the plain chat list: chats grouped by status (running first), pinned on top, projects with their chats, the toolbar's search opening the palette, the time of each chat, New chat and New project, and the item and project menus (pin, rename, share, lock, move, archive; pin, settings, remove, new chat).
- NoAgent: the ListPage of a console with no assistant and no status source. `agent-href` is empty, so the header's `actions` slot holds Create alone, compact or not; `system-status` is `null`, so the account menu ends on Upgrade to Pro with no `StatusIndicator` foot. Nothing else moves: no placeholder, no disabled Agent, no Unknown status.
- AccountSwitchError: the AccountSwitch dialog when the account list fails to load. A danger `Alert` (`The account list could not be loaded.`, action `Try again`) takes the place of the account `Table` under the search; the search, the title and the footer stay. Try again loads the list again and shows the table.
- PlanUsageRail: the ListPage with `v-model:navigation-open` false. The sidebar is closed and the icon bar stays: the symbol, one button per navigation group with its label in a tooltip, and at its foot, above the account avatar, Plan usage as the same icon item it is with the sidebar open, named `Plan usage: 2 products near the limit`, with a warning dot; hovering it opens the limits, pressing it goes to the usage page. Above it, the agent setup is one `CopyButton` with the terminal glyph, named `Copy the coding agent setup prompt`.

## Related

- `top-bar/top-bar-creation`: the focused shell for create, import and deploy-a-template flows.
- `view/view-table`, `detail/detail-resource`, `dashboard/dashboard-home`: the page bodies rendered in the slot.
