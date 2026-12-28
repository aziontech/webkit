# CreateHub (`create/create-hub`)

> The first screen of every new project. People import a repository from GitHub or start from a template, side by side, or upload a file or a folder from the heading. It is a focused page outside the console shell. Use it when the source is not chosen yet; once it is, go to `create/create-deploy-template`.

- Surface: app
- Source: `blocks/create/create-hub/create-hub.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-hub")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfigProvider](../../components/config-provider.md), [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [IntegrationCard](../../components/integration-card.md), [Item](../../components/item.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), `use-file-picker`, `use-locale`
- Skills: `azion-ui-create-surface`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

create hub; creation center; new project; start a project; import from github; import repository; start from template; template gallery; create from git; central de criação; novo projeto; importar repositório; começar de um template; create project; where to start; começar um projeto

The Creation Center, the first screen of every new project. The user arrives from Home or a Create action with something to deploy. They make one decision here: where the code comes from.

## When to use

- Use create-hub as the first screen of every new project, where the user picks Git, a template or an upload.
- The user may import an existing repository, start from a framework or starter template, or upload local files.
- The choice leads to a focused flow outside the console shell, such as `create/create-deploy-template`.

## When not to use

- Creating a first-level resource that has no source code: use `create/create-page`.
- Configuring and deploying once the source is known: use `create/create-deploy-template`.
- A first-level resource created in ordered steps: use `create/create-wizard`.
- Adding something inside an existing resource: use `create/create-drawer`.
- The drop target and upload progress after a folder is dropped: those are `state/state-project-intake`.
- Teaching a module to a new account: use `state/state-first-use`.

## Building blocks

- A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)
- B. Page heading — `PageHeader` (required)
- C. Git connect — `EmptyState`, `Button`, `Alert`, `Link` (required until connected)
- D. Repository search — `Select`, `Input` (required once connected)
- E. Repository list — `Card`, `Item`, `Button`, `ListState`, `Skeleton` (required once connected)
- F. Template gallery — `Input`, `ScrollArea`, `Card`, `IntegrationCard`, `ListState` (required)
- G. Clock — `ConfigProvider` (required)

What each part takes: [create-hub/api.md](create-hub/api.md#building-blocks).

## Data

The block takes its accounts, repositories and templates through props and emits every action; it fetches nothing. `CreateHubAccount`, `CreateHubRepository`, `CreateHubTemplateSection` and `CreateHubProps` are exported from `create-hub.vue`, and `sample.ts` holds the sample repositories and templates. The block never reads the sample: a left-out `repositories` or `templates` shows its empty state. The variants import the sample and pass it as props.

| Prop | Type | What it does |
| --- | --- | --- |
| `accounts` | `CreateHubAccount[]` | The connected GitHub accounts. `[]` (the default) shows the connect state. |
| `repositories` | `CreateHubRepository[]` | The repositories of the selected scope, most recently pushed first. `owner` is optional: left out, the selected account owns it. `[]` (the default) shows the empty account. |
| `templates` | `CreateHubTemplateSection[]` | The template sections, Recommended first. `[]` (the default) shows the empty gallery. |
| `connecting` | `boolean` | The GitHub authorization is in flight; Continue with GitHub spins. |
| `connectError` | `string` | Why the connection failed, shown in the danger `Alert` under Continue with GitHub. |
| `loading` | `boolean` | The repositories of the selected scope are loading; skeleton rows show. |
| `error` | `string` | Why the repositories failed to load, shown in the failed state of the list with Try again. |
| `defaultSearch` | `string` | The repository search the page opens with. |
| `backHref` | `string` | Where Back leads: the page Create was opened from (`?from=`), `/home` by default. |
| `accountName` | `string` | The signed-in account shown at the bar's end; left out, a neutral avatar. |
| `accountSrc` | `string` | Photo URL of the signed-in account; replaces the initials. |
| `projectsHref` | `string` | Where a project the account already has is imported; adds the Import an existing project link beside the Import from GitHub heading. |
| `homeHref` | `string` | Where the `Brand` leads, `/home` by default. |
| `providersHref` | `string` | Where connected Git providers are managed; left out, the link is not shown. |
| `now` | `string \| number \| Date` | The time last-push dates count from; left out, the real time. |
| `templateHref` | `(template) => string` | The link of a template card with no `href`; left out, `/create/templates/<slug>`. |
| `labels` | `CreateHubLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:scope` | `string` | The selected account; empty, the first account is selected. |

| Event | Payload | When |
| --- | --- | --- |
| `back` | `(event, href)` | The back link in the header; `preventDefault` and route to `href` in-app. |
| `account` | `(event)` | The account button in the header. |
| `connect` | `(event)` | Continue with GitHub, the first time and on a retry after an error. |
| `add-account` | `(event)` | Add GitHub account in the scope `Select`; the selected account stays. |
| `update:scope` | `(value)` | Another account was selected in the scope `Select`; load its repositories. |
| `retry` | `(event)` | Try again in the failed state of the repository list. |
| `import` | `(event, repository)` | Import on a repository row. |
| `upload` | `(event, files)` | A file or a folder was picked through the system picker. |

To go live, render the block from a page that owns the GitHub requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { openImport, startUpload, useGitAccounts, useRepositories, useTemplates } from '@/api'
  import CreateHub from './create-hub.vue'

  const router = useRouter()

  const { accounts, connect, connecting, connectFailed } = useGitAccounts()
  const scope = ref('')
  const { data, pending, error, refresh } = useRepositories(scope)
  const { data: templates } = useTemplates()
  const connectError =
    "GitHub didn't connect. The authorization window closed before GitHub answered."
  const loadError = "GitHub didn't answer in time."
</script>

<template>
  <CreateHub
    v-model:scope="scope"
    :accounts="accounts"
    :connecting="connecting"
    :connect-error="connectFailed ? connectError : ''"
    :repositories="data ?? []"
    :templates="templates ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @connect="connect"
    @add-account="connect"
    @retry="refresh"
    @import="(_event, repository) => openImport(repository)"
    @upload="(_event, files) => startUpload(files)"
    @back="
      (event, href) => {
        event.preventDefault()
        router.push(href)
      }
    "
  />
</template>
```

