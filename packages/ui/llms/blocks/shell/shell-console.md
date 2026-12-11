# ShellConsole (`shell/shell-console`)

> The console shell as one component: `ConsoleLayout`, composed once in the app around RouterView, so a console page is only its body. Its `navigation` is the Azion console tree as data (Overview, Build, Secure, Store, Observe and Settings, each with an id and an icon, and AI), each row with an `href` the layout follows with the app's router, and the active row follows the route (`activeId` overrides it; `breadcrumbs` passes the route's trail); it renders the navigation as two bars (`activity-bar`): an icon bar that never collapses, with the symbol, one button per group (Overview, AI, Build, Secure, Store, Observe and Settings), the sidebar's toggle and the account avatar at its foot, and under the header the resizable sidebar with the open group's rows under the group's name (`v-model:activity-key`; AI's body is a `ConversationHistory` of the person's chats) and, pinned at its foot, the full-width outline Set up your coding agent `Button`, led by the coding agents' marks, that copies the setup prompt (`agent-prompt`, `agent-prompt-copy`); Plan usage is one icon item at the foot of the icon bar (`limits`, `usage-href`, `upgrade`), whose `HoverCard` lists the limits and which leads to the usage page, which collapses from the toggle or a drag of its edge (`v-model:navigation-open`); the header with breadcrumbs, the search trigger and the app's actions, and never the account, which lives only at the foot of the icon bar (it returns to a top bar only in the creation shell, top-bar/top-bar-creation, where the navigation is gone), the ⌘K palette listing every navigation page, and the single main. Below 768 px of its own width the rail becomes a drawer opened from the header's menu button. This block fills the slots and emits `create`, `search-select`, `account-select` and `sign-out`: Create (`Button`) and Agent (`HighlightButton`), icon-only (`IconButton` with a `Tooltip`) while compact; Recents and Actions as `Command` groups; the account menu (`DropdownMenu` opening on Your profile, then an Organization row whose `DropdownMenu.Sub` lists the organizations of `hierarchy` with Switch account, Manage resources and Create organization, whose Theme row is a label with a `ThemeSwitcher` at its end and Upgrade to Pro an item, over a `StatusIndicator`). The body is a stand-in list page (`PageHeader` and a `Card`) for view/view-table, which owns the controls row and the table; a page opens the same palette with useConsoleLayout().openSearch(). The shell mounts the app's one `Toaster`, and the other states render it and fill its slots (the body, `actions`, `sidebar-header`, `sidebar-secondary`, `header-leading`, `notifications`, `tools`, with `v-model:tools-open`) instead of copying it.

