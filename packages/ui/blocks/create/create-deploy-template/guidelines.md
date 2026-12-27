# CreateDeployTemplate

A focused page, outside the console shell, where the user turns a template into a running project. They chose a template in the Creation Center and now need to see what it clones, connect a Git provider if they have none, name the repository it creates, fill the settings the template requires and deploy. The same column then shows the build and the outcome, so the user never leaves the page.

## When to use

- Use create-deploy-template for the configure-and-deploy step once the source (repository, template or uploaded folder) is chosen.
- The user picked a template, a Git import or an upload from `create/create-hub`, and the next step is to deploy it.
- The flow creates a repository from a source in the user's Git account and deploys from it on every push.
- The template needs a few settings (tokens, a domain) before its first build can run.
- The project must first say which service it runs on (WhereItRuns), or the template is an integration that adds records and a rule to a service instead of cloning code (InstallIntegration).

## When not to use

- Choosing what to start from: use `create/create-hub`.
- A first-level resource created from a form with no source code: use `create/create-page`.
- Provisioning a resource and binding it to another: use `create/create-wizard` (CreateAndDeploy).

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

| Prop            | Type                     | What it does                                                                                                                 |
| --------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `template`      | `DeployTemplateTemplate` | The template: its name in the crumb, the preview card and the connect description. Left out, there is nothing to deploy yet. |
| `account`       | `string`                 | The signed-in account, the avatar label. Empty, a neutral avatar.                                                            |
| `accountSrc`    | `string`                 | Photo URL of the signed-in account; replaces the initials.                                                                   |
| `providersHref` | `string`                 | Where Manage connected providers leads.                                                                                      |
| `crumb`         | `string`                 | The way the page was reached, the first crumb; Start from a template by default.                                             |
| `crumbHref`     | `string`                 | Where the first crumb leads: the page the reader came from.                                                                  |
| `service`       | `string`                 | The service the project deploys to, named in the Connect a Git provider step.                                                |
| `labels`        | `DeployTemplateLabels`   | Copy that replaces the English defaults, key by key.                                                                         |
| `homeHref`      | `string`                 | Where the Home breadcrumb links.                                                                                             |

| Slot      | What it holds                                                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | The step the flow is on; left empty, the Connect a Git provider step with Browse templates.                                                   |
| `details` | The source line of the preview card; left empty, Cloning from the provider over the scope and path. A template with no `provider` shows none. |

| Event      | Payload   | When                     |
| ---------- | --------- | ------------------------ |
| `back`     | `(event)` | Back to Creation Center. |
| `account`  | `(event)` | The account button.      |
| `connect`  | `(event)` | Continue with GitHub.    |
| `skip-git` | `(event)` | Continue without Git.    |
| `browse`   | `(event)` | Browse templates.        |

The Deploy your project form (`parts/deploy-form.vue`) takes `template`, `scopes` (the Git accounts a repository can be created in; `default-scope` left out, the first one is chosen), `default-repo-name`, `settings` and `variables` (empty, their group is hidden), `show-preset` with `detected-preset`, `default-submitted`, `default-build-open` and `loading`, and emits what the page acts on: `deploy` `(event, submission)` once every required value is filled (`DeployFormSubmission`: `scope`, `repoName`, `isPublic`, `preset` and the `values` by name; a missing value is flagged and nothing is emitted), `account` `(event)` from the account button, `back` `(event)` once Back or Escape is confirmed (at once while the form is untouched, after Discard when edited), and `browse` `(event)` for Browse templates. The page creates the project, runs the deploy and navigates. When `settings`, `variables` or a starting value change after the form is set up (they were still loading), the form takes the new values, keeps what the person typed and drops the fields that are gone.

The other steps follow the same contract. WhereItRuns with no `services` offers only Create service and Continue without a service, and takes no other header prop. The other two take `account`, `account-src`, `home-href` and `crumb-href` for the header and emit `back` (after the leave guard), `account` and `browse`. Upload with no `folder` takes the name of `template`:

| Part                                                      | Props                                            | Commit event                                                                         |
| --------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| WhereItRuns (`parts/where-it-runs-page.vue`)              | `template`, `services`, `account`                | none: a pick moves on to the Git step                                                |
| Upload (`parts/upload-page.vue`)                          | `template`, `files`, `folder`, `detected-preset` | `deploy` `(event, submission)`: `projectName`, `preset` and the `root` file          |
| InstallIntegration (`parts/install-integration-page.vue`) | `template`, `service`, `settings`                | `install` `(event, values)`: each setting by name, once every required one is filled |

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

## Do

- Leaving with typed work: on every form state (Form, BuildSettings, SettingsLoading, ImportFromGit, Upload, InstallIntegration) the header Back asks first once a field differs from what the form opened with (the scope, the repository name, its visibility, the build preset, a setting or a variable): `useLeaveGuard` (`@aziontech/ui/use-leave-guard`) tracks them, Back `await`s `guard.confirmLeave()` before it leaves, and one `ConfirmDialog v-bind="guard.dialogProps"` asks "Unsaved changes" with Keep editing and Discard changes. An untouched form leaves at once. Install `installLeaveGuard(router)` once in the app, and a route change (a link, the browser Back) asks through the same dialog.
- Keep the template preview card at the top of the column through every phase, so the user always sees what is being deployed.
- Ask for Git first; show the form only once a provider is connected.
- Let Deploy check the form: show each missing required value under its field and open the collapsed group that holds it. Disable Deploy only while the settings load, or on an upload until a Root (/) is picked.
- Keep build and variable settings in their collapsible groups, prefilled with defaults, so a template that needs nothing more deploys in one press.
- Mark a secret variable with the locked Secret checkbox and mask its value, with a show control beside it.
- Hand the same column to the create-flow card of `detail/detail-deployment-logs` (InCreateFlow) on Deploy, then to `create/create-deploy-success`.
- Trim the form to the repository fields for Import from Git, and to the uploaded files for Upload a Project.

