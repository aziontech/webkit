# TopBarCreation (`top-bar/top-bar-creation`)

> The console bar for the focused creation shell: create, import and deploy-template flows that run without the navigation rail (edit and settings pages stay in the console shell). A `AppHeader` in its default `content` placement, spanning the whole window. Start: a small back link with a `Tooltip`, the brand and the breadcrumb of where the flow lives. End: the account avatar alone, opening the account `DropdownMenu`, so the signed-in user stays visible. The bar carries no search, Create or Agent: the flow is the one thing on screen. Every one-screen create page (SinglePageCreate), every stepped one (MultipageCreate, with its CreateAndDeploy wizard), the deploy flows (DeployTemplate) and the Creation Center (`create/create-hub`) render it. The back button returns to the list the flow started from and emits `back` (event, href), so the app routes it through the router and the leave guard asks first; a wizard drops it and the crumb once they reach the provisioning and success screens. Built from `AppHeader`, `Breadcrumb`, `IconButton`, `Tooltip`, `AppHeaderAccount`, `DropdownMenu` and `Brand`.

- Surface: app
- Source: `blocks/top-bar/top-bar-creation/top-bar-creation.vue` in `@aziontech/ui`
- MCP: `get_block("top-bar/top-bar-creation")`
- Components: [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [DropdownMenu](../../components/dropdown-menu.md), [IconButton](../../components/icon-button.md), [Tooltip](../../components/tooltip.md)
- Skills: `azion-ui-navigation`, `azion-ui-layout`

## Asked as

creation header; focused shell header; create flow header; flow header with back button; header without sidebar; deploy flow header; cabeçalho de criação; cabeçalho de fluxo; barra com botão voltar; create page header; create zone header; wizard header; header with back and breadcrumb; creation flow top bar; focused page header; cabeçalho da página de criação; cabeçalho do assistente; top bar; creation bar; top navigation without rail; focused top bar; barra de criação

The top bar of the focused creation shell: create, import and deploy-template flows that run without the navigation rail. Edit and settings pages are not flows: they stay in the console shell (`shell/shell-console`). The user is doing one task with a start and an end, so the bar gives them a linear way out (the back button and the breadcrumb to the list the flow started from) and keeps their identity visible (the avatar), and nothing else. No search, no Create, no Agent: the flow is the only thing on screen.

## When to use

- Use top-bar-creation on focused create, import and deploy-template pages that run without the navigation rail.
- Every one-screen create page (`create/create-page`) and stepped one (`create/create-wizard`, including its CreateAndDeploy wizard).
- The deploy flows (`create/create-deploy-template`) and the Creation Center (`create/create-hub`).

## When not to use

- Browse and edit pages (lists, dashboards, details, edit and settings pages, version editors): `ConsoleLayout` renders their bar (`shell/shell-console`).
- A create form that should keep the list visible behind it: use `create/create-drawer` and keep the console header.
- Signed-out screens: use `top-bar/top-bar-auth`.

## Building blocks

### A. Bar — `AppHeader` (required)

Default `content` placement spanning the whole window, `aria-label="Console"`. The start cluster lives in `AppHeader.Start`, the avatar in `AppHeader.End`; `AppHeader.Center` stays empty. Exactly one header per page.

### B. Back — `IconButton` (required until the flow is terminal)

Small, outlined, chevron icon, a link (`href`) to the list the flow started from, with an `aria-label` that names the destination (`Back to resources`) and a `Tooltip` with the same text. Its click emits `back` with `(event, href)`: in a router app call `event.preventDefault()` and `router.push(href)`, so the app-wide leave guard (`installLeaveGuard` from `@aziontech/ui/use-leave-guard`) asks before a dirty form is left; with no listener the link navigates on its own. Drop it only on terminal screens (provisioning, success), where there is nothing left to go back to.

### C. Brand — `Brand` (required)

Inside `AppHeader.Brand`, linked to the home route through its `href` with `aria-label="Azion home"`. Below `sm` it is the reduced "A" glyph (`variant="reduced"`) and the breadcrumb shows only the current page, which the back button already pairs with its parent, so a 320px phone reads it in full.

### D. Breadcrumb — `Breadcrumb` (required until the flow is terminal)

Where the flow lives: the module with an `href`, then the current page with none (`Resources › Create resource`). The crumb links are a way out alongside the back button. A step of a wizard is not a crumb.

### E. Account — `DropdownMenu` + `AppHeaderAccount` (required)

The signed-in user, inside a button labelled `Account menu` that opens the account `DropdownMenu`: name and email on top, Account settings, then Docs and Log out. It stays on every screen of the flow, including terminal ones, so the user never looks signed out. This is the one top bar in the console that carries the account (shell pattern SHELL-AC-1): inside `shell/shell-console` the account lives at the foot of the navigation and its header never shows it; a creation flow drops the navigation, so the account moves up into this bar, at the end, and moves back to the foot of the navigation when the flow returns to the shell.

### F. Hint — `Tooltip` (required)

Names the icon-only back link with the same text as its `aria-label` (`Back to resources`).

## Data

The block fetches nothing; it takes the signed-in user and the way out through props and emits the menu choice. `CreationBarAccount`, `CreationBarCrumb` and `CreationBarProps` are exported from `top-bar-creation.vue`, and `sample.ts` holds the sample user the bar renders when `account` is left out.

| Prop         | Type                 | What it does                                                                           |
| ------------ | -------------------- | -------------------------------------------------------------------------------------- |
| `account`    | `CreationBarAccount` | The signed-in user: the avatar (photo, else initials), the name and email in the menu. |
| `backHref`   | `string`             | Where the back control goes (`/resources`); empty hides it on terminal screens.        |
| `backLabel`  | `string`             | The back control's name and tooltip (`Back to resources`).                             |
| `homeHref`   | `string`             | Where the brand goes (`/home`).                                                        |
| `breadcrumb` | `CreationBarCrumb[]` | The trail beside the brand (`Resources › Create resource`); `[]` hides it.             |
| `labels`     | `CreationBarLabels`  | Copy that replaces the English defaults, key by key.                                   |

| Event            | Payload          | When                                                                |
| ---------------- | ---------------- | ------------------------------------------------------------------- |
| `account-select` | `(event, value)` | Account settings (`settings`), Docs (`docs`) or Log out (`logout`). |
| `navigate`       | `(event, href)`  | A crumb link was activated; call `preventDefault` to route in-app.  |
| `back`           | `(event, href)`  | The back link was activated; call `preventDefault` to route in-app. |

To go live, pass the session's user and the list the flow started from:

```vue
<script setup lang="ts">
  import { useRouter } from 'vue-router'

  import TopBarCreation from './top-bar-creation.vue'

  const router = useRouter()
  const { user, signOut } = useSession()
  const route = (event: MouseEvent, href: string) => {
    event.preventDefault()
    router.push(href)
  }
  const onAccount = (event: Event, value: unknown) => {
    if (value === 'logout') signOut()
  }
</script>

<template>
  <TopBarCreation
    :account="{ name: user.name, email: user.email, src: user.avatarUrl }"
    back-href="/domains"
    back-label="Back to domains"
    :breadcrumb="[{ label: 'Domains', href: '/domains' }, { label: 'Create domain' }]"
    @account-select="onAccount"
    @back="route"
    @navigate="route"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Wire the back button and the crumb links to the same place the user came from.
- Route Back and the crumbs through the router (`@back`, `@navigate`), so the app-wide leave guard confirms before a dirty form is left (the flow owns that dialog, not the bar).
- Keep the avatar even when back and crumb are gone.
- Keep the account here only because the flow has no navigation: once the user is back in `shell/shell-console`, it is at the foot of the navigation again, not in that shell's header.

## Don't

- Don't render the navigation rail or a second header under this one.
- Don't add Create, search or the Agent button: they invite the user to start a second task.
- Don't make the last crumb a link.
- Don't copy this bar's account avatar into the console shell's header: there the navigation holds it.

## Copy

- **Translate or reword through `labels`:** every string lives in `creation-copy.ts`; pass `labels` with any key (`{ backToResources: 'Voltar para recursos' }`) to replace it.
- **Back label:** `Back to` plus the list name, matching the first crumb: `Back to resources`.
- **Breadcrumb:** the module as the sidebar names it, then the create action with the entity capitalized: `Create resource`, `Create network list`.
- **Avatar label:** `Account menu`.

## Accessibility

- The back control is icon-only, so its `aria-label` is required and must name where it goes.
- `Breadcrumb` renders a labelled `nav`; the last crumb is the current page (`aria-current`).
- Focus order: back, brand, crumbs, avatar.

## States

- Default: back button, brand, breadcrumb to the list, and the avatar of `account`.
- CreateHub: `back-href="/home"` and `back-label="Back to home"` return Home, and `breadcrumb` is the single current page.
- Terminal: `back-href=""` and `:breadcrumb="[]"` keep only the brand and the avatar on the provisioning and success screens, with no back control and no crumb.

## Related

- `shell/shell-console`: the persistent shell the flow returns to.
- `top-bar/top-bar-auth`: the bar of signed-out screens.
- `create/create-hub`, `create/create-wizard`: render the CreateHub and Terminal states.

## Variants

- `Default` — primary (the files below)
- `CreateHub` — The Creation Center header: the back control returns Home and the crumb is the single current page.
- `Terminal` — A creation wizard once the last step is submitted: the provisioning and success screens keep only the brand and the avatar, with no back control and no crumb.

Each variant is the same screen in another state: `get_block("top-bar/top-bar-creation", { variant })`, or the file under `blocks/top-bar/top-bar-creation/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add top-bar/top-bar-creation`.

- `blocks/top-bar/top-bar-creation/top-bar-creation.vue` (`Default`)
- `blocks/top-bar/top-bar-creation/sample.ts`
- `blocks/top-bar/top-bar-creation/creation-copy.ts`