- Surface: app
- Source: `blocks/shell/shell-console/shell-console.vue` in `@aziontech/ui`
- MCP: `get_block("shell/shell-console")`
- Components: [Alert](../../components/alert.md), `claudeMark`, `codexMark`, `cursorMark`, `geminiMark`, `danielParkAvatar`, [Avatar](../../components/avatar.md), [Badge](../../components/badge.md), [Button](../../components/button.md), [Card](../../components/card.md), [Command](../../components/command.md), [ConsoleLayout](../../components/console-layout.md), `ConsoleLayoutRoot`, [ConversationHistory](../../components/conversation-history.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [HelpPanel](../../components/help-panel.md), [HighlightButton](../../components/highlight-button.md), [HoverCard](../../components/hover-card.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Item](../../components/item.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), `TableCellId`, `TableCellLink`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [ThemeSwitcher](../../components/theme-switcher.md), [ThirdPartyLogo](../../components/third-party-logo.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-color-mode`, `use-shortcuts`, `utils/clipboard`
- Skills: `azion-ui-navigation`, `azion-ui-layout`

## Asked as

platform shell; console shell; app shell; sidebar layout; navigation rail; dashboard layout; admin layout; app layout with sidebar; estrutura do console; layout com menu lateral; menu lateral; console; console layout; layout do console; notifications panel; notifications drawer; notification center; central de notificações; painel de notificações; switch account; account switcher; organization switcher; organization in the account menu; org navigation in profile menu; trocar organização no menu de perfil; change organization; trocar conta; trocar organização; selecionar conta; console layout component; ConsoleLayout; app layout with router view; layout do console com RouterView; account list failed to load; switch account error; erro ao carregar contas; page help; help panel; info link; contextual help; ajuda da página; painel de ajuda; plan usage; usage limits; plan limits in sidebar; sidebar usage card; upgrade plan card; set up coding agent button; copy agent setup prompt; copiar prompt de setup do agente; icon rail; collapsed sidebar; uso do plano; limites do plano; sidebar recolhida; sidebar collapsed settings; limits popover; popover de limites; activity bar; barra de atividades; AI panel; painel de IA; menu por grupo; group icons in sidebar; ícone por grupo; account at the foot of the navigation; no avatar in the header; profile in the sidebar; perfil no rodapé da navegação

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

Composed once in `App.vue` around `RouterView` (imported from `console-layout-root` and bound as `ConsoleLayoutRoot`, the PascalCase of the path, since the root has no dot-notation parts; a page that renders `ConsoleLayout.Breadcrumb`, as DetailPage does, imports the compound `console-layout` instead). `navigation` is the console tree as data: groups `{ id, label, icon, items }` of rows `{ id, label, icon, href }` (an in-app `href` is followed with the app's router, an external one loads normally; `tagValue` for a `Preview` badge; a row with `type: 'drill'` and `groups` opens a level). Every group carries an `id`, a `label` and an `icon` (its button in the activity bar), and every row an `icon`. Inside a drill level the way out is `SidebarMenu.Back`, a full-width row like the others (the chevron in the icon box, `Back to …`), which becomes one chevron with a tooltip in the icon rail. The active row follows the current route; leave `active-id` out in the app. Left out with the sample tree, the block marks Applications because its preview has no router; with your own `navigation` it passes nothing and the layout follows the route. `breadcrumbs` (a prop of this block, passed to the layout) takes a static trail from the route meta (`{ label, href? }`, the last crumb, the current page, without `href`; empty on a first-level page); a page that owns its trail renders `ConsoleLayout.Breadcrumb` instead, and a workspace page puts `data-layout-fill` on its root. `account` is the signed-in user. The layout renders the rail (resizable and collapsible, a drawer below 768 px of its own width), the header, the `SearchTrigger` wired to the ⌘K `Command` palette (every navigation page is listed), the account at the foot of the navigation, and the single `<main>`; a page opens the same palette with `useConsoleLayout().openSearch()`.

### B. Actions — `Button` (required)

In the `actions` slot: Create (`primary`, `medium`, with its icon) while not compact; it emits `create` and the app opens its creation hub (`router.push('/create')`). In the page body: Documentation (`outline`) and the create action, and Upgrade to Pro as an item of the account menu.

### C. Agent — `HighlightButton` (required)

The AI assistant entry in the `actions` slot, after Create, while not compact. It goes to the assistant page, so it is a link (`href="/assistant"`, followed with the app's router), not a button; an Agent that opens a panel in place (the workload drawer of `ai/ai-chat-drawer`) is a button with `aria-expanded` and `aria-controls` instead.

### D. Hints — `Tooltip` (required)

Names every icon-only control: the compact Create and Agent, and the bell.

### E. Icon actions — `IconButton` (required)

Create and Agent while the `actions` slot's `compact` is true (Agent keeps its `href`); the bell in Notifications.

### F. Palette groups — `Command` (required)

In the `search` slot: Recents (only while the query is empty) and Actions, as `Command.Group`s of `Command.Item`s; Create emits `create` and Switch theme toggles the theme; every other value (`recent:<id>`, any `action:<id>` the app adds) is forwarded as `search-select` `(event, value)` for the app to route. The navigation pages are added by the layout, which follows their `href` itself.

### G. Account menu — `DropdownMenu` (required)

In the `account-menu` slot, the `parts/account-menu.vue` part (`account`, `hierarchy`, `workspace-key`, `v-model:theme`), as `DropdownMenu.Group`s: identity, Your profile (first, `value="profile"`, `az-user`), Account settings and Personal tokens, the Organization row, the theme, Docs, Log out, and the Upgrade to Pro item over the system status foot. Every action in it is a `DropdownMenu.Item`, so the arrow keys reach all of them; the Theme row is the one control row (H). The layout opens it from the account avatar at the foot of the icon bar (from the account row in a rail without the activity bar), never from the header (P below). The layout emits `account-select` `(event, value)` for each item; the block answers `logout` by emitting `sign-out` `(event)`, forwards every other value (`profile`, `settings`, `personal-tokens`, `docs`, `upgrade`) as its own `account-select` `(event, value)`, and clears nothing itself.

### G2. Organization row — `DropdownMenu.Sub`

Right after the account group, the `parts/organization-row.vue` part (`hierarchy`, `workspace-key`): its own `DropdownMenu.Group` labelled `Organization`, added without touching the groups around it; an app with its own account menu drops the same part in after its account group: one `DropdownMenu.SubTrigger` naming the organization of the account the console works in (the organization's mark: a square `Avatar` with `pattern="marble"` seeded by its name in the `colors` picked at onboarding, never initials; the organization's name and, muted after a `·`, the group or workspace when it is not the organization itself). It opens a sub-menu on hover, click or the arrow toward it (inline under the row on a phone): the organizations as items under `Organizations`, each with its mark (`organization:<id>`, the current one `selected`), then Switch account (`az-sort`), Manage resources (`az-sitemap`, the account-hierarchy page) and Create organization (`az-plus`). The tree is the `hierarchy` prop (the same Organization, Group and Workspace tree AccountSwitch lists) and the current account `v-model:workspace-key`; an empty `hierarchy`, or a key outside it, hides the row. Every value goes out as `account-select`; AccountSwitch answers `switch-account` by opening its dialog and an `organization:<id>` by switching to it.

### H. Theme — a `ThemeSwitcher` row (required)

Inside the account menu, its own `DropdownMenu.Group` holding one row (the `theme-row` part): the label `Theme` as plain text and a small `ThemeSwitcher` (System, Dark, Light) at its end, bound to `useColorMode()`. Only the switcher is interactive: the row is not a menu item, takes no hover and emits nothing, and picking a theme keeps the menu open.

### I. System status — `StatusIndicator` (required)

At the foot of the account menu: `All systems operational` with `success` severity; switch severity and label when the status page reports an incident.

### J. Page title — `PageHeader` (stand-in body)

The list page's title and description, with Documentation and the create action in its `actions` slot.

### K. Table frame — `Card` (stand-in body)

Flush (`:padded="false"`), standing in for the page body; the list page's controls row and table come from `view/view-table` (Table toolbar parts), never a hand-built row of buttons in the shell.

### L. Toast region — `Toaster` (required)

The app's one toast region, at `bottom-end`, mounted once by the shell because it is the app root. Pages and the other states only call `toast`; none renders a `Toaster` of its own.

### M. Plan usage — `Tag`

Plan usage sits at the foot of the icon bar, above the toggle and the account, whether the sidebar is open or collapsed, and never in the sidebar: the block fills the layout's `sidebar-secondary` slot (`{ rail, compact }`) and renders `parts/sidebar-limits.vue` only in the icon bar's render (`rail`). It takes the limits as `limits` (the sample when left out; an empty list hides the item) and the usage page as `usage-href`. It is the app's content, not part of `Sidebar`. It is one icon item, the size of the icon bar's buttons, with a warning dot while any limit is at 80% or more, never a card. Hovering or focusing it opens a `HoverCard` beside the bar with every limit by share used, each row with a `parts/usage-gauge.vue` ring, the amount used and the amount included, a warning `Tag` counting the near limits and `Button` Upgrade plan, which emits `upgrade`; pressing the item goes to the usage page. In the compact drawer (`compact`) it is not rendered. Filling `sidebar-secondary` yourself replaces it.

### N. Agent setup — `Button`, `ThirdPartyLogo`

Set up your coding agent sits above Plan usage at the foot of the sidebar (`parts/sidebar-agent-setup.vue`, in the same `sidebar-secondary` fill): one full-width outline `Button` (`medium`, the height of the controls around it) that leads with the stacked marks of the coding agents (Claude, Codex, Gemini, Cursor, as `ThirdPartyLogo`) and has no description, inside a `Tooltip` (`Copy the setup prompt`). Pressing it copies `agent-prompt` (the sample prompt when left out; an empty string hides the button) and emits `agent-prompt-copy`; for two seconds the label reads `Prompt copied` under a check, at the same width, and the change is announced through `useAnnouncer`. A copy the browser refuses reads `Could not copy`. Hovering or focusing the button reveals a small ghost `IconButton` with an `X` at its end (`Dismiss agent setup`, tooltip `Dismiss`; always shown on touch), outside the copy button so the two controls never nest; the label truncates to make room. Dismiss sets `v-model:agent-setup` to `false`, removes the button in both the sidebar and the rail, and moves focus to the next control at the foot of the sidebar (Plan usage). It is an action, not a link. While the sidebar is collapsed (`rail`) it is one ghost `CopyButton` with the same glyph above the Plan usage gauge, named `Copy the coding agent setup prompt`; in the compact drawer it is not rendered.

### O. Activity bar — `ConversationHistory` (required)

`activity-bar` on the layout: the navigation is two bars. The icon bar never collapses: the Azion symbol on top, orange on a dark tile the size of the account avatar, one button per navigation group (`id`, `label`, `icon`: Overview, AI, Build, Secure, Store, Observe, Settings) and, at its foot, the sidebar's toggle and the account avatar with the account menu. The sidebar sits under the header and lists only the open group's rows, icon and label, under the group's name as their heading, bound with `v-model:activity-key` and opened on the group of the current page; it has no brand row and no account row, so Plan usage sits at its foot. Overview holds Dashboard, the console's first page (`dashboard/dashboard-home`), and Activity Feed. Only the sidebar collapses, its column closing while it fades: from the toggle, ⌘B, the open group's button, or a drag of its edge past the minimum, which follows the pointer; pressing any group's button opens it again on that group, and so does pulling or pressing the collapsed edge. No button opens a menu on hover. AI is a group with no rows: its panel comes from the layout's `activity-panel` slot, a `ConversationHistory` of the person's chats bound to `v-model:active-chat-key`, emitting `chat-create` from New chat.

### P. Account placement — `ConsoleLayoutRoot` (required)

The signed-in account (avatar, name and the account menu) has one home in this shell: the foot of the navigation. With the activity bar it is the avatar under the sidebar toggle at the foot of the icon bar, which never collapses, so the account is on screen at every width the bar shows; in the compact drawer it travels with the bar inside the drawer. A rail without the activity bar keeps it as the account row at the rail's foot, which becomes the avatar in the icon rail. The global header carries no user account (the organization switcher of AccountSwitch is not the user's profile and keeps its place): it holds the breadcrumbs, search and the app's actions only, so the identity is not shown twice and the header keeps its width for the trail and Create. The account returns to a top bar only where the navigation is gone: the focused creation shell (`top-bar/top-bar-creation`), whose bar ends on the account avatar because there is no rail to hold it, and the signed-out bar has no account at all (`top-bar/top-bar-auth`). `ConsoleLayout` enforces it: its header renders no avatar, whatever the app passes.

## Data

`navigation`, `account`, `recents`, `activeId` and `breadcrumbs` are props (`ShellConsoleProps`, `ShellConsoleRecent` are exported from `shell-console.vue`); left out, the console tree, the account and the recents in `sample.ts` render. The app passes its navigation file and signed-in user, then deletes `sample.ts` and its import. The states render the shell and fill its slots instead of copying it:

| Slot                | Scope               | What goes in it                                                                               |
| ------------------- | ------------------- | --------------------------------------------------------------------------------------------- |
| default             |                     | The page body (`<RouterView />` in the app); a stand-in list page when empty.                 |
| `actions`           | `{ compact }`       | Header actions after Create and Agent (the Notifications bell).                               |
| `sidebar-header`    | `{ compact }`       | Content at the top of the sidebar (the AccountSwitch switcher).                               |
| `sidebar-secondary` | `{ rail, compact }` | Content pinned at the foot of the sidebar, in place of the agent setup button and Plan usage. |
| `header-leading`    | `{ compact }`       | Content before the breadcrumbs in the header (the switcher while compact).                    |
| `notifications`     |                     | Flash messages above the page body.                                                           |
| `tools`             |                     | The tools region beside the content (the notification list, a `HelpPanel`).                   |

`v-model:activity-key` is the group open in the panel (`'ai'` for the chats) and `v-model:active-chat-key` the chat open in the AI panel; `chats` lists the AI panel's conversations (left out, the sample chats render). `v-model:tools-open` opens and closes the tools region, and `tools-label` names it. `v-model:navigation-open` is whether the rail is expanded; `false` collapses it to its icon rail (persist it in the app, it is the person's choice). `v-model:agent-setup` is whether Set up your coding agent shows; Dismiss sets it to `false`, so persist it to remove the button for good. `hierarchy` is the account tree behind the account menu's Organization row (left out, the sample tree; an empty list hides the row) and `v-model:workspace-key` the id of the account in it the console works in (left out, the sample workspace).

| Prop          | Type                   | What it does                                                                                               |
| ------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `activeId`    | `string`               | The rail row to mark current. Left out, the layout follows the route (the sample tree marks Applications). |
| `breadcrumbs` | `BreadcrumbItemData[]` | The trail of the current page from the route meta; `[]` on a first-level page.                             |

| Event               | Payload          | When                                                                                                      |
| ------------------- | ---------------- | --------------------------------------------------------------------------------------------------------- |
| `sign-out`          | `(event)`        | Log out in the account menu was chosen.                                                                   |
| `create`            | `(event)`        | Create in the header (full or compact) or the palette's Create action.                                    |
| `search-select`     | `(event, value)` | Any other palette value: `recent:<id>` or an `action:<id>` the app added.                                 |
| `account-select`    | `(event, value)` | Any other account menu value: `profile` (Your profile), `settings`, `personal-tokens`, `docs`, `upgrade`; from the Organization sub-menu `organization:<id>`, `switch-account`, `manage-resources`, `create-organization`. |
| `chat-create`       | `(event)`        | New chat in the AI panel.                                                                                 |
| `agent-prompt-copy` | `(event, value)` | Set up your coding agent at the foot of the sidebar copied its prompt; `value` is the prompt.             |

```vue
<ShellConsole
  :navigation="navigation"
  :account="user"
  :breadcrumbs="route.meta.breadcrumbs ?? []"
  @create="router.push('/create')"
  @search-select="(event, value) => openRecent(value)"
  @account-select="(event, value) => router.push(accountRoutes[value])"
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

## Don't

- Don't render `AppLayout`, `Sidebar`, `AppHeader`, `SearchTrigger`, a `Command` palette or a `<main>` in a page; the layout owns them.
- Don't put a page's control crumb in `App.vue`, or size a body with `calc(100dvh - …)`.
- Don't render the rail on a create, import or deploy-a-template flow; do keep it on edit and settings pages, which live inside this shell.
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
- Notifications: the ListPage through `ConsoleLayout` with the bell after Create and Agent in the `actions` slot; it toggles the layout's tools region (`v-model:tools-open`, `tools-label="Notifications"`), a region beside the content and a drawer when narrow. The `tools` slot holds the list as `Item.List` of `Item` rows (`Item.Media type="icon"` toned through `data-type`, title, description, time, `Item.Actions`), five at a time with `Show older` for the rest: unread items marked with a `New` tag (and a visually hidden `Unread:` prefix), Edit and Redeploy on each deploy, Mark all as read, Clear all (it empties the list and toasts `Notifications cleared.` with Undo, which brings them back), and the EmptyState `You are all caught up` once cleared. The failed deploy also shows as a flash Alert (Edit, Redeploy) in the `notifications` slot above the page. The bell's `aria-label` carries the unread count, `aria-pressed` follows the region, and the `Badge` on it is hidden from assistive technology.
- PageHelp: the ListPage through `ConsoleLayout` with page help. `ConsoleLayout.ToolsTrigger` is first in the `PageHeader`'s `meta` slot, so the `Info` link (named `Info about applications`) sits right after the h1 on the same line; it toggles the layout's tools region (`v-model:tools-open`, `tools-label="Help"`, a drawer when narrow), carries `aria-expanded` and, while open, `aria-controls` on the region's body. The `tools` slot holds the `HelpPanel` topic: what an application is, when to create one, and the Learn more link to the documentation. The region's close button closes it as well; focus stays on the link.
- AccountSwitch: the ListPage through `ConsoleLayout` with the current account in the `sidebar-header` slot, full width at the top of the sidebar (square `Avatar` with its initials, the name, a sort glyph), `Switch account (Ctrl+O)` on its tooltip (to the right) and `aria-keyshortcuts`; the rail slot renders nothing while `compact` is true, and the same switcher moves to the `header-leading` slot, before the breadcrumbs, with the avatar and the chevron only (the name stays in its `aria-label`). It and the shortcut open a large `Dialog`, rendered beside the layout, with a search `Input` (name, ID or client ID) over a `Table` of the account tree: organizations, groups and workspaces indented by depth, expand and collapse buttons with `aria-expanded`, each name a button that switches, `Current` on the active one, type (Organization, Group, Workspace) as a medium `Tag`, ID and client ID as `TableCellId`. Each name is a `Button` with `variant="link"`. The table pages ten rows at a time (`paginated`), and while the list loads on open it shows the `Table` loading rows. Switching closes the dialog and toasts `Switched to <name>.` with the IDs; the footer shows the current account and Account settings. A search with no match shows Clear search. The search `Input` takes its `id` from `useId()` so the dialog can focus it on open.
- AccountSwitchError: the AccountSwitch dialog when the account list fails to load. A danger `Alert` (`The account list could not be loaded.`, action `Retry`) takes the place of the account `Table` under the search; the search, the title and the footer stay. Retry loads the list again and shows the table.
- PlanUsageRail: the ListPage with `v-model:navigation-open` false. The sidebar is closed and the icon bar stays: the symbol, one button per navigation group with its label in a tooltip, and at its foot, above the toggle and the account avatar, Plan usage as the same icon item it is with the sidebar open, named `Plan usage: 2 products near the limit`, with a warning dot; hovering it opens the limits, pressing it goes to the usage page. Above it, the agent setup is one `CopyButton` with the terminal glyph, named `Copy the coding agent setup prompt`.

## Related

- `top-bar/top-bar-creation`: the focused shell for create, import and deploy-a-template flows.
- `view/view-table`, `detail/detail-resource`, `dashboard/dashboard-home`: the page bodies rendered in the slot.

## Variants

- `ListPage` — primary (the code below)
- `DetailPage` — A resource detail page rendered through `ConsoleLayout`: the page body sets its own trail with `ConsoleLayout.Breadcrumb` (Applications, the application) ending on its environment as a control crumb, a `Select` with `variant="ghost"` and `size="small"` that searches the environments, tags each with its deployment policy and offers Add environment at its foot; while compact the header hides the crumbs but keeps the environment `Select` in place of the brand, and below `md` the body repeats the rest of the trail in its own row (back to Applications, the application name); the default slot opens flush on a full-bleed `PageTabs` with the Overview, Deployments and Settings tabs and the outlined Deploy action, which stays in view while the tab content scrolls under it.
- `Notifications` — The ListPage rendered through `ConsoleLayout` with a bell in its `actions` slot: the bell carries an unread `Badge` and toggles the layout's tools region (`v-model:tools-open`, titled Notifications, a drawer on a narrow screen), whose `tools` slot lists deploys, invitations and alerts with Mark all as read and Clear all and offers Edit and Redeploy on each deploy; a failed deploy also shows as a flash `Alert` in the `notifications` slot above the page, and an empty list reads You are all caught up through `EmptyState`.
- `PageHelp` — The ListPage rendered through `ConsoleLayout` with page help: `ConsoleLayout.ToolsTrigger` first in the `PageHeader`'s `meta` slot puts the `Info` link right after the title, and it opens and closes the layout's tools region (`v-model:tools-open`, titled Help, a drawer on a narrow screen), whose `tools` slot holds the page's `HelpPanel` topic (what an application is, when to create one, a Learn more link). The link carries `aria-expanded` and `aria-controls`; the region's close button closes it too.
- `AccountSwitch` — The ListPage rendered through `ConsoleLayout` with the account switcher in its `sidebar-header` slot, full width in the rail under the wordmark (square `Avatar`, the account name, a sort glyph; tooltip on the right; Ctrl+O or ⌘O), and in its `header-start` slot while compact (avatar and chevron only): a large `Dialog` with search over the organization, group and workspace `Table` tree (expand and collapse, type, ID and client ID), the current account marked, a toast on switch, and Account settings in the footer.
- `AccountSwitchError` — The AccountSwitch dialog when the account list fails to load: a danger `Alert`, The account list could not be loaded., with Retry replaces the account `Table` under the search; Retry loads the tree.
- `PlanUsageRail` — The ListPage with the sidebar collapsed, so only the icon bar shows: Plan usage stays the one icon item at the foot of the icon bar, above the toggle and the account avatar, with a warning dot while any limit is near; hovering or focusing it opens a `HoverCard` beside the bar with every limit, the near-limit `Tag` and Upgrade plan, and pressing it goes to the usage page; above it the agent setup is one `CopyButton` that copies the setup prompt.

Each variant is the same screen in another state: `get_block("shell/shell-console", { variant })`, or the file under `blocks/shell/shell-console/variants/`.

## Code (`ListPage`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Command from '@aziontech/ui/command'
  import ConsoleLayoutRoot, {
    type BreadcrumbItemData,
    type ConsoleLayoutAccount,
    type ConsoleLayoutNavGroup
  } from '@aziontech/ui/console-layout-root'
  import ConversationHistory, {
    type ConversationHistoryItem
  } from '@aziontech/ui/conversation-history'
  import HighlightButton from '@aziontech/ui/highlight-button'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import { Toaster } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useColorMode } from '@aziontech/ui/use-color-mode'
  import { computed, nextTick, ref } from 'vue'

  import AccountMenu from './parts/account-menu.vue'
  import SidebarAgentSetup from './parts/sidebar-agent-setup.vue'
  import SidebarLimits from './parts/sidebar-limits.vue'
  import {
    sampleAccount,
    sampleAgentPrompt,
    sampleChats,
    sampleChatsNow,
    sampleLimits,
    sampleNavigation,
    sampleRecents,
    sampleSwitchAccounts,
    sampleWorkspaceKey,
    type ShellConsoleLimit,
    type ShellConsoleSwitchAccount
  } from './sample'

  /** A page the search palette lists under Recents. */
  export interface ShellConsoleRecent {
    /** Stable key; the palette value is `recent:` followed by it. */
    id: string
    /** The resource name. */
    label: string
    /** Icon class of the resource kind. */
    icon: string
    /** The resource kind, shown after the name. */
    type: string
  }

  export interface ShellConsoleProps {
    /** Accessible name of the tools region the tools slot fills. */
    toolsLabel?: string
    /** The rail's navigation tree. Left out, the sample console tree renders. */
    navigation?: ConsoleLayoutNavGroup[]
    /** The signed-in account at the rail's foot. Left out, the sample account renders. */
    account?: ConsoleLayoutAccount
    /** The pages the search palette lists under Recents. Left out, the sample renders. */
    recents?: ShellConsoleRecent[]
    /** Id of the rail item to mark current. Left out, the layout follows the route (the sample tree marks Applications). */
    activeId?: string
    /** The trail of the current page, for example from route meta; a page may replace it with `ConsoleLayout.Breadcrumb`. */
    breadcrumbs?: BreadcrumbItemData[]
    /** The AI chats the AI panel lists. Left out, the sample chats render. */
    chats?: ConversationHistoryItem[]
    /** The plan's metered resources, shown in the Plan usage popover at the foot of the sidebar. Left out, the sample limits render; an empty list hides the item. */
    limits?: ShellConsoleLimit[]
    /** Where the Plan usage item leads: the app's usage page. */
    usageHref?: string
    /** The prompt the Set up your coding agent button copies, above Plan usage at the foot of the sidebar. Left out, the sample prompt; an empty string hides the button. */
    agentPrompt?: string
    /** The account tree (organizations, groups and workspaces) behind the account menu's Organization row and its sub-menu. Left out, the sample tree renders; an empty list hides the row. */
    hierarchy?: ShellConsoleSwitchAccount[]
  }

  const props = withDefaults(defineProps<ShellConsoleProps>(), {
    toolsLabel: '',
    navigation: undefined,
    account: () => sampleAccount,
    recents: () => sampleRecents,
    activeId: undefined,
    breadcrumbs: () => [],
    chats: () => sampleChats,
    limits: () => sampleLimits,
    usageHref: '/settings/usage',
    agentPrompt: sampleAgentPrompt,
    hierarchy: () => sampleSwitchAccounts
  })

  const emit = defineEmits<{
    /** Log out in the account menu. */
    'sign-out': [event: MouseEvent | KeyboardEvent]
    /** Create in the header or the palette's Create action: the app opens its creation hub. */
    create: [event: MouseEvent | KeyboardEvent]
    /** Any other palette value (`recent:<id>`, `action:<id>`) for the app to route. */
    'search-select': [event: MouseEvent | KeyboardEvent, value: string]
    /** Any other account menu value (`profile`, `settings`, `personal-tokens`, `docs`, `upgrade`; from the Organization sub-menu `organization:<id>`, `switch-account`, `manage-resources`, `create-organization`). */
    'account-select': [event: MouseEvent | KeyboardEvent, value: string]
    /** New chat in the AI panel: the app opens an empty conversation. */
    'chat-create': [event: MouseEvent]
    /** Upgrade plan in Plan usage: the app opens its plans. */
    upgrade: [event: MouseEvent]
    /** Set up your coding agent at the foot of the sidebar copied its prompt. */
    'agent-prompt-copy': [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  const toolsOpen = defineModel<boolean>('toolsOpen', { default: false })

  /** Whether the rail is expanded on wide layouts; false collapses it to its icon rail. */
  const navigationOpen = defineModel<boolean>('navigationOpen', { default: true })

  /** The navigation group open in the panel beside the activity bar (`ai` for the chats); empty follows the current page. */
  const activityKey = defineModel<string>('activityKey', { default: '' })

  /** The chat open in the AI panel; null starts a new one. */
  const activeChatKey = defineModel<string | null>('activeChatKey', { default: null })

  /** Id of the account in `hierarchy` the console works in; the account menu's Organization row names its organization and it. Left out, the sample workspace. */
  const workspaceKey = defineModel<string>('workspaceKey', { default: sampleWorkspaceKey })

  /** Whether Set up your coding agent shows at the foot of the sidebar; Dismiss sets it to false, so persist it to remove the button for good. */
  const agentSetup = defineModel<boolean>('agentSetup', { default: true })

  defineSlots<{
    /** The page body; a stand-in list page when empty. */
    default(): unknown
    /** Header actions after Create and Agent. */
    actions(props: { compact: boolean }): unknown
    /** Content before the breadcrumbs in the header. */
    'header-leading'(props: { compact: boolean }): unknown
    /** Content under the wordmark in the rail. */
    'sidebar-header'(props: { compact: boolean }): unknown
    /** Pinned content at the foot of the sidebar, in place of Set up your coding agent and Plan usage; rail is true while the sidebar is collapsed and the content sits in the icon bar. */
    'sidebar-secondary'(props: { rail: boolean; compact: boolean }): unknown
    /** Flash messages above the page body. */
    notifications(): unknown
    /** The tools region beside the content. */
    tools(): unknown
  }>()

  const { mode: theme } = useColorMode()

  const navigation = computed(() => props.navigation ?? sampleNavigation)
  const activeId = computed(
    () => props.activeId ?? (props.navigation === undefined ? 'applications' : undefined)
  )

  const onSearchSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'action:theme') theme.value = theme.value === 'dark' ? 'light' : 'dark'
    else if (value === 'action:create') emit('create', event)
    else emit('search-select', event, String(value))
  }

  const secondaryEl = ref<HTMLElement | null>(null)

  const onAgentSetupClose = async () => {
    agentSetup.value = false
    await nextTick()
    secondaryEl.value?.querySelector<HTMLElement>('button, a[href]')?.focus()
  }

  const onAccountSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'logout') emit('sign-out', event)
    else emit('account-select', event, String(value))
  }
