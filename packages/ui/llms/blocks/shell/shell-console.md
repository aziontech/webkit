# ShellConsole (`shell/shell-console`)

> The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body. Its `navigation` is the Azion console tree as data (Overview, Build, Secure, Store, Observe and Settings, each with an id and an icon, and AI), each row with an `href` the layout follows with the app's router, and the active row follows the route (`active-key` overrides it; `breadcrumbs` passes the route's trail). It renders the navigation as two bars (`activity-bar`): an icon bar that never collapses, with the symbol, one button per group, the sidebar's toggle and the account avatar at its foot, and under the header the resizable sidebar with the open group's rows under the group's name (`v-model:activity-key`; AI's body is a `ConversationHistory` of the person's chats, `chats` and `v-model:active-chat-key`, New chat emitting `chat-create`) and, pinned at its foot, the full-width outline Set up your coding agent `Button`, led by the coding agents' marks, that copies the setup prompt (`agent-prompt`, `agent-prompt-copy`, dismissed with `v-model:agent-setup`). Plan usage is one item at the foot of the sidebar, or of the icon bar while the sidebar is collapsed (`limits`, `usage-href`, `upgrade`), whose `HoverCard` lists the limits and which leads to the usage page; the sidebar collapses from the toggle or a drag of its edge (`v-model:navigation-open`). The header holds the breadcrumbs, the search trigger and the app's actions, never the account, which lives only at the foot of the icon bar; the ⌘K palette lists every navigation page; there is one main. Below 768 px of its own width the navigation becomes a drawer opened from the header's menu button. This block fills the slots: Create (`Button`) and Agent (`HighlightButton`), icon-only (`IconButton` with a `Tooltip`) while compact; Recents and Actions as `Command` groups; the account menu (`DropdownMenu` opening on Your profile, then an Organization row whose `DropdownMenu.Sub` lists the organizations of `hierarchy` with Switch account, Manage resources and Create organization, a Theme row with a `ThemeSwitcher` at its end, and Upgrade to Pro, over a `StatusIndicator`). The body is a stand-in list page (`PageHeader` and a `Card`) for view/view-table, which owns the controls row and the table; a page opens the same palette with useConsoleLayout().openSearch(). An app wires it to its routes through props: `create-href` and `agent-href` (plain links its router follows; Create also emits `create`), `create-items` (Create becomes a `DropdownMenu` and emits `create-select`), `account-items` and `docs-href` (every account menu value but Log out arrives as `account-select`, Log out as `sign-out`), and the `search` slot (its own `Command.Group`s before Recents; every palette value arrives as `search-select`). Every data prop (`navigation`, `account`, `recents`, `chats`, `limits`, `agent-prompt`, `hierarchy`, `workspace-key`) starts empty, so a copy shows only what the app passes; the states bind the sample from `sample.ts` (`sampleShellConsole`). The shell renders no toast region: the app's entry installs the toast plugin, which mounts the one region, and the other states render it and fill its slots (the body, `actions`, `sidebar-header`, `sidebar-secondary`, `activity-panel`, `header-leading`, `search`, `notifications`, `tools`, with `v-model:tools-open`) instead of copying it.