The template sections come from your template catalog. Then delete `sample.ts` and every import of it.

## Do

- Keep both sources visible at once from the large breakpoint, the Git column first.
- Show the connect state only until an account exists, then go straight to the list.
- Let the search accept a pasted repository address, so the user does not have to find it in the list.
- Keep template sections in the same order on every visit; Recommended first.
- Offer file and folder buttons in the heading so uploading works without a mouse.
- Show a failed connection with a danger `Alert` under the button that tries again.
- Draw every state of the repository list and the template search with `ListState`: loading, failed with Try again, empty, and no match with Clear search.

## Don't

- Don't put the hub inside the console shell or open it in a drawer; it is a focused page.
- Don't replace the list with a spinner while a scope loads; use skeleton rows in its shape.
- Don't add a Continue or Next button; each Import and each template card starts its flow.
- Don't let the template gallery push the page into a long scroll on large screens; it scrolls inside its own area.
- Don't show templates as a dense table; the glyph and sentence are what the user scans.
- Don't hand-write the file and folder links or underline them at rest; use `Button variant="link"`.

## Copy

- **Translate or reword through `labels`:** every string lives in `hub-copy.ts`; pass `labels` with any key (`{ title: 'Comece um novo projeto' }`) to replace it.
- **Point the links at your routes:** `back-href` (default `/home`) sets where Back goes, `home-href` (default `/home`) where the brand goes, `providers-href` the Manage connected providers link, and a template's `href` (or `template-href`) where its tile opens (left out, `/create/templates/` and its `slug`).
- **Heading:** a verb phrase for the task, e.g. "Start a new project"; description one sentence with a period, e.g. "Start from a repository or use a framework template."
- **Column titles:** short fragments, e.g. "Import from GitHub".
- **Connect state:** title states the task, e.g. "Connect your repository"; description one sentence, e.g. "Select a Git provider to connect your repository and start the deployment process."
- **Buttons:** verb first, three words or fewer, e.g. "Continue with GitHub", "Import", "Load more", "Clear search".
- **Empty gallery:** the title says there are no templates yet; the description names the other ways to start (`emptyTemplates`, `emptyTemplatesDescription`).
- **Empty account:** the title says the account has no repositories yet; the description names the other ways to start (`emptyRepositories`, `emptyRepositoriesDescription`).
- **List buttons:** Try again and Load more come from `ListState` in the app's locale, not from `labels`.
- **Search:** placeholder and `aria-label` name what it takes, e.g. "Search repositories or paste a repository URL".
- **Template cards:** title is the template name; description one sentence, e.g. "Compile Rust to WebAssembly and run it."
- Follow `skills/azion-ui-microcopy`: sentence case, select rather than choose or pick, no em dash.

