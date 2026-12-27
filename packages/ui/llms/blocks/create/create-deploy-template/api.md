# CreateDeployTemplate API (`create/create-deploy-template`)

> The sections of [CreateDeployTemplate](../create-deploy-template.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)

The creation header from `top-bar/top-bar-creation`: a small outlined back `IconButton` to the Creation Center, the `Brand` linking home, a `Breadcrumb` whose last crumb is the template and is current, and the account `AppHeaderAccount` alone on the right. No sidebar, no search.

### B. Template and Git step — `Card`, `EmptyState`, `Button`, `Link` (required)

Above the step, a preview `Card` names the template, its one-sentence description and the repository and path it clones from; it stays on screen for the whole flow. Without a Git provider the step is a medium `bordered` `EmptyState` (its own dashed surface, no wrapper): the provider glyph, the title, one sentence on what happens to the clone, then Continue with GitHub as the secondary large `Button`, Continue without Git as a ghost `Button` and Manage connected providers as a `Link`. Once a provider is connected the step becomes the Deploy your project form in a `Card`: the scope (a GitHub glyph on the trigger and each account) and the repository name side by side, a privacy `Switch` inside the name's input group with a `Tooltip` and a label that names Public or Private, then the template settings, and a full-width primary Deploy in the footer. While the template settings load, three `Skeleton` field bands stand in for them in an `aria-busy` region and Deploy is disabled.

**Advanced settings (when the source builds).** Under the template settings, two collapsible groups, each a large single `Accordion` with the chevron on the start side inside a bordered frame. **Build and output settings** holds the build fields filled with their defaults (root directory, install command), led by a Build preset `Select` when the framework was detected or must be picked. **Environment variables** holds one row pair per variable: a disabled Key row with the variable name, then a Value row with a show or hide `IconButton` for a secret and a locked Secret `Checkbox` whose `Tooltip` says whether the template keeps it secret. On a phone the Secret addon hides so the value input keeps its width, and the same sentence shows as a muted line under the row. A group opens on its own when it holds a required value. Deploy checks the form: each missing required value shows its `Field.Error` and the group that holds it opens.

**Uploaded project (Upload only).** Reached from a dropped folder there is no Git: the form asks for the project name and a Build preset, then a Project files card shows the folder summary (name, file count and total size, formatted with `Intl.NumberFormat` from the files themselves) and a scrollable list with each file's glyph, monospace path and size. The list shows the first 100 files and an "and N more" line counts the rest; its scroll region is focusable so a keyboard can scroll it. A static project with no `index.html` adds a required Root (/) `Select` of the top-level files, and Deploy waits for it.

**Where it runs (WhereItRuns).** When the project must be bound to a service, the flow opens on a `Card` headed Where it runs: a large search `Input` over the services, up to six small `clickable` `Item` rows (native `button`s with `role="radio"` and `aria-checked` in a `radiogroup` named Services, a radio circle on every row, filled on the chosen one), an "N more. Type to narrow the list." line or a no-match line, and a Create service row that opens an inline New service `Field` with focus in it (Enter on a search with no match opens it prefilled). Continue without a service sits under the card as a ghost small `Button`. The arrow keys only move the focus along the rows; Enter, Space or a click picks (`onRadioListFocusKeydown` from `@aziontech/ui/utils/radio-list`), because a pick answers the step and focus moves to the Git step that follows, which names the service it deploys to.

**Integration template (InstallIntegration).** An integration template clones nothing and builds nothing: the preview card says which service it adds to, a Configure `Card` lists the template's settings as `Field`s (the required ones flagged only after the action is pressed), and a flush What gets added `Card` previews the origin record, the rule (an `Item` with a Request phase `Tag`) and its behaviors as `Tag`s, updating as the user types. The footer action names the service, e.g. Add to service-01. Every state commits through the same footer part: one full-width primary button in the card footer, so the button keeps its place from state to state.

### C. Browse templates — `Button` (optional)

An outlined medium `Button` under the step that returns to the template list. It is the way back to choose another template; the header's back control leaves the flow.

## Data

