# CreateHub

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

### A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)

The creation header from `top-bar/top-bar-creation`: a small outlined back `IconButton` named Back that links to `backHref` (the page Create was opened from, passed as `?from=`; Home when there is none) and emits `back` with `(event, href)`, so a router app calls `event.preventDefault()` and routes it; the `Brand` linking `homeHref`, a `Breadcrumb` with Creation Center as the single current crumb, and the account `AppHeaderAccount` (`accountName`, `accountSrc`) alone on the right. No sidebar.

### B. Page heading — `PageHeader` (required)

`PageHeader` at `size="large"`. The description says what the page offers in one sentence and ends with inline file and folder `Button`s at `variant="link"` that open the system picker through `useFilePicker` (one for files, one with `directory` for a folder). Picking emits `upload` with the event and the picked files, and the block does nothing else: the page that renders it owns the next step, such as the Upload state of `create/create-deploy-template` or an info toast. Dropping a folder is the job of `state/state-project-intake`; this page does not claim it. They are link-coloured and underline only on hover, like the rest of the console's text actions.

### C. Git connect — `EmptyState`, `Button`, `Alert`, `Link` (required until connected)

Under the Import from GitHub heading, a medium `bordered` `EmptyState` (it draws its own dashed surface, no wrapper): the provider glyph, a title, one sentence, Continue with GitHub as a secondary large `Button` (it waits while `connecting` is set) and, when `providersHref` is set, Manage connected providers as a large `Link`, both centred at their natural width (`class="self-center"`), so on a phone the button does not stretch across the column. It shows only while no account is connected. When the connection fails, a small danger `Alert` under the button says so, and the same button tries again.

### D. Repository search — `Select`, `Input` (required once connected)

A large `Select` of the connected accounts with the provider glyph in the trigger, beside a large search `Input`. Picking an account emits `update:scope`, so the page loads its repositories. Add GitHub account is the footer action of the `Select` (`action-label` on `Select.Content`): it keeps the selected account and emits `add-account`, so the app can start the GitHub authorization again.

The text in the search matches any part of a repository name. A pasted address matches the repository with exactly that owner and name: a GitHub URL (`https://github.com/acme/docs-site`, with or without `https://`, `.git` or a longer path), an ssh address (`git@github.com:acme/docs-site.git`, `ssh://…`, with or without a port), `acme/docs-site`, or a whole `git clone` or `gh repo clone` command. The owner is the repository's `owner`, or the selected account (its `label` or `value`) when the record has none, so somebody else's repository of the same name never matches. The search covers only the repositories the page was given, so pass every repository of the account.

### E. Repository list — `Card`, `Item`, `Button`, `ListState`, `Skeleton` (required once connected)

A flush `Card` with an `Item` list, one small row per repository: glyph, name, its last push as the description and a small outline Import `Button` named after the repository. Repositories are ordered most recently pushed first. The ten most recent show, and Load more adds ten at a time.

One medium `ListState` under the rows draws every other state of the list. While an account loads, its `#loading` slot holds six `Skeleton` rows in the shape of the `Item`. A failed load shows a title, the reason the page passes in `error` and Try again. An account with no repository shows a title and the other ways to start. A search with no match names the account and the search, with Clear search under them.

### F. Template gallery — `Input`, `ScrollArea`, `Card`, `IntegrationCard`, `ListState` (required)

Beside the Start from template heading, a medium search `Input` that filters the templates by name and description, then a faded `ScrollArea` with an `aria-label`. With no template sections (`templates` is `[]` or left out) a medium `ListState` says there are no templates yet and names the other ways to start. A search with no match shows a medium `ListState` no-match state with Clear search. For the full gallery with property filters, preview and loading or failed states, link to `view/view-template-browser`. Inside, sections in fixed order: Recommended framework cards in three columns from the large breakpoint, the starter templates one per kind of resource, then every other framework in two columns with the vendor beside the title. The starter and framework tiles are `IntegrationCard` with `href` (the template's own `href`, else `templateHref(template)`, else `/create/templates/<slug>`, the route of the template's `create/create-deploy-template` flow): the title is a link stretched over the tile, with the glyph, the vendor and one sentence. A Recommended card keeps its own glow markup, and its title is a link stretched over the card in the same way; no tile carries `role="button"`. A Recommended card shows its framework mark in grey until it is hovered or focused, then in colour, and lights a soft glow from its top start corner drawn from the mark: an `aria-hidden` span under the content (the `Card` carries `isolate`) holds a scaled, blurred, faded copy of the mark, so a colour mark glows in its own colours and a one-colour mark in `text-(--primary)`.