## Don't

- Don't open this flow inside the console shell or a drawer; it is a page with its own header.
- Don't ask for settings the template does not use, or move a required setting out of view.
- Don't create the repository before Deploy is pressed.
- Don't replace the page with a new route for the build; the column changes, the page stays.
- Don't put a Cancel next to Deploy; the back control and Browse templates already leave.

## Copy

- **Translate or reword through `labels`:** every string lives in `deploy-template-copy.ts`; pass `labels` with any key (`{ connectTitle: 'Conecte um provedor Git' }`) to replace it.
- **Point the links at your routes:** `home-href` (default `/home`) sets the Home crumb.
- **Breadcrumb:** the entry point, then the template name, e.g. "Start from a template" then "Nuxt E-commerce".
- **Back control:** `aria-label` names the destination, e.g. "Back to Creation Center".
- **Git step:** title states the task, e.g. "Connect a Git provider"; description one sentence saying what happens, e.g. "Nuxt E-commerce is cloned into a repository in your account, then deployed from it on every push."
- **Provider buttons:** verb first, e.g. "Continue with GitHub"; the link names the place, e.g. "Manage connected providers".
- **Form heading:** e.g. "Deploy your project"; settings labels 1 to 3 words with the constraint in the description, e.g. "You can find this token in the API credentials of your store."
- **Groups:** "Build and output settings", "Environment variables"; rows "Key", "Value", "Secret"; the reveal control "Show value" or "Hide value".
- **Errors:** "<label> is required.", e.g. "Root directory is required."
- **Upload:** breadcrumb "Upload a project"; "Project files"; "Root (/)" with "Select a file".
- **Import:** breadcrumb "Import from Git"; preview "Import and deploy the acme-web repository from GitHub."
- **Commit:** "Deploy", the same verb on the button and in the run that follows.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash in labels or `aria-label`s, no parentheses in labels.

## Accessibility

- **Escape on the page = Cancel.** Escape runs the same path as Back to Creation Center: `useEscapeToCancel` in the block emits `back` on every state, and a form state handles `back` with `guard.confirmLeave()`, so an edited form opens the Unsaved changes dialog. It stays inert while an IME is composing, when another handler already used the key, while a menu, listbox, popover, tooltip or dialog is open, and when focus is in a control that uses Escape itself. Edit and settings pages are places, not tasks: Escape stays inert there.
- **Every form state opens with the cursor in its first field** (Scope on the Form).
- **⌘ Enter deploys (`Ctrl Enter` off Apple)** through the same function as the Deploy button, from any field, on Form, BuildSettings, ImportFromGit and Upload (once a name and a root or preset are set), and runs Add to service-01 on InstallIntegration; the button carries `aria-keyshortcuts` and an `aria-hidden` `Kbd`, and the `?` dialog lists the action.
- One `main` landmark under the header; the step title is an `h2` and the settings group an `h3`.
- The back `IconButton`, the brand link and the account button each have an `aria-label`.
- The repository name has a visible `Field.Label` tied to its input by its `Field`, and the label names the state: Public repository name or Private repository name. The privacy switch sits inside the name's input group, is named Public repository, announces its on or off state, and a tooltip on it says who can see the repository.
- Settings use `Field` labels and descriptions, so each input announces its name and constraint.
- Required fields carry the Required marker; a failed Deploy puts each error in a `Field.Error` (`role="alert"`) tied to its input.
- Each `Accordion` trigger is a button that announces its expanded state; the Value input is labelled by its Value label, the Key row by its Key label (on a phone the key is a read-only line above a full-width Value field), and the show control is a toggle with `aria-pressed`.
- The uploaded files list is a `ul` named by the folder, inside a focusable scroll region (`role="region"`, `tabindex="0"`) so it scrolls from the keyboard; while settings load the region is `aria-busy` with one status line.
- The page enter animation stops under reduced motion.

## States

- ConnectGit: no Git provider yet; the `template` preview over the Connect a Git provider card and Browse templates.
- Form: GitHub connected; scope and repository name side by side, public by default, over the store domain setting and the Build and output settings and Environment variables groups; Deploy shows the missing access token under its field.
- BuildSettings: after a failed Deploy; both groups open, a Build preset on the detected Nuxt preset, and the required access token in error.
- SettingsLoading: the template settings loading as Skeleton bands, Deploy disabled.
- ImportFromGit: a repository imported from GitHub; scope and repository name over one collapsed Build and output settings group.
- Upload: a dropped folder; project name and build preset, the Project files card and a required Root (/) for a static project with no index.
- WhereItRuns: the service chooser before the Git step, with search, Create service and Continue without a service.
- InstallIntegration: the Origin Proxy integration on service-01; its settings, What gets added and Add to service-01, which shows the required origin message.

## Related

- `create/create-hub`: where the user picks the template.
- `detail/detail-deployment-logs`: the build card (InCreateFlow) the column shows after Deploy.
- `create/create-deploy-success`: the outcome the column ends on.
- `top-bar/top-bar-creation`: the header this page uses.
- `state/state-project-intake`: the upload path that reaches this page with files instead of a template.