The block takes the template and the account through props and emits every action; it fetches nothing. `DeployTemplateProps` and `DeployTemplateTemplate` are exported from `create-deploy-template.vue`, and `sample.ts` holds the sample template, account, services and settings, and the imported repository, uploaded project and integration. The block never reads the sample: the variants import it and pass it as props. With no `template` the page shows an `EmptyState` that says there is nothing to deploy yet, with Browse templates, which emits `browse`; every step in `parts/` does the same. Every variant renders a step from `parts/` that renders the block: the header, the preview card, Back and Escape come from it, and the step fills the default slot. A step takes its records through props; every list defaults to `[]`. The Deploy your project step (`parts/deploy-form.vue`) emits `deploy` with the event and a `DeployFormSubmission` (scope, repository name, visibility, preset and every value) only once every required value is filled, `back` once leaving is confirmed and `browse`; the page answers `deploy` by showing the build card, passed to the form's default slot so the header and the preview card stay (the column keeps the `content` measure).

| Prop | Type | What it does |
| --- | --- | --- |
| `template` | `DeployTemplateTemplate` | The template: its name in the crumb, the preview card and the connect description. Left out, there is nothing to deploy yet. |
| `account` | `string` | The signed-in account, the avatar label. Empty, a neutral avatar. |
| `accountSrc` | `string` | Photo URL of the signed-in account; replaces the initials. |
| `providersHref` | `string` | Where Manage connected providers leads. |
| `crumb` | `string` | The way the page was reached, the first crumb; Start from a template by default. |
| `crumbHref` | `string` | Where the first crumb leads: the page the reader came from. |
| `service` | `string` | The service the project deploys to, named in the Connect a Git provider step. |
| `labels` | `DeployTemplateLabels` | Copy that replaces the English defaults, key by key. |
| `homeHref` | `string` | Where the Home breadcrumb links. |

| Slot | What it holds |
| --- | --- |
| `default` | The step the flow is on; left empty, the Connect a Git provider step with Browse templates. |
| `details` | The source line of the preview card; left empty, Cloning from the provider over the scope and path. A template with no `provider` shows none. |

| Event | Payload | When |
| --- | --- | --- |
| `back` | `(event)` | Back to Creation Center. |
| `account` | `(event)` | The account button. |
| `connect` | `(event)` | Continue with GitHub. |
| `skip-git` | `(event)` | Continue without Git. |
| `browse` | `(event)` | Browse templates. |

The Deploy your project form (`parts/deploy-form.vue`) takes `template`, `scopes` (the Git accounts a repository can be created in; `default-scope` left out, the first one is chosen), `default-repo-name`, `settings` and `variables` (empty, their group is hidden), `show-preset` with `detected-preset`, `default-submitted`, `default-build-open` and `loading`, and emits what the page acts on: `deploy` `(event, submission)` once every required value is filled (`DeployFormSubmission`: `scope`, `repoName`, `isPublic`, `preset` and the `values` by name; a missing value is flagged and nothing is emitted), `account` `(event)` from the account button, `back` `(event)` once Back or Escape is confirmed (at once while the form is untouched, after Discard when edited), and `browse` `(event)` for Browse templates. The page creates the project, runs the deploy and navigates. When `settings`, `variables` or a starting value change after the form is set up (they were still loading), the form takes the new values, keeps what the person typed and drops the fields that are gone.

The other steps follow the same contract. WhereItRuns with no `services` offers only Create service and Continue without a service, and takes no other header prop. The other two take `account`, `account-src`, `home-href` and `crumb-href` for the header and emit `back` (after the leave guard), `account` and `browse`. Upload with no `folder` takes the name of `template`:

| Part | Props | Commit event |
| --- | --- | --- |
| WhereItRuns (`parts/where-it-runs-page.vue`) | `template`, `services`, `account` | none: a pick moves on to the Git step |
| Upload (`parts/upload-page.vue`) | `template`, `files`, `folder`, `detected-preset` | `deploy` `(event, submission)`: `projectName`, `preset` and the `root` file |
| InstallIntegration (`parts/install-integration-page.vue`) | `template`, `service`, `settings` | `install` `(event, values)`: each setting by name, once every required one is filled |

To go live, render the block from the page that loads the template and pass it:

```vue
<script setup lang="ts">
  import { connectGitHub, useTemplatePage } from '@/api'
  import CreateDeployTemplate from './create-deploy-template.vue'

  const { template, account } = useTemplatePage()
</script>

<template>
  <CreateDeployTemplate
    :template="template"
    :account="account.name"
    :account-src="account.src"
    providers-href="/account/git-providers"
    @connect="connectGitHub"
  />
</template>
```

Then delete `sample.ts` and every import of it.