## Accessibility

- The `PageHeader` title is the page's only `h1`; column titles are `h2`, the template section labels `h3`, and template titles sit below them (the `IntegrationCard` title, and `h4` on a Recommended card).
- The back `IconButton`, the brand link, the account button, the scope `Select` and the search each have an `aria-label`.
- Each template tile is reached through its title link, which covers the tile; Enter follows it. Each Import button is named after its repository.
- `ListState` announces the wait, a failed load, an empty account and the search result; skeleton rows are hidden from assistive technology.
- Upload works from the keyboard: the file and folder buttons in the description open the system picker.
- The `ScrollArea` is named so screen reader users know which region scrolls.

## States

- Default: no Git account connected (`accounts` is `[]`); the connect state beside the template gallery.
- Connected: `accounts` is passed and jane-doe, the first, is the selected account; its ten most recently pushed repositories are listed, with Load more for the rest.
- RepositoriesLoading: an account was just picked (`loading`); six skeleton rows stand in for the repositories.
- RepositoriesEmpty: the selected account has no repository (`repositories` is `[]`); the list says so and names the other ways to start.
- NoMatch: the search finds no repository (`defaultSearch` opens the page with one); the words stay and Clear search brings the list back.
- RepositoriesError: the repositories failed to load (`error` is set); the reason and Try again in place of the list, while the account `Select` and the search stay usable.
- Connecting: GitHub is asking for permission (`connecting`); Continue with GitHub waits.
- ConnectError: the GitHub connection failed (`connectError` is set); a danger `Alert` under Continue with GitHub.

Also handled, with no variant:

- Templates, empty: with no template sections the gallery says there are no templates yet, beside the Git column.
- Templates, no match: a template search that finds nothing keeps its words and offers Clear search.

## Related

- `create/create-deploy-template`: where a template card or Import leads.
- `state/state-project-intake`: the drop target and upload overlay for a dropped folder.
- `top-bar/top-bar-creation`: the header this page uses.
- `dashboard/dashboard-home`: Home, where the back control returns.

## Variants

- `Default` — primary (the files below)
- `Connected` — Use once an account is connected: pass `accounts` and `repositories`, newest push first.
- `RepositoriesLoading` — Use while the repositories of the chosen account load: pass `loading`.
- `RepositoriesEmpty` — Use when the chosen account has no repository: the list says so and names the other ways to start.
- `NoMatch` — Use to check a search that finds no repository: the words stay and Clear search brings the list back.
- `RepositoriesError` — Use when the repositories could not load: pass the reason in `error`, and answer `retry`.
- `Connecting` — Use while GitHub asks for permission: pass `connecting`, and the button waits.
- `ConnectError` — Use when the authorization did not finish: pass the reason in `connectError`; the same button tries again.

Each variant is the same screen in another state: `get_block("create/create-hub", { variant })`, or the file under `blocks/create/create-hub/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-hub`, or read every file on [create-hub/code.md](create-hub/code.md).

- `blocks/create/create-hub/create-hub.vue` (`Default`)
- `blocks/create/create-hub/sample.ts`
- `blocks/create/create-hub/parts/repository-list.vue`
- `blocks/create/create-hub/parts/template-gallery.vue`
- `blocks/create/create-hub/types.ts`
- `blocks/create/create-hub/hub-copy.ts`
- `blocks/create/create-hub/repository-search.ts`