</script>

<template>
  <ConsoleLayoutRoot
    :navigation="navigation"
    :account="account"
    :active-id="activeId"
    :breadcrumbs="breadcrumbs"
    v-model:tools-open="toolsOpen"
    v-model:navigation-open="navigationOpen"
    v-model:activity-key="activityKey"
    :tools-label="toolsLabel"
    activity-bar
    @search-select="onSearchSelect"
    @account-select="onAccountSelect"
  >
    <template
      v-if="$slots['sidebar-header']"
      #sidebar-header="{ compact }"
    >
      <slot
        name="sidebar-header"
        :compact="compact"
      />
    </template>

    <template #activity-panel="{ id }">
      <ConversationHistory
        v-if="id === 'ai'"
        v-model="activeChatKey"
        aria-label="AI chats"
        :items="chats"
        :now="sampleChatsNow"
        creatable
        show-time
        @create="(event) => emit('chat-create', event)"
      />
    </template>

    <template
      v-if="$slots['sidebar-secondary'] || limits.length || (agentPrompt && agentSetup)"
      #sidebar-secondary="{ rail, compact }"
    >
      <slot
        name="sidebar-secondary"
        :rail="rail"
        :compact="compact"
      >
        <div
          v-if="!compact && rail"
          ref="secondaryEl"
          class="flex flex-col items-center gap-(--spacing-xs)"
        >
          <SidebarAgentSetup
            v-if="agentPrompt && agentSetup && !navigationOpen"
            :prompt="agentPrompt"
            rail
            @copy="(event, value) => emit('agent-prompt-copy', event, value)"
            @close="onAgentSetupClose"
          />
          <SidebarLimits
            v-if="limits.length"
            :limits="limits"
            :href="usageHref"
            @upgrade="(event) => emit('upgrade', event)"
          />
        </div>
        <SidebarAgentSetup
          v-else-if="!compact && agentPrompt && agentSetup"
          :prompt="agentPrompt"
          @copy="(event, value) => emit('agent-prompt-copy', event, value)"
          @close="onAgentSetupClose"
        />
      </slot>
    </template>

    <template
      v-if="$slots['header-leading']"
      #header-leading="{ compact }"
    >
      <slot
        name="header-leading"
        :compact="compact"
      />
    </template>

    <template #actions="{ compact }">
      <template v-if="compact">
        <Tooltip
          content="Create"
          side="bottom"
        >
          <IconButton
            icon="az az-circle-plus"
            variant="primary"
            size="medium"
            aria-label="Create"
            @click="emit('create', $event)"
          />
        </Tooltip>
        <Tooltip
          content="Agent"
          side="bottom"
        >
          <IconButton
            icon="az az-ask-azion"
            variant="outline"
            size="medium"
            aria-label="Agent"
            href="/assistant"
          />
        </Tooltip>
      </template>
      <template v-else>
        <Button
          label="Create"
          variant="primary"
          size="medium"
          icon="az az-circle-plus"
          @click="emit('create', $event)"
        />
        <HighlightButton
          label="Agent"
          size="medium"
          icon="az az-ask-azion"
          href="/assistant"
        />
      </template>
      <slot
        name="actions"
        :compact="compact"
      />
    </template>

    <template #search="{ query }">
      <Command.Group
        v-if="!query"
        label="Recents"
      >
        <Command.Item
          v-for="row in recents"
          :key="row.id"
          :value="`recent:${row.id}`"
        >
          <template #leading>
            <i
              :class="row.icon"
              aria-hidden="true"
            />
          </template>
          {{ row.label }}
          <template #trailing>
            <span class="text-label-sm text-(--text-muted)">{{ row.type }}</span>
          </template>
        </Command.Item>
      </Command.Group>
      <Command.Group label="Actions">
        <Command.Item value="action:create">
          <template #leading>
            <i
              class="az az-circle-plus"
              aria-hidden="true"
            />
          </template>
          Create
        </Command.Item>
        <Command.Item value="action:theme">
          <template #leading>
            <i
              class="az az-moon"
              aria-hidden="true"
            />
          </template>
          Switch theme
        </Command.Item>
      </Command.Group>
    </template>

    <template #account-menu>
      <AccountMenu
        v-model:theme="theme"
        :account="account"
        :hierarchy="hierarchy"
        :workspace-key="workspaceKey"
      />
    </template>

    <template
      v-if="$slots.notifications"
      #notifications
    >
      <slot name="notifications" />
    </template>

    <template
      v-if="$slots.tools"
      #tools
    >
      <slot name="tools" />
    </template>

    <slot>
      <div class="layout-boundary">
        <div class="layout-column flex flex-col gap-(--layout-group-gap)">
          <PageHeader
            title="Applications"
            description="Build, deploy, and manage your applications."
          >
            <template #actions>
              <Button
                label="Documentation"
                aria-label="Documentation (opens in a new tab)"
                icon="az az-book"
                variant="outline"
                size="medium"
                href="https://www.azion.com/en/documentation/"
                target="_blank"
              />
              <Button
                label="Create application"
                icon="az az-plus"
                variant="outline"
                size="medium"
              />
            </template>
          </PageHeader>

          <Card :padded="false">
            <template #default>
              <div
                class="flex min-h-(--container-3xs) items-center justify-center text-body-sm text-(--text-muted)"
              >
                The page body: view/view-table
              </div>
            </template>
          </Card>
        </div>
      </div>
    </slot>
    <Toaster position="bottom-end" />
  </ConsoleLayoutRoot>
