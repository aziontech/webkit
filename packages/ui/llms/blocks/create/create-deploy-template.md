# CreateDeployTemplate (`create/create-deploy-template`)

> The deploy template page, a focused flow outside the console shell: the creation header with Back to Creation Center and the Start from a template crumb, the template preview card naming the repository it clones from, then the step the flow is on with Browse templates under it. Without a Git provider the step is the Connect a Git provider bordered EmptyState; once one is connected it is the Deploy your project form, with the scope (a GitHub glyph on the trigger and each account) and the repository name side by side, the privacy Switch inside the name's input group with a Tooltip saying who can see the code and the label naming Public or Private, over the template settings and two collapsible groups, Build and output settings and Environment variables (a locked key, a value with a show control and a locked Secret checkbox), and a full-width Deploy in the card footer that checks the form and shows each missing value under its field. While the settings load they are Skeleton bands. Deploying hands the same column (the `content` measure) to the build logs (the InCreateFlow state of the `detail/detail-deployment-logs` block), passed to the form's default slot so the header and preview card stay, and then to the success screen (the `create/create-deploy-success` block). Import from Git reaches the same page with the form trimmed to the repository and its build settings, and Upload a Project with the project name, a build preset and the uploaded files with a Root (/) pick for a static project without an index. WhereItRuns opens the flow on the service the project deploys to: a search over the services, six at a time, an inline Create service row and a way to continue without one, before the Git step. InstallIntegration is the same page for an integration template (Origin Proxy): no Git and no build, its settings with the required origin, What gets added previewing the origin record, the request-phase rule and its behaviors on the service, and Add to the service. Built from `AppHeader`, `Breadcrumb`, `Card`, `EmptyState`, `Field`, `Select`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Switch`, `Input`, `Accordion`, `Checkbox`, `Tooltip`, `Skeleton`, `Item`, `Tag` and `Button`.

- Surface: app
- Source: `blocks/create/create-deploy-template/create-deploy-template.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-deploy-template")`
- Components: [Accordion](../../components/accordion.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [ConfirmDialog](../../components/confirm-dialog.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [FileSize](../../components/file-size.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), `InputGroupAddon`, `InputGroupInput`, `InputGroupRoot`, [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-entry-focus`, `use-escape-to-cancel`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`, `utils/radio-list`
- Skills: `azion-ui-create-surface`, `azion-ui-form`, `azion-ui-errors`

## Asked as

deploy template; clone template; template deploy page; connect git provider; deploy from template; one click deploy; start from a template; implantar template; clonar template; conectar git; deploy uploaded project; deploy imported repository; implantar projeto enviado; import from git form; import from git; importar do git; where it runs; select a service; choose service to deploy to; install integration template; integration template; add integration to service; origin proxy template; instalar integração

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

- A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)
- B. Template and Git step — `Card`, `EmptyState`, `Button`, `Link` (required)
- C. Browse templates — `Button` (optional)

What each part takes: [create-deploy-template/api.md](create-deploy-template/api.md#building-blocks).

## Data

The block takes the template and the account through props and emits every action; it fetches nothing. `DeployTemplateProps` and `DeployTemplateTemplate` are exported from `create-deploy-template.vue`, and `sample.ts` holds the sample template and account the block renders when a prop is left out, and the imported repository, uploaded project and integration the variants pass. Every variant renders a step from `parts/` that renders the block: the header, the preview card, Back and Escape come from it, and the step fills the default slot. A step takes its records through props and renders the sample when they are left out (never while its `loading` is set). The Deploy your project step (`parts/deploy-form.vue`) emits `deploy` with the event and a `DeployFormSubmission` (scope, repository name, visibility, preset and every value) only once every required value is filled, `back` once leaving is confirmed and `browse`; the page answers `deploy` by showing the build card, passed to the form's default slot so the header and the preview card stay (the column keeps the `content` measure).

Prop: `template`, `account`, `accountSrc`, `providersHref`, `crumb`, `crumbHref`, `service`.

Slot: `default`, `details`.

Event: `back`, `account`, `connect`, `skip-git`, `browse`.

The Deploy your project form (`parts/deploy-form.vue`) owns its records and emits what the page acts on: `deploy` `(event, submission)` once every required value is filled (`DeployFormSubmission`: `scope`, `repoName`, `isPublic`, `preset` and the `values` by name; a missing value is flagged and nothing is emitted), `account` `(event)` from the account button, `back` `(event)` once Back or Escape is confirmed (at once while the form is untouched, after Discard when edited), and `browse` `(event)` for Browse templates. The page creates the project, runs the deploy and navigates. When `settings`, `variables` or a starting value change after the form is set up (they were still loading), the form takes the new values, keeps what the person typed and drops the fields that are gone.

The other steps follow the same contract, with `account`, `account-src`, `home-href` and `crumb-href` for the header and `back` (after the leave guard), `account` and `browse` as events:

Part: Upload (`parts/upload-page.vue`), InstallIntegration (`parts/install-integration-page.vue`).

Every prop, event and type, with the go-live code: [create-deploy-template/api.md](create-deploy-template/api.md#data).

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

## Steps

- where-it-runs
- connect-git
- form

## Variants

- `ConnectGit` — primary (the files below)
- `WhereItRuns` — The first step, before Git: Where it runs, a search over the services with six rows at a time and an 'N more' line, an inline Create service row that opens a New service name field with focus in it (Enter on a search with no match opens it prefilled), and Continue without a service. Picking one answers the step and shows the Connect a Git provider step naming the service it deploys to.
- `Form` — GitHub connected: the jane-doe scope and the nuxt-ecommerce repository name, public by default through the lock Switch inside the name's group, over the store domain setting, then two collapsible groups in bordered frames: Build and output settings (root directory and install command, filled with their defaults) and Environment variables, open because the access token is required, each variable a locked Key row over a Value row with a show or hide control and a locked Secret checkbox. Deploy checks the form and shows each missing required value under its field, opening the group that holds it.
- `BuildSettings` — Deploy was pressed with the access token empty: both groups open, Build and output settings led by a Build preset `Select` on the detected Nuxt preset with its helper, and the required NUXT_STORE_ACCESS_TOKEN value showing its error.
- `SettingsLoading` — The template settings are still loading: scope and repository name are ready, three `Skeleton` field bands stand in for the settings in an `aria-busy` region with a status line, and Deploy is disabled.
- `ImportFromGit` — Reached from Import from Git: the crumb and preview card name the acme-web repository it imports from GitHub, the form keeps the scope and repository name and trims the settings to one collapsed Build and output settings group with the detected Vite preset; no template settings, no variables.
- `Upload` — Reached from a dropped folder: no Git and no repository, the project name and an empty Build preset `Select` side by side, then Project files, a card with the folder summary (file count and total size, formatted from the files) and a scrollable, keyboard-focusable list of up to 100 files with their glyph, monospace path and size (an 'and N more' line counts the rest), and, because the static project has no index.html, a required Root (/) `Select` of the top-level files; Deploy waits for it.
- `InstallIntegration` — An integration template (Origin Proxy) on service-01: the preview card says what it adds to, Configure origin proxy asks for the required Origin address and the optional Host header, What gets added previews the origin record, the Proxy every path rule tagged Request phase and the behaviors, and Add to service-01 checks the form and shows the required message under the empty origin.

Each variant is the same screen in another state: `get_block("create/create-deploy-template", { variant })`, or the file under `blocks/create/create-deploy-template/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-deploy-template`, or read every file on [create-deploy-template/code.md](create-deploy-template/code.md).

- `blocks/create/create-deploy-template/create-deploy-template.vue` (`ConnectGit`)
- `blocks/create/create-deploy-template/sample.ts`
- `blocks/create/create-deploy-template/deploy-template-copy.ts`
