# ShellConsole API (`shell/shell-console`)

> The sections of [ShellConsole](../shell-console.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

platform shell; console shell; app shell; sidebar layout; navigation rail; dashboard layout; admin layout; app layout with sidebar; estrutura do console; layout com menu lateral; menu lateral; console; console layout; layout do console; notifications panel; notifications drawer; notification center; central de notificações; painel de notificações; switch account; account switcher; organization switcher; organization in the account menu; org navigation in profile menu; trocar organização no menu de perfil; change organization; trocar conta; trocar organização; selecionar conta; console layout component; ConsoleLayout; app layout with router view; layout do console com RouterView; account list failed to load; switch account error; erro ao carregar contas; page help; help panel; info link; contextual help; ajuda da página; painel de ajuda; agent chat history; agent conversation list; chat history sidebar; histórico de conversas; histórico do agente; plan usage; usage limits; plan limits in sidebar; sidebar usage card; upgrade plan card; set up coding agent button; copy agent setup prompt; copiar prompt de setup do agente; icon rail; collapsed sidebar; uso do plano; limites do plano; sidebar recolhida; sidebar collapsed settings; limits popover; popover de limites; activity bar; barra de atividades; AI panel; painel de IA; menu por grupo; group icons in sidebar; ícone por grupo; account at the foot of the navigation; no avatar in the header; profile in the sidebar; perfil no rodapé da navegação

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

| Slot | Scope | What goes in it |
| --- | --- | --- |
| `actions` | `{ compact }` | Header actions after Create and Agent (the Notifications bell). |
| `sidebar-header` | `{ compact }` | Content at the top of the sidebar (the AccountSwitch switcher). |
| `activity-panel` | `{ id, compact, closeNavigation }` | The body of a navigation group with no rows (the AI chats; the AgentHistory part); `closeNavigation` closes the compact drawer. |
| `sidebar-secondary` | `{ rail, compact }` | Content pinned at the foot of the sidebar, in place of the agent setup button and Plan usage. |
| `header-leading` | `{ compact }` | Content before the breadcrumbs in the header (the switcher while compact). |
| `search` | `{ query }` | The app's palette groups, before Recents. |
| `notifications` |  | Flash messages above the page body. |
| `tools` |  | The tools region beside the content (the notification list, a `HelpPanel`). |
| `docked-panels` |  | The panels that stay while the page changes: the assistant and Events, each a `DockedPanel`. |
| `default` |  | The page body (`<RouterView />` in the app); a stand-in list page when empty. |

| Prop | Type | What it does |
| --- | --- | --- |
| `activeKey` | `string` | The rail row to mark current. Left out, the layout follows the route. |
| `breadcrumbs` | `BreadcrumbItemData[]` | The trail of the current page from the route meta; `[]` on a first-level page. |
| `toolsLabel` | `string` | Accessible name of the tools region the `tools` slot fills. |
| `navigation` | `ConsoleLayoutNavGroup[]` | The rail's navigation tree; empty leaves the rail without rows. |
| `createHref` | `string` | Where Create links when it has no menu; empty keeps it a button that only emits `create`. |
| `agentHref` | `string` | Where Agent links; empty leaves Agent out, for a console with no assistant. |
| `agentPanel` | `boolean` | Agent toggles `v-model:agent-open` while the header is not compact, for an assistant in `docked-panels`. |
| `createItems` | `ShellConsoleCreateItem[]` | Entries of the Create menu; empty keeps Create a single link to `createHref`. |
| `accountItems` | `ShellConsoleAccountItem[]` | The account menu's first group. Left out, Account settings and Personal Tokens render. |
| `docsHref` | `string` | Where the account menu's Docs item links; empty keeps it a plain item. |
| `account` | `ConsoleLayoutAccount` | The signed-in account at the rail's foot, with the account menu; left out, the rail shows no account. |
| `recents` | `ShellConsoleRecent[]` | The pages the search palette lists under Recents; empty leaves Recents out. |
| `systemStatus` | `ShellConsoleSystemStatus \| null` | The system status at the account menu's foot. Left out, All systems operational renders; `null` leaves the foot out. |
| `chats` | `ConversationHistoryItem[]` | The AI chats the AI panel of the activity bar lists. |
| `now` | `string` | Reference time for the ages of the AI chats, as ISO 8601. Empty uses the nearest `ConfigProvider` `now`, then the current time. |
| `limits` | `ShellConsoleLimit[]` | The plan's metered resources, in the Plan usage popover at the foot of the sidebar; empty hides the item. |
| `usageHref` | `string` | Where the Plan usage item leads: the app's usage page. |
| `agentPrompt` | `string` | The prompt Set up your coding agent copies, above Plan usage at the foot of the sidebar; empty hides the button. |
| `hierarchy` | `ShellConsoleSwitchAccount[]` | The account tree (organizations, groups and workspaces) behind the account menu's Organization row; empty hides the row. |
| `labels` | `ShellConsoleLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:tools-open` | `boolean` | Whether the tools region beside the content is open. |
| `v-model:agent-open` | `boolean` | Whether the assistant's panel is open; Agent toggles it with `agentPanel`. |
| `v-model:navigation-open` | `boolean` | Whether the rail is expanded; `false` leaves its icon rail. Persist it, it is the person's choice. |
| `v-model:activity-key` | `string` | The navigation group open beside the activity bar (`ai` for the chats); empty follows the current page. |
| `v-model:active-chat-key` | `string \| null` | The chat open in the AI panel; `null` starts a new one. |
| `v-model:workspace-key` | `string` | Id of the account in `hierarchy` the console works in; the account menu's Organization row names its organization and it. |
| `v-model:agent-setup` | `boolean` | Whether Set up your coding agent shows at the foot of the sidebar; Dismiss sets it to `false`, so persist it to remove the button for good. |

| Event | Payload | When |
| --- | --- | --- |
| `sign-out` | `(event)` | Log out in the account menu was chosen. |
| `create` | `(event)` | Create in the header (full or compact) or the palette's Create action. |
| `create-select` | `(event, value)` | An entry of the Create menu (`create-items`) was chosen. |
| `search-select` | `(event, value)` | Any other palette value: `recent:<id>` or an `action:<id>` the app added. |
| `account-select` | `(event, value)` | Any other account menu value: `profile` (Your profile), `settings`, `personal-tokens`, `docs`, `upgrade`; from the Organization sub-menu `organization:<id>`, `switch-account`, `manage-resources`, `create-organization`. |
| `chat-create` | `(event)` | New chat in the AI panel. |
| `upgrade` | `(event)` | Upgrade plan in the Plan usage card. |
| `agent-prompt-copy` | `(event, value)` | Set up your coding agent at the foot of the sidebar copied its prompt; `value` is the prompt. |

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

## Variants

- `ListPage` — primary (the files of the block page)
- `DetailPage` — Use for the page of one resource: the trail ends on its environment, and the tabs and Deploy stay in view.
- `Notifications` — Use to add a notification list: a bell in the header opens it beside the page, and a failed deploy also shows above it.
- `PageHelp` — Use to explain a page without leaving it: the Info link after the title opens its help beside the content.
- `AccountSwitch` — Use when people work in many accounts: a switcher over the navigation searches the account tree.
- `AccountSwitchError` — Use when the account list could not load: the dialog says so and Try again loads it.
- `AgentHistory` — Use on the pages of an agent: its chats, by status and project, take the place of the navigation.
- `NoAgent` — Use for a console with no assistant and no status page: pass an empty `agentHref` and a null `systemStatus`.
- `PlanUsageRail` — Use with the sidebar closed: the icon bar alone, with Plan usage and the agent setup at its foot.

Each variant is the same screen in another state: `get_block("shell/shell-console", { variant })`, or the file under `blocks/shell/shell-console/variants/`.