- Surface: app
- Source: `blocks/shell/shell-console/shell-console.vue` in `@aziontech/ui`
- MCP: `get_block("shell/shell-console")`
- Components: [Alert](../../components/alert.md), `claudeMark`, `codexMark`, `cursorMark`, `geminiMark`, `danielParkAvatar`, [Avatar](../../components/avatar.md), [Badge](../../components/badge.md), [Button](../../components/button.md), [Card](../../components/card.md), [Command](../../components/command.md), [ConsoleLayout](../../components/console-layout.md), `ConsoleLayoutRoot`, [ConversationHistory](../../components/conversation-history.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [HelpPanel](../../components/help-panel.md), [HighlightButton](../../components/highlight-button.md), [HoverCard](../../components/hover-card.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Item](../../components/item.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), `TableCellId`, `TableCellLink`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [ThemeSwitcher](../../components/theme-switcher.md), [ThirdPartyLogo](../../components/third-party-logo.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-color-mode`, `use-console-layout`, `use-locale`, `use-shortcuts`, `utils/clipboard`
- Skills: `azion-ui-navigation`, `azion-ui-layout`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [Data](#data) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Related](#related) · [Variants](#variants) · [Files](#files)

## Asked as

platform shell; console shell; app shell; sidebar layout; navigation rail; dashboard layout; admin layout; app layout with sidebar; estrutura do console; layout com menu lateral; menu lateral; console; console layout; layout do console; notifications panel; notifications drawer; notification center; central de notificações; painel de notificações; switch account; account switcher; organization switcher; organization in the account menu; org navigation in profile menu; trocar organização no menu de perfil; change organization; trocar conta; trocar organização; selecionar conta; console layout component; ConsoleLayout; app layout with router view; layout do console com RouterView; account list failed to load; switch account error; erro ao carregar contas; page help; help panel; info link; contextual help; ajuda da página; painel de ajuda; agent chat history; agent conversation list; chat history sidebar; histórico de conversas; histórico do agente; plan usage; usage limits; plan limits in sidebar; sidebar usage card; upgrade plan card; set up coding agent button; copy agent setup prompt; copiar prompt de setup do agente; icon rail; collapsed sidebar; uso do plano; limites do plano; sidebar recolhida; sidebar collapsed settings; limits popover; popover de limites; activity bar; barra de atividades; AI panel; painel de IA; menu por grupo; group icons in sidebar; ícone por grupo; account at the foot of the navigation; no avatar in the header; profile in the sidebar; perfil no rodapé da navegação

The application shell every signed-in page renders inside. The user browses and moves laterally between modules, so the shell keeps the whole product one step away: the navigation (an icon bar with the symbol, one button per group and the account at its foot, beside the sidebar with the open group's rows under the header), one global header (breadcrumbs, search, the app's actions; never the account) and the ⌘K palette. All of that is one component, `ConsoleLayout`: this block is the app's `App.vue`, compose it once around `RouterView` and every console page is only the body rendered through its default slot. The body here is a stand-in for `view/view-table`.

## When to use

- The root of a console app: every browse page (first-level lists, Home and dashboards, resource details with their tabs, settings) renders inside it, and so does every edit: a resource's Settings tab, its version editor (`detail/detail-version`) and the drawers opened from them.

## When not to use

- Create, import and deploy-a-template flows (`/<product>/new`, `create/create-hub`, `create/create-deploy-template`): use the focused shell headed by `top-bar/top-bar-creation`, with no rail. Editing an existing resource stays in this shell.
- Signed-out screens: `auth/auth-sign-in` with `top-bar/top-bar-auth`.
- Documentation and marketing: `shell/shell-docs`, `shell/shell-site`.
- A page needing the resizable split panel: compose `AppLayout` directly for that page.

## Building blocks

- A. Shell — `ConsoleLayoutRoot` (required)
- B. Actions — `Button` (required)
- C. Agent — `HighlightButton` (required)
- D. Hints — `Tooltip` (required)
- E. Icon actions — `IconButton` (required)
- F. Palette groups — `Command` (required)
- G. Account menu — `DropdownMenu` (required)
- G2. Organization row — `DropdownMenu.Sub`
- H. Theme — a `ThemeSwitcher` row (required)
- I. System status — `StatusIndicator` (required)
- J. Page title — `PageHeader` (stand-in body)
- K. Table frame — `Card` (stand-in body)
- L. Agent history — `ConversationHistory` (AgentHistory)
- M. Plan usage — `Tag`
- N. Agent setup — `Button`, `ThirdPartyLogo`
- O. Activity bar — `ConversationHistory` (required)
- P. Account placement — `ConsoleLayoutRoot` (required)

What each part takes: [shell-console/api.md](shell-console/api.md#building-blocks).

## Data

`navigation`, `account`, `recents`, `activeKey` and `breadcrumbs` are props (`ShellConsoleProps`, `ShellConsoleRecent` are exported from `shell-console.vue`). Every data prop starts empty: left out, the rail has no rows, the rail's foot shows no account and no account menu, the palette lists no recents, and the AI panel, Plan usage, the agent setup button and the Organization row stay empty or hidden, so a copy shows only what the app passes and never sample content. The sample data lives in `sample.ts` as `sampleShellConsole` (the tree, Applications as the active row, the account, the recents, the chats with their `now`, the limits, the agent prompt, the account tree and the workspace), which the states bind with `v-bind`; the app passes its navigation file, its signed-in user and its own data instead. The states render the shell and fill its slots instead of copying it:

Slot: default, `actions`, `sidebar-header`, `activity-panel`, `sidebar-secondary`, `header-leading`, `search`, `notifications`, `tools`.

`v-model:activity-key` is the group open in the panel (`'ai'` for the chats) and `v-model:active-chat-key` the chat open in the AI panel; `chats` lists the AI panel's conversations and `now` (ISO 8601) is the time their ages count from (empty uses the nearest `ConfigProvider` now, then the clock). `v-model:tools-open` opens and closes the tools region, and `tools-label` names it. `v-model:navigation-open` is whether the rail is expanded; `false` collapses it to its icon rail (persist it in the app, it is the person's choice). `v-model:agent-setup` is whether Set up your coding agent shows; Dismiss sets it to `false`, so persist it to remove the button for good. `hierarchy` is the account tree behind the account menu's Organization row (empty, the default, hides the row) and `v-model:workspace-key` the id of the account in it the console works in.

Prop: `activeKey`, `breadcrumbs`.

`create-href`, `agent-href`, `create-items`, `account-items` and `docs-href` connect it to the app's routes (`ShellConsoleCreateItem` and `ShellConsoleAccountItem` are exported); `system-status` takes the status page's summary (`ShellConsoleSystemStatus`, or `null` for none); `limits` (`ShellConsoleLimit[]`) and `usage-href` feed Plan usage, and `agent-prompt` the agent setup button.

Event: `sign-out`, `create`, `create-select`, `search-select`, `account-select`, `chat-create`, `upgrade`, `agent-prompt-copy`.

Handle it where the session lives: clear the token (`sessionStorage.removeItem`, the in-memory ref) and route to sign-in (`router.push('/login')`). When this block is the app's `App.vue`, there is no parent to listen, so either mount it with the handler (`createApp(App, { onSignOut })`) or render it from a thin `App.vue` (`<ConsoleShell @sign-out="signOut" />`). Never leave Log out as a menu item that does nothing.

Every prop, event and type, with the go-live code: [shell-console/api.md](shell-console/api.md#data).

## Do

- Compose `ConsoleLayoutRoot` once in `App.vue` and render every browse page through its default slot; replace this block's stand-in body with `<RouterView />`.
- Keep the navigation in one data file shared by the app; the rail and the palette both read it.
- Give every row an `href` (never `to` or `path`); derive a static `breadcrumbs` trail from the route.
- Let a detail page set its own trail, control crumb included, with `ConsoleLayout.Breadcrumb`.
- Open a page's help from `ConsoleLayout.ToolsTrigger` in its `PageHeader` `meta` slot, with the `HelpPanel` in `tools`.
- Frame a list or form body with `layout-boundary` + `layout-column`; open a detail body flush on `PageTabs`.
- Route `create-select`, `account-select` and `search-select` in the app, and leave `create-href` and `agent-href` plain links its router follows.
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
- Don't leave an empty account table when the list fails to load; show the danger `Alert` with Retry in its place.
- Don't open the notifications region as a popover over the page; it is the layout's tools region beside the content.
- Don't open page help from a boxed `IconButton`, a typed `?` or a `Tooltip` beside the title; the page's `Info` link is the one way in.

## Copy

- **Translate or reword through `labels`:** every string lives in `console-copy.ts`; pass `labels` with any key (`{ createApplication: 'Criar aplicação' }`) to replace it.
- **Palette groups:** `Recents`, `Actions`; the layout's placeholder `Search pages and commands` and its empty line come from the locale catalog.
- **Navigation and menu items:** nouns as the module pages are titled (`Your profile`, `Personal tokens`, `Activity history`, `Build and deployment`, `Account settings`); Azion product names keep theirs (`Edge DNS`, `Real-Time Metrics`). No ampersand.
- **Status:** a short state, not a sentence: `All systems operational`.
- **Load failure:** what failed, as a sentence: `The account list could not be loaded.`; the action is `Retry`, the word every block uses (auth included).
- **Header actions:** `Create`, `Agent`.
- **Agent setup:** `Set up your coding agent`, then `Prompt copied`; the tooltip says what a press does: `Copy the setup prompt`. The dismiss control is named `Dismiss agent setup`, its tooltip `Dismiss`.
- **Plan usage:** `Plan usage`, `2 near limit`, `Upgrade plan`; a limit reads amount used, a slash, amount included (`88 GB / 100 GB`).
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
- AccountSwitchError: the AccountSwitch dialog when the account list fails to load. A danger `Alert` (`The account list could not be loaded.`, action `Retry`) takes the place of the account `Table` under the search; the search, the title and the footer stay. Retry loads the list again and shows the table.
- PlanUsageRail: the ListPage with `v-model:navigation-open` false. The sidebar is closed and the icon bar stays: the symbol, one button per navigation group with its label in a tooltip, and at its foot, above the toggle and the account avatar, Plan usage as the same icon item it is with the sidebar open, named `Plan usage: 2 products near the limit`, with a warning dot; hovering it opens the limits, pressing it goes to the usage page. Above it, the agent setup is one `CopyButton` with the terminal glyph, named `Copy the coding agent setup prompt`.

## Related

- `top-bar/top-bar-creation`: the focused shell for create, import and deploy-a-template flows.
- `view/view-table`, `detail/detail-resource`, `dashboard/dashboard-home`: the page bodies rendered in the slot.

## Variants

- `ListPage` — primary (the files below)
- `DetailPage` — A resource detail page rendered through `ConsoleLayout`: the page body sets its own trail with `ConsoleLayout.Breadcrumb` (Applications, the application) ending on its environment as a control crumb, a `Select` with `variant="ghost"` and `size="small"` that searches the environments, tags each with its deployment policy and offers Add environment at its foot; while compact the header hides the crumbs but keeps the environment `Select` in place of the brand, and below `md` the body repeats the rest of the trail in its own row (back to Applications, the application name); the default slot opens flush on a full-bleed `PageTabs` with the Overview, Deployments and Settings tabs and the outlined Deploy action, which stays in view while the tab content scrolls under it.
- `Notifications` — The ListPage rendered through `ConsoleLayout` with a bell in its `actions` slot: the bell carries an unread `Badge` and toggles the layout's tools region (`v-model:tools-open`, titled Notifications, a drawer on a narrow screen), whose `tools` slot lists deploys, invitations and alerts with Mark all as read and Clear all and offers Edit and Redeploy on each deploy; a failed deploy also shows as a flash `Alert` in the `notifications` slot above the page, and an empty list reads You are all caught up through `EmptyState`.
- `PageHelp` — The ListPage rendered through `ConsoleLayout` with page help: `ConsoleLayout.ToolsTrigger` first in the `PageHeader`'s `meta` slot puts the `Info` link right after the title, and it opens and closes the layout's tools region (`v-model:tools-open`, titled Help, a drawer on a narrow screen), whose `tools` slot holds the page's `HelpPanel` topic (what an application is, when to create one, a Learn more link). The link carries `aria-expanded` and `aria-controls`; the region's close button closes it too.
- `AccountSwitch` — The ListPage rendered through `ConsoleLayout` with the account switcher in its `sidebar-header` slot, full width in the rail under the wordmark (square `Avatar`, the account name, a sort glyph; tooltip on the right; Ctrl+O or ⌘O), and in its `header-start` slot while compact (avatar and chevron only): a large `Dialog` with search over the organization, group and workspace `Table` tree (expand and collapse, type, ID and client ID), the current account (`v-model:activeKey`) marked, `choose` `(event, account)` for the app to switch and toast, the tree from `accounts` with `loading` and `error`, and Account settings in the footer.
- `AccountSwitchError` — The AccountSwitch dialog when the account list fails to load: a danger `Alert`, The account list could not be loaded., with Retry replaces the account `Table` under the search; Retry loads the tree.
- `AgentHistory` — The ListPage rendered through `ConsoleLayout` for the agent: the navigation is emptied (`:navigation="[]"`) and the `sidebar-header` slot holds the `AgentHistory` part, a `ConversationHistory` grouped by status with projects, a toolbar, times, New chat, New project and remove; pin, lock, archive, rename, move and remove update its `v-model:items` and `v-model:projects`, its search opens the layout's palette, New chat (and a project's new chat) emit `create` so the app routes to an empty chat, and New project, Share and a project's Settings emit `project-create`, `item-share` and `project-settings-open` for the app's own dialogs.
- `NoAgent` — The ListPage of a console with no assistant and no status source: `agent-href` is empty, so the header holds Create alone (no Agent, compact or not), and `system-status` is null, so the account menu ends on Upgrade to Pro with no status foot. Nothing else moves.
- `PlanUsageRail` — The ListPage with the sidebar collapsed, so only the icon bar shows: Plan usage stays the one icon item at the foot of the icon bar, above the toggle and the account avatar, with a warning dot while any limit is near; hovering or focusing it opens a `HoverCard` beside the bar with every limit, the near-limit `Tag` and Upgrade plan, and pressing it goes to the usage page; above it the agent setup is one `CopyButton` that copies the setup prompt.

Each variant is the same screen in another state: `get_block("shell/shell-console", { variant })`, or the file under `blocks/shell/shell-console/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add shell/shell-console`, or read every file on [shell-console/code.md](shell-console/code.md).

- `blocks/shell/shell-console/shell-console.vue` (`ListPage`)
- `blocks/shell/shell-console/sample.ts`
- `blocks/shell/shell-console/console-copy.ts`
- `blocks/shell/shell-console/parts/console-header-actions.vue`
- `blocks/shell/shell-console/parts/console-account-menu.vue`
- `blocks/shell/shell-console/parts/agent-history.vue`
- `blocks/shell/shell-console/parts/console-sidebar-foot.vue`
- `blocks/shell/shell-console/parts/sidebar-agent-setup.vue`
- `blocks/shell/shell-console/parts/sidebar-limits.vue`
- `blocks/shell/shell-console/parts/sidebar-limit-row.vue`
- `blocks/shell/shell-console/parts/usage-gauge.vue`
- `blocks/shell/shell-console/parts/organization-row.vue`
- `blocks/shell/shell-console/parts/theme-row.vue`
