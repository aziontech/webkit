# CreateDeployTemplate API (`create/create-deploy-template`)

> The sections of [CreateDeployTemplate](../create-deploy-template.md) this page holds in full: Building blocks, Copy.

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