</template>
```

## `sample.ts`

```ts
import danielParkAvatar from '@aziontech/ui/assets/placeholder-avatar-10.jpg'
import type { ConsoleLayoutAccount, ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'
import type { ConversationHistoryItem } from '@aziontech/ui/conversation-history'
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type { ShellConsoleRecent } from './shell-console.vue'

export const sampleNavigation: ConsoleLayoutNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: 'az az-layout-grid',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: 'az az-chart-bar',
        href: '/'
      },
      {
        id: 'activity-feed',
        label: 'Activity Feed',
        icon: 'az az-wave-pulse',
        href: '/activity'
      }
    ]
  },
  {
    id: 'ai',
    label: 'AI',
    icon: 'az az-ask-azion',
    items: []
  },
  {
    id: 'build',
    label: 'Build',
    icon: 'az az-build-pillar',
    items: [
      {
        id: 'applications',
        label: 'Applications',
        icon: 'az az-applications',
        href: '/applications'
      },
      {
        id: 'functions',
        label: 'Functions',
        icon: 'az az-functions',
        href: '/functions'
      },
      {
        id: 'variables',
        label: 'Variables',
        icon: 'az az-variables',
        href: '/variables'
      },
      {
        id: 'connectors',
        label: 'Connectors',
        icon: 'az az-connectors',
        href: '/connectors'
      },
      {
        id: 'custom-pages',
        label: 'Custom Pages',
        icon: 'az az-custom-pages',
        href: '/custom-pages'
      },
      {
        id: 'marketplace',
        label: 'Marketplace',
        icon: 'az az-marketplace',
        href: '/marketplace'
      }
    ]
  },
  {
    id: 'secure',
    label: 'Secure',
    icon: 'az az-secure-pillar',
    items: [
      {
        id: 'firewall',
        label: 'Firewall',
        icon: 'az az-firewall',
        href: '/firewall'
      },
      {
        id: 'edge-dns',
        label: 'Edge DNS',
        icon: 'az az-edge-dns',
        href: '/edge-dns'
      },
      {
        id: 'waf-rules',
        label: 'WAF Rules',
        icon: 'az az-waf',
        href: '/waf-rules'
      },
      {
        id: 'certificate-manager',
        label: 'Certificate Manager',
        icon: 'az az-certificate-manager',
        href: '/certificate-manager'
      },
      {
        id: 'network-lists',
        label: 'Network Lists',
        icon: 'az az-network-lists',
        href: '/network-lists'
      }
    ]
  },
  {
    id: 'store',
    label: 'Store',
    icon: 'az az-store-pillar',
    items: [
      {
        id: 'object-storage',
        label: 'Object Storage',
        icon: 'az az-object-storage',
        href: '/object-storage'
      },
      {
        id: 'sql-database',
        label: 'SQL Database',
        icon: 'az az-sql-database',
        href: '/sql-database',
        tagValue: 'Preview'
      }
    ]
  },
  {
    id: 'observe',
    label: 'Observe',
    icon: 'az az-observe-pillar',
    items: [
      {
        id: 'data-stream',
        label: 'Data Stream',
        icon: 'az az-data-stream',
        href: '/data-stream'
      },
      {
        id: 'edge-pulse',
        label: 'Edge Pulse',
        icon: 'az az-edge-pulse',
        href: '/edge-pulse'
      },
      {
        id: 'real-time-metrics',
        label: 'Real-Time Metrics',
        icon: 'az az-real-time-metrics',
        href: '/real-time-metrics'
      },
      {
        id: 'real-time-events',
        label: 'Real-Time Events',
        icon: 'az az-real-time-events',
        href: '/real-time-events'
      },
      {
        id: 'real-time-purge',
        label: 'Real-Time Purge',
        icon: 'az az-real-time-purge',
        href: '/real-time-purge'
      }
    ]
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'az az-settings',
    pinned: true,
    items: [
      {
        id: 'settings-general',
        label: 'General',
        icon: 'az az-sliders-horizontal',
        href: '/settings'
      },
      {
        id: 'settings-build',
        label: 'Build and deployment',
        icon: 'az az-hammer',
        href: '/settings/build-deployment'
      },
      {
        id: 'settings-environments',
        label: 'Environments',
        icon: 'az az-layers',
        href: '/settings/environments'
      },
      {
        id: 'settings-users',
        label: 'Users management',
        icon: 'az az-users',
        href: '/settings/users'
      },
      {
        id: 'settings-teams',
        label: 'Teams and permissions',
        icon: 'az az-id-card',
        href: '/settings/teams'
      },
      {
        id: 'settings-tokens',
        label: 'Personal tokens',
        icon: 'az az-key',
        href: '/settings/tokens'
      },
      {
        id: 'settings-credentials',
        label: 'Credentials',
        icon: 'az az-fingerprint-pattern',
        href: '/settings/credentials'
      },
      {
        id: 'settings-mfa',
        label: 'Multi-factor auth',
        icon: 'az az-lock',
        href: '/settings/mfa'
      },
      {
        id: 'settings-sessions',
        label: 'Active sessions',
        icon: 'az az-laptop',
        href: '/settings/sessions'
      },
      {
        id: 'settings-activity',
        label: 'Activity history',
        icon: 'az az-history',
        href: '/settings/activity'
      },
      {
        id: 'settings-billing',
        label: 'Billing and plan',
        icon: 'az az-credit-card',
        href: '/settings/billing'
      },
      {
        id: 'settings-invoices',
        label: 'Invoices',
        icon: 'az az-receipt',
        href: '/settings/invoices'
      }
    ]
  }
]