### G. Clock — `ConfigProvider` (required)

A `ConfigProvider` at the page root passes `now` to the repositories' last-push times. Left out, the dates read the real clock, or the app's own provider; pass a fixed time when the server and the browser must render the same text.

## Data

The block takes its accounts, repositories and templates through props and emits every action; it fetches nothing. `CreateHubAccount`, `CreateHubRepository`, `CreateHubTemplateSection` and `CreateHubProps` are exported from `create-hub.vue`, and `sample.ts` holds the sample repositories and templates. The block never reads the sample: a left-out `repositories` or `templates` shows its empty state. The variants import the sample and pass it as props.

| Prop            | Type                         | What it does                                                                                                                                                                 |
| --------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accounts`      | `CreateHubAccount[]`         | The connected GitHub accounts. `[]` (the default) shows the connect state.                                                                                                   |
| `repositories`  | `CreateHubRepository[]`      | The repositories of the selected scope, most recently pushed first. `owner` is optional: left out, the selected account owns it. `[]` (the default) shows the empty account. |
| `templates`     | `CreateHubTemplateSection[]` | The template sections, Recommended first. `[]` (the default) shows the empty gallery.                                                                                        |
| `connecting`    | `boolean`                    | The GitHub authorization is in flight; Continue with GitHub spins.                                                                                                           |
| `connectError`  | `string`                     | Why the connection failed, shown in the danger `Alert` under Continue with GitHub.                                                                                           |
| `loading`       | `boolean`                    | The repositories of the selected scope are loading; skeleton rows show.                                                                                                      |
| `error`         | `string`                     | Why the repositories failed to load, shown in the failed state of the list with Try again.                                                                                   |
| `defaultSearch` | `string`                     | The repository search the page opens with.                                                                                                                                   |
| `backHref`      | `string`                     | Where Back leads: the page Create was opened from (`?from=`), `/home` by default.                                                                                            |
| `accountName`   | `string`                     | The signed-in account shown at the bar's end; left out, a neutral avatar.                                                                                                    |
| `accountSrc`    | `string`                     | Photo URL of the signed-in account; replaces the initials.                                                                                                                   |
| `projectsHref`  | `string`                     | Where a project the account already has is imported; adds the Import an existing project link beside the Import from GitHub heading.                                         |
| `homeHref`      | `string`                     | Where the `Brand` leads, `/home` by default.                                                                                                                                 |
| `providersHref` | `string`                     | Where connected Git providers are managed; left out, the link is not shown.                                                                                                  |
| `now`           | `string \| number \| Date`   | The time last-push dates count from; left out, the real time.                                                                                                                |
| `templateHref`  | `(template) => string`       | The link of a template card with no `href`; left out, `/create/templates/<slug>`.                                                                                            |
| `labels`        | `CreateHubLabels`            | Copy that replaces the English defaults, key by key.                                                                                                                         |
| `v-model:scope` | `string`                     | The selected account; empty, the first account is selected.                                                                                                                  |

| Event          | Payload               | When                                                                       |
| -------------- | --------------------- | -------------------------------------------------------------------------- |
| `back`         | `(event, href)`       | The back link in the header; `preventDefault` and route to `href` in-app.  |
| `account`      | `(event)`             | The account button in the header.                                          |
| `connect`      | `(event)`             | Continue with GitHub, the first time and on a retry after an error.        |
| `add-account`  | `(event)`             | Add GitHub account in the scope `Select`; the selected account stays.      |
| `update:scope` | `(value)`             | Another account was selected in the scope `Select`; load its repositories. |
| `retry`        | `(event)`             | Try again in the failed state of the repository list.                      |
| `import`       | `(event, repository)` | Import on a repository row.                                                |
| `upload`       | `(event, files)`      | A file or a folder was picked through the system picker.                   |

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
