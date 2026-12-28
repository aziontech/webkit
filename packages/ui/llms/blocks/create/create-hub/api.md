# CreateHub API (`create/create-hub`)

> The sections of [CreateHub](../create-hub.md) this page holds in full: Building blocks.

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