export const sampleChatsNow = '2026-12-03T12:00:00Z'

export const sampleChats: ConversationHistoryItem[] = [
  { id: 'c1', title: 'Why does acme-store return 502 errors?', updatedAt: '2026-12-03T11:10:00Z' },
  { id: 'c2', title: 'Purge the cache after a deploy', updatedAt: '2026-12-03T09:40:00Z' },
  { id: 'c3', title: 'A Firewall rule for login attempts', updatedAt: '2026-12-02T17:15:00Z' },
  { id: 'c4', title: 'Move docs-site redirects to Functions', updatedAt: '2026-11-30T10:20:00Z' }
]

export const sampleAccount: ConsoleLayoutAccount = {
  name: 'Daniel Park',
  email: 'daniel.park@example.com',
  src: danielParkAvatar
}

export const sampleRecents: ShellConsoleRecent[] = [
  { id: 'azion-site', label: 'azion-site', icon: 'az az-applications', type: 'Application' },
  { id: 'edge-auth', label: 'edge-auth', icon: 'az az-functions', type: 'Function' },
  { id: 'shop-assets', label: 'shop-assets', icon: 'az az-object-storage', type: 'Bucket' }
]

/** The level of an account in the account tree. */
export type ShellConsoleAccountType = 'organization' | 'group' | 'workspace'

/** How the account switch draws one account level. */
export interface ShellConsoleAccountTypeMeta {
  /** The level's name. */
  label: string
  /** Icon class of the level. */
  icon: string
  /** Tag severity of the level. */
  severity?: TagSeverity
  /** Tag variant of the level. */
  variant?: TagVariant
}

/** One account the account switch lists. */
export interface ShellConsoleSwitchAccount {
  /** Account ID. */
  id: string
  /** Client ID. */
  clientId: string
  /** Account name. */
  name: string
  /** Level in the tree. */
  type: ShellConsoleAccountType
  /** The parent account, or null for a root. */
  parentId: string | null
  /** An organization's mark palette, the accent picked at onboarding: three theme colors. */
  colors?: string[]
}

export const sampleAccountTypes: Record<ShellConsoleAccountType, ShellConsoleAccountTypeMeta> = {
  organization: { label: 'Organization', icon: 'az az-building', variant: 'primary' },
  group: { label: 'Group', icon: 'az az-users', severity: 'info' },
  workspace: { label: 'Workspace', icon: 'az az-layout-grid', severity: 'neutral' }
}

export const sampleSwitchAccounts: ShellConsoleSwitchAccount[] = [
  {
    id: '1001',
    clientId: '7f3a1',
    name: 'Acme Inc.',
    type: 'organization',
    parentId: null,
    colors: ['var(--primary)', 'var(--primary)', 'var(--warning)']
  },
  { id: '1140', clientId: '7f3b9', name: 'Retail', type: 'group', parentId: '1001' },
  { id: '2201', clientId: '8a0c2', name: 'Storefront EU', type: 'workspace', parentId: '1140' },
  { id: '2202', clientId: '8a0c7', name: 'Storefront US', type: 'workspace', parentId: '1140' },
  { id: '1150', clientId: '7f3c4', name: 'Media', type: 'group', parentId: '1001' },
  { id: '2310', clientId: '8b114', name: 'Video platform', type: 'workspace', parentId: '1150' },
  {
    id: '3001',
    clientId: '9c201',
    name: 'Acme Labs',
    type: 'organization',
    parentId: null,
    colors: ['var(--info)', 'var(--info)', 'var(--info-mark)']
  },
  { id: '3105', clientId: '9c2e8', name: 'Research', type: 'workspace', parentId: '3001' }
]

export const sampleWorkspaceKey = '2201'

/** What a notification reports. */
export type ShellConsoleNotificationKind = 'deploy-failed' | 'deploy-succeeded' | 'info'

/** One entry of the notification list. */
export interface ShellConsoleNotification {
  /** Stable key. */
  id: string
  /** What it reports, which picks its icon. */
  kind: ShellConsoleNotificationKind
  /** The headline. */
  title: string
  /** One sentence of detail. */
  description: string
  /** When it happened, as shown. */
  time: string
  /** The user has seen it. */
  read: boolean
}

export const sampleNotifications: ShellConsoleNotification[] = [
  {
    id: 'run-4182',
    kind: 'deploy-failed',
    title: 'azion-site failed to deploy',
    description: 'The build stopped at step 3 of 5: a module could not be resolved.',
    time: '2 min ago',
    read: false
  },
  {
    id: 'run-4181',
    kind: 'deploy-succeeded',
    title: 'edge-auth is live',
    description: 'Deployed to production in 48 seconds.',
    time: '25 min ago',
    read: false
  },
  {
    id: 'invite-77',
    kind: 'info',
    title: 'Sam joined the team',
    description: 'Sam accepted your invitation and can now edit applications.',
    time: 'Yesterday',
    read: true
  }
]

export const sampleAgentPrompt =
  'Set up the Azion CLI, connect the Azion docs over MCP and link this project to my Azion account.'

/** One metered resource of the plan, shown in the rail's plan usage card. */
export interface ShellConsoleLimit {
  /** Stable key. */
  id: string
  /** What is metered. */
  label: string
  /** How much of it the account has used this cycle. */
  used: number
  /** How much the plan includes. */
  included: number
  /** The unit both amounts are in: `M` joins the number (`82M`), any other follows it (`88 GB`). */
  unit: string
}

export const NEAR_LIMIT = 80

export const sampleLimits: ShellConsoleLimit[] = [
  { id: 'object-storage', label: 'Object Storage', used: 88, included: 100, unit: 'GB' },
  { id: 'firewall-requests', label: 'Firewall requests', used: 82, included: 100, unit: 'M' },
  {
    id: 'function-compute',
    label: 'Function compute time',
    used: 31.5,
    included: 50,
    unit: 'hours'
  },
  { id: 'application-requests', label: 'Application requests', used: 6.2, included: 10, unit: 'M' },
  { id: 'sql-storage', label: 'SQL Database storage', used: 0.41, included: 1, unit: 'GB' },
  { id: 'events-storage', label: 'Real-Time Events storage', used: 2.3, included: 10, unit: 'GB' }
]
```
