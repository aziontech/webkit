# CreateDeployTemplate (`create/create-deploy-template`)

> The deploy template page, a focused flow outside the console shell: the creation header with Back to Creation Center and the Start from a template crumb, the template preview card naming the repository it clones from, then the step the flow is on with Browse templates under it. Without a Git provider the step is the Connect a Git provider bordered EmptyState; once one is connected it is the Deploy your project form, with the scope and the repository name side by side, a Public repository switch with its own label and description under them, over the template settings and two collapsible groups, Build and output settings and Environment variables (a locked key, a value with a show control and a locked Secret checkbox), and a Deploy that checks the form and shows each missing value under its field. While the settings load they are Skeleton bands. Deploying hands the same column to the build logs (the InCreateFlow state of the `detail/detail-deployment-logs` block) and then to the success screen (the `create/create-deploy-success` block). Import from Git reaches the same page with the form trimmed to the repository and its build settings, and Upload a Project with the project name, a build preset and the uploaded files with a Root (/) pick for a static project without an index. WhereItRuns opens the flow on the service the project deploys to: a search over the services, six at a time, an inline Create service row and a way to continue without one, before the Git step. InstallIntegration is the same page for an integration template (Origin Proxy): no Git and no build, its settings with the required origin, What gets added previewing the origin record, the request-phase rule and its behaviors on the service, and Add to the service. Built from `AppHeader`, `Breadcrumb`, `Card`, `EmptyState`, `Field`, `Select`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Switch`, `Input`, `Accordion`, `Checkbox`, `Tooltip`, `Skeleton`, `Item`, `Tag` and `Button`.

- Surface: app
- Source: `blocks/create/create-deploy-template/create-deploy-template.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-deploy-template")`
- Components: [Accordion](../../components/accordion.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [ConfirmDialog](../../components/confirm-dialog.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), `InputGroupAddon`, `InputGroupInput`, `InputGroupRoot`, [Item](../../components/item.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-escape-to-cancel`, `use-locale`, `use-shortcuts`, `use-unsaved-changes`, `utils/focus-invalid`, `utils/radio-list`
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

### A. Creation header — `AppHeader`, `IconButton`, `Brand`, `Breadcrumb`, `AppHeaderAccount` (required)

The creation header from `top-bar/top-bar-creation`: a small outlined back `IconButton` to the Creation Center, the `Brand` linking home, a `Breadcrumb` whose last crumb is the template and is current, and the account `AppHeaderAccount` alone on the right. No sidebar, no search.

### B. Template and Git step — `Card`, `EmptyState`, `Button`, `Link` (required)

Above the step, a preview `Card` names the template, its one-sentence description and the repository and path it clones from; it stays on screen for the whole flow. Without a Git provider the step is a medium `bordered` `EmptyState` (its own dashed surface, no wrapper): the provider glyph, the title, one sentence on what happens to the clone, then Continue with GitHub as the secondary large `Button`, Continue without Git as a transparent `Button` and Manage connected providers as a `Link`. Once a provider is connected the step becomes the Deploy your project form in a `Card`: the scope and the repository name side by side, a privacy switch on the name, then the template settings, and a full-width primary Deploy in the footer. While the template settings load, three `Skeleton` field bands stand in for them in an `aria-busy` region and Deploy is disabled.

**Advanced settings (when the source builds).** Under the template settings, two collapsible groups, each a large single `Accordion` with the chevron on the start side inside a bordered frame. **Build and output settings** holds the build fields filled with their defaults (root directory, install command), led by a Build preset `Select` when the framework was detected or must be picked. **Environment variables** holds one row pair per variable: a disabled Key row with the variable name, then a Value row with a show or hide `IconButton` for a secret and a locked Secret `Checkbox` whose `Tooltip` says whether the template keeps it secret. On a phone the Secret addon hides so the value input keeps its width, and the same sentence shows as a muted line under the row. A group opens on its own when it holds a required value. Deploy checks the form: each missing required value shows its `Field.Error` and the group that holds it opens.

**Uploaded project (Upload only).** Reached from a dropped folder there is no Git: the form asks for the project name and a Build preset, then a Project files card shows the folder summary (name, file count and total size, formatted with `Intl.NumberFormat` from the files themselves) and a scrollable list with each file's glyph, monospace path and size. The list shows the first 100 files and an "and N more" line counts the rest; its scroll region is focusable so a keyboard can scroll it. A static project with no `index.html` adds a required Root (/) `Select` of the top-level files, and Deploy waits for it.

**Where it runs (WhereItRuns).** When the project must be bound to a service, the flow opens on a `Card` headed Where it runs: a large search `Input` over the services, up to six small `clickable` `Item` rows (native `button`s with `role="radio"` and `aria-checked` in a `radiogroup` named Services, a radio circle on every row, filled on the chosen one), an "N more. Type to narrow the list." line or a no-match line, and a Create service row that opens an inline New service `Field` with focus in it (Enter on a search with no match opens it prefilled). Continue without a service sits under the card as a transparent small `Button`. Picking a row answers the step; the Git step that follows names the service it deploys to.

**Integration template (InstallIntegration).** An integration template clones nothing and builds nothing: the preview card says which service it adds to, a Configure `Card` lists the template's settings as `Field`s (the required ones flagged only after the action is pressed), and a flush What gets added `Card` previews the origin record, the rule (an `Item` with a Request phase `Tag`) and its behaviors as `Tag`s, updating as the user types. The footer action names the service, e.g. Add to service-01.

### C. Browse templates — `Button` (optional)

An outlined medium `Button` under the step that returns to the template list. It is the way back to choose another template; the header's back control leaves the flow.

## Data

The block takes the template and the account through props and emits every action; it fetches nothing. `DeployTemplateProps` and `DeployTemplateTemplate` are exported from `create-deploy-template.vue`, and `sample.ts` holds the sample template and account the block renders when a prop is left out, and the imported repository, uploaded project and integration the variants pass. Every variant renders a step from `parts/` that renders the block: the header, the preview card, Back and Escape come from it, and the step fills the default slot and keeps its own records.

| Prop            | Type                     | What it does                                                                       |
| --------------- | ------------------------ | ---------------------------------------------------------------------------------- |
| `template`      | `DeployTemplateTemplate` | The template: its name in the crumb, the preview card and the connect description. |
| `account`       | `string`                 | The signed-in account, the avatar label.                                           |
| `providersHref` | `string`                 | Where Manage connected providers leads.                                            |
| `crumb`         | `string`                 | The way the page was reached, the first crumb; Start from a template by default.   |
| `service`       | `string`                 | The service the project deploys to, named in the Connect a Git provider step.      |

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

To go live, render the block from the page that loads the template and pass it:

```vue
<script setup lang="ts">
  import CreateDeployTemplate from './create-deploy-template.vue'

  const { template, account } = useTemplatePage()
</script>

<template>
  <CreateDeployTemplate
    :template="template"
    :account="account.email"
    providers-href="/account/git-providers"
    @connect="connectGitHub"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Leaving with typed work: on every form state (Form, BuildSettings, SettingsLoading, ImportFromGit, Upload, InstallIntegration) the header Back asks first once a field differs from what the form opened with (the scope, the repository name, its visibility, the build preset, a setting or a variable): `useUnsavedChanges` tracks them, Back `await`s `guard.confirmLeave()` before it leaves, and one `ConfirmDialog v-bind="guard.dialogProps"` asks "Unsaved changes" with Keep editing and Discard changes. An untouched form leaves at once. In a router app pair it with `onBeforeRouteLeave(() => guard.confirmLeave())`.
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
- **⌘ Enter deploys (`Ctrl Enter` off Apple)** through the same function as the Deploy button, from any field, on Form, BuildSettings and ImportFromGit, and runs Add to service-01 on InstallIntegration; the button carries `aria-keyshortcuts` and an `aria-hidden` `Kbd`, and the `?` dialog lists the action.
- One `main` landmark under the header; the step title is an `h2` and the settings group an `h3`.
- The back `IconButton`, the brand link and the account button each have an `aria-label`.
- The repository name has a visible `Field.Label` tied to its input by its `Field`; the privacy switch sits in its own row with a visible Public repository label and a description of what it means, and announces its on or off state.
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

- `create/create-hub` — where the user picks the template.
- `detail/detail-deployment-logs` — the build card (InCreateFlow) the column shows after Deploy.
- `create/create-deploy-success` — the outcome the column ends on.
- `top-bar/top-bar-creation` — the header this page uses.
- `state/state-project-intake` — the upload path that reaches this page with files instead of a template.

## Steps

- where-it-runs
- connect-git
- form

## Variants

- `ConnectGit` — primary (the code below)
- `WhereItRuns` — The first step, before Git: Where it runs, a search over the services with six rows at a time and an 'N more' line, an inline Create service row that opens a New service name field with focus in it (Enter on a search with no match opens it prefilled), and Continue without a service. Picking one answers the step and shows the Connect a Git provider step naming the service it deploys to.
- `Form` — GitHub connected: the jane-doe scope and the nuxt-ecommerce repository name, public by default, over the store domain setting, then two collapsible groups in bordered frames: Build and output settings (root directory and install command, filled with their defaults) and Environment variables, open because the access token is required, each variable a locked Key row over a Value row with a show or hide control and a locked Secret checkbox. Deploy checks the form and shows each missing required value under its field, opening the group that holds it.
- `BuildSettings` — Deploy was pressed with the access token empty: both groups open, Build and output settings led by a Build preset `Select` on the detected Nuxt preset with its helper, and the required NUXT_STORE_ACCESS_TOKEN value showing its error.
- `SettingsLoading` — The template settings are still loading: scope and repository name are ready, three `Skeleton` field bands stand in for the settings in an `aria-busy` region with a status line, and Deploy is disabled.
- `ImportFromGit` — Reached from Import from Git: the crumb and preview card name the acme-web repository it imports from GitHub, the form keeps the scope and repository name and trims the settings to one collapsed Build and output settings group with the detected Vite preset; no template settings, no variables.
- `Upload` — Reached from a dropped folder: no Git and no repository, the project name and an empty Build preset `Select` side by side, then Project files, a card with the folder summary (file count and total size, formatted from the files) and a scrollable, keyboard-focusable list of up to 100 files with their glyph, monospace path and size (an 'and N more' line counts the rest), and, because the static project has no index.html, a required Root (/) `Select` of the top-level files; Deploy waits for it.
- `InstallIntegration` — An integration template (Origin Proxy) on service-01: the preview card says what it adds to, Configure origin proxy asks for the required Origin address and the optional Host header, What gets added previews the origin record, the Proxy every path rule tagged Request phase and the behaviors, and Add to service-01 checks the form and shows the required message under the empty origin.

Each variant is the same screen in another state: `get_block("create/create-deploy-template", { variant })`, or the file under `blocks/create/create-deploy-template/variants/`.

## Code (`ConnectGit`)

```vue
<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Link from '@aziontech/ui/link'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { computed } from 'vue'

  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from './deploy-template-copy'
  import { sampleAccount, sampleTemplate } from './sample'

  export type DeployTemplateLabels = Partial<DeployTemplateCopy>

  /** The template the page deploys. */
  export interface DeployTemplateTemplate {
    /** Display name, the preview card title and the last crumb. */
    name: string
    /** One sentence on what it launches. */
    description: string
    /** Logo glyph class. */
    icon: string
    /** The Git provider it clones from, named in the preview card; left out, the card has no source line. */
    provider?: string
    /** Provider glyph class. */
    providerIcon?: string
    /** The account or organization that publishes it. */
    scope?: string
    /** The folder or repository it clones. */
    path?: string
    /** The source line over the scope and path; left out, Cloning from the provider. */
    source?: string
  }

  export interface DeployTemplateProps {
    /** The template to deploy. Left out, the sample renders. */
    template?: DeployTemplateTemplate
    /** The signed-in account, the avatar label. Left out, the sample renders. */
    account?: string
    /** Where Manage connected providers leads. */
    providersHref?: string
    /** The way the page was reached, the first crumb. */
    crumb?: string
    /** The service the project deploys to, named in the Connect a Git provider step. */
    service?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<DeployTemplateProps>(), {
    template: undefined,
    account: undefined,
    providersHref: 'https://example.com/settings/integrations',
    crumb: '',
    service: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Back to Creation Center was pressed. */
    back: [event: MouseEvent | KeyboardEvent]
    /** The account menu button was pressed. */
    account: [event: MouseEvent]
    /** Continue with GitHub was pressed. */
    connect: [event: MouseEvent]
    /** Continue without Git was pressed. */
    'skip-git': [event: MouseEvent]
    /** Browse templates was pressed. */
    browse: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The step the flow is on; left empty, the Connect a Git provider step. */
    default?(): unknown
    /** The source line of the preview card; left empty, Cloning from the provider over the scope and path. */
    details?(): unknown
  }>()

  useEscapeToCancel((event) => emit('back', event))

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))
  const currentTemplate = computed(() => props.template ?? sampleTemplate)
  const currentAccount = computed(() => props.account ?? sampleAccount)

  const breadcrumb = computed(() => [
    { label: props.crumb || copy.value.crumb },
    { label: currentTemplate.value.name, active: true }
  ])

  const connectDescription = computed(() =>
    copy.value.connectDescription(currentTemplate.value.name, props.service)
  )
</script>

<template>
  <div class="flex h-dvh flex-col overflow-hidden bg-(--bg-canvas)">
    <AppHeader :aria-label="copy.headerLabel">
      <AppHeader.Start>
        <IconButton
          icon="az az-chevron-left"
          :aria-label="copy.back"
          variant="outline"
          size="small"
          @click="(event: MouseEvent) => emit('back', event)"
        />
        <AppHeader.Brand
          href="/home"
          :aria-label="copy.home"
        >
          <Brand
            variant="default"
            size="small"
          />
        </AppHeader.Brand>
        <div class="flex min-w-0 [&_[data-slot=label]]:[unicode-bidi:plaintext]">
          <Breadcrumb :items="breadcrumb" />
        </div>
      </AppHeader.Start>
      <AppHeader.Center />
      <AppHeader.End>
        <AppHeaderAccount
          :name="currentAccount"
          :aria-label="copy.account"
          @click="(event: MouseEvent) => emit('account', event)"
        />
      </AppHeader.End>
    </AppHeader>

    <main
      class="animate-page-enter motion-reduce:animate-none relative min-w-0 flex-1 overflow-auto"
    >
      <div
        class="layout-column-focused relative flex min-h-full flex-col items-center gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-2xl)"
      >
        <Card class="w-full">
          <template #default>
            <div class="flex w-full items-start gap-(--spacing-md)">
              <span
                class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
              >
                <i
                  :class="currentTemplate.icon"
                  class="text-body-lg leading-none text-(--text-default)"
                  aria-hidden="true"
                />
              </span>

              <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-md)">
                <div class="flex w-full min-w-0 flex-col overflow-hidden">
                  <span class="flex items-center gap-(--spacing-xs)">
                    <span class="truncate text-heading-2xs text-(--text-default)">{{
                      currentTemplate.name
                    }}</span>
                  </span>
                  <span class="text-body-xs text-(--text-muted)">
                    {{ currentTemplate.description }}
                  </span>
                </div>

                <div
                  v-if="$slots.details || currentTemplate.provider"
                  class="flex w-full flex-col gap-(--spacing-2xs)"
                >
                  <slot name="details">
                    <span class="truncate text-body-2xs text-(--text-muted)">{{
                      currentTemplate.source ?? copy.cloningFrom(currentTemplate.provider ?? '')
                    }}</span>
                    <div class="flex items-center gap-(--spacing-md)">
                      <span
                        class="flex h-5 items-center gap-(--spacing-2xs) text-label-sm text-(--text-default)"
                      >
                        <i
                          :class="currentTemplate.providerIcon"
                          class="text-[length:inherit] leading-none"
                          aria-hidden="true"
                        />
                        {{ currentTemplate.scope }}
                      </span>
                      <span
                        class="flex h-5 items-center gap-(--spacing-2xs) text-label-sm text-(--text-muted)"
                      >
                        <i
                          class="az az-folder text-[length:inherit] leading-none"
                          aria-hidden="true"
                        />
                        {{ currentTemplate.path }}
                      </span>
                    </div>
                  </slot>
                </div>
              </div>
            </div>
          </template>
        </Card>

        <slot>
          <div
            data-phase="connect"
            class="flex w-full flex-col items-center gap-(--spacing-xl) data-[phase=success]:my-auto motion-reduce:transition-none! motion-reduce:transform-none!"
          >
            <EmptyState
              bordered
              size="medium"
              :title="copy.connectTitle"
              :description="connectDescription"
              class="w-full"
            >
              <template #icon>
                <span class="relative flex size-10 items-center justify-center">
                  <span
                    aria-hidden="true"
                    class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-5"
                  />
                  <span
                    aria-hidden="true"
                    class="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10"
                  />
                  <span
                    class="relative flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
                  >
                    <i
                      class="az az-github text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </template>
              <template #actions>
                <Button
                  :label="copy.connectGithub"
                  icon="az az-github"
                  variant="secondary"
                  size="large"
                  @click="(event: MouseEvent) => emit('connect', event)"
                />
                <Button
                  :label="copy.skipGit"
                  variant="ghost"
                  size="large"
                  @click="(event: MouseEvent) => emit('skip-git', event)"
                />
                <Link
                  :label="copy.manageProviders"
                  :href="providersHref"
                  size="large"
                />
              </template>
            </EmptyState>

            <Button
              :label="copy.browseTemplates"
              variant="outline"
              size="medium"
              @click="(event: MouseEvent) => emit('browse', event)"
            />
          </div>
        </slot>
      </div>
    </main>
  </div>
</template>
```

## `sample.ts`

```ts
import type { SelectOptionItem } from '@aziontech/ui/select'

import type { DeployTemplateTemplate } from './create-deploy-template.vue'

export const sampleTemplate: DeployTemplateTemplate = {
  name: 'Nuxt E-commerce',
  description: 'Launch a Nuxt e-commerce or content app in a few steps.',
  icon: 'az-color az-nuxt',
  provider: 'GitHub',
  providerIcon: 'az az-github',
  scope: 'acme',
  path: 'templates/nuxt-ecommerce'
}

export const sampleAccount = 'name@example.com'

export const sampleImportedRepository: DeployTemplateTemplate = {
  name: 'acme-web',
  description: 'Import and deploy the acme-web repository from GitHub.',
  icon: 'az az-github',
  provider: 'GitHub',
  providerIcon: 'az az-github',
  scope: 'acme',
  path: 'acme-web',
  source: 'Importing from GitHub'
}

export const sampleUploadedProject: DeployTemplateTemplate = {
  name: 'acme-landing',
  description: 'Deploy this project straight from your machine.',
  icon: 'az az-folder'
}

export const sampleIntegration: DeployTemplateTemplate = {
  name: 'Origin Proxy',
  description:
    'Front an origin you already run. The service receives the traffic and passes it on.',
  icon: 'az az-arrow-right-left'
}

/** One text setting of the deploy form. */
export interface DeployFormSetting {
  /** The key its value is kept under. */
  name: string
  /** The field label, also named in its required message. */
  label: string
  /** The field placeholder. */
  placeholder: string
  /** The guidance under the field. */
  description: string
  /** Deploy flags the field while it is empty. */
  required: boolean
  /** The value the field starts with. */
  defaultValue: string
}

/** One environment variable the template asks for. */
export interface DeployFormVariable {
  /** The key its value is kept under. */
  name: string
  /** The variable name, shown in the locked Key field. */
  variable: string
  /** The placeholder of the Value field. */
  placeholder: string
  /** Deploy flags the variable while its value is empty. */
  required: boolean
  /** The value is hidden until Show value is pressed. */
  secret: boolean
}

export const sampleScopes: SelectOptionItem[] = [
  { label: 'jane-doe', value: 'jane-doe' },
  { label: 'acme', value: 'acme' },
  { label: 'acme-templates', value: 'acme-templates' }
]

export const samplePresets: SelectOptionItem[] = [
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'next' },
  { label: 'Vite', value: 'vite' },
  { label: 'Astro', value: 'astro' },
  { label: 'Static files', value: 'static' }
]

export const sampleSettings: DeployFormSetting[] = [
  {
    name: 'storeDomain',
    label: 'Store domain',
    placeholder: 'https://shop.example.com',
    description: 'The domain your store answers on.',
    required: false,
    defaultValue: ''
  }
]

export const sampleBuildSettings: DeployFormSetting[] = [
  {
    name: 'rootDirectory',
    label: 'Root directory',
    placeholder: '/',
    description: "The folder that holds the project's package.json.",
    required: true,
    defaultValue: '/'
  },
  {
    name: 'installCommand',
    label: 'Install command',
    placeholder: 'npm install',
    description: "Installs the project's dependencies before the build runs.",
    required: true,
    defaultValue: 'npm install'
  }
]

export const sampleVariables: DeployFormVariable[] = [
  {
    name: 'storeAccessToken',
    variable: 'NUXT_STORE_ACCESS_TOKEN',
    placeholder: 'Access token',
    required: true,
    secret: true
  },
  {
    name: 'storeRevalidationSecret',
    variable: 'NUXT_STORE_REVALIDATION_SECRET',
    placeholder: 'Revalidation secret',
    required: false,
    secret: true
  }
]

/** One service the project can deploy to. */
export interface DeployTemplateService {
  /** The key the pick is kept under. */
  value: string
  /** The service name. */
  label: string
  /** The domain it serves. */
  description: string
}

export const sampleServices: DeployTemplateService[] = [
  { value: 'service-01', label: 'service-01', description: 'service-01.example.com' },
  { value: 'service-02', label: 'service-02', description: 'service-02.example.com' },
  { value: 'service-03', label: 'service-03', description: 'service-03.example.com' },
  { value: 'service-04', label: 'service-04', description: 'service-04.example.com' },
  { value: 'service-05', label: 'service-05', description: 'service-05.example.com' },
  { value: 'service-06', label: 'service-06', description: 'service-06.example.com' },
  { value: 'service-07', label: 'service-07', description: 'service-07.example.com' },
  { value: 'web-prod', label: 'web-prod', description: 'www.example.com' },
  { value: 'web-eu-prod', label: 'web-eu-prod', description: 'eu.example.com' },
  { value: 'stage-preview', label: 'stage-preview', description: '*-preview.example.com' },
  { value: 'campaign-landing', label: 'campaign-landing', description: 'campaign.example.com' },
  { value: 'docs-prod', label: 'docs-prod', description: 'docs.example.com' }
]

export const sampleIntegrationSettings: DeployFormSetting[] = [
  {
    name: 'originAddress',
    label: 'Origin address',
    placeholder: 'origin.example.com',
    description: 'The host requests are forwarded to. A hostname or an IP address.',
    required: true,
    defaultValue: ''
  },
  {
    name: 'hostHeader',
    label: 'Host header',
    placeholder: 'www.example.com',
    description:
      'Sent to the origin on every request. Leave it empty to pass the request host through.',
    required: false,
    defaultValue: ''
  }
]
```

## `deploy-template-copy.ts`

```ts
export const DEPLOY_TEMPLATE_COPY = {
  headerLabel: 'Console',
  back: 'Back to Creation Center',
  home: 'Azion home',
  account: 'Account settings',
  crumb: 'Start from a template',
  cloningFrom: (provider: string) => `Cloning from ${provider}`,
  connectTitle: 'Connect a Git provider',
  connectDescription: (template: string, service: string) =>
    service
      ? `${template} is cloned into a repository in your account, then deployed to ${service} on every push.`
      : `${template} is cloned into a repository in your account, then deployed from it on every push.`,
  connectGithub: 'Continue with GitHub',
  skipGit: 'Continue without Git',
  manageProviders: 'Manage connected providers',
  browseTemplates: 'Browse templates',

  headingTitle: 'Deploy your project',
  headingOnce:
    'These files deploy once. Connect a Git provider later to ship every push automatically.',
  headingPush: 'This repository deploys on every push, automatically.',

  presetLabel: 'Build preset',
  presetPlaceholder: 'Select a preset',
  presetNone:
    'Nothing here names a framework. Pick one to build the project, or leave it empty to serve the files as they are.',
  presetDetected: 'Detected from your project. Change it if it is wrong.',
  presetPicked: 'The project is built with this preset.',

  scopeLabel: 'Scope',
  scopePlaceholder: 'Select a scope',
  repoNameLabel: 'Repository name',
  repoNamePlaceholder: 'my-repository',
  repoNameRequired: 'Repository name is required.',
  fieldRequired: (label: string) => `${label} is required.`,
  publicLabel: 'Public repository',
  publicOn: 'Anyone can see the code. Turn it off to keep the repository private.',
  publicOff: 'Only people you give access can see the code.',
  settingsLoading: 'Loading the template settings.',
  templateSettings: 'Template settings',
  buildSettings: 'Build and output settings',
  environmentVariables: 'Environment variables',
  variablesNote: (template: string) => `These values are passed to the build of ${template}.`,
  deploy: 'Deploy',
  shortcutGroup: 'Page',

  variableKey: 'Key',
  variableValue: 'Value',
  showValue: 'Show value',
  hideValue: 'Hide value',
  secretLabel: 'Secret',
  secretKept: 'The template keeps this value secret.',
  secretPlain: 'The template stores this value as plain text.',

  whereTitle: 'Where it runs',
  whereDescription: 'Select the service that serves the project. Each deploy goes live on it.',
  searchServices: 'Search services',
  servicesLabel: 'Services',
  newService: 'New service',
  newServicePlaceholder: 'my-service',
  backLabel: 'Back',
  continueLabel: 'Continue',
  moreServices: (count: number) => `${count} more. Type to narrow the list.`,
  noServiceMatch: (query: string) => `No service matches “${query}”.`,
  createService: 'Create service',
  skipService: 'Continue without a service',

  addsTo: 'Adds to',
  installTitle: 'Configure origin proxy',
  installDescription:
    'An integration template adds records and a rule to a service you already run. Nothing is cloned and nothing builds.',
  thisFieldRequired: 'This field is required.',
  whatGetsAdded: 'What gets added',
  landsOn: (service: string) =>
    `These land on ${service}. The rule opens in its rules for you to save.`,
  records: 'Records',
  originRecord: 'Origin',
  originNotSet: 'not set yet',
  ruleName: 'Proxy every path',
  ruleDescription: (origin: string) => `Fetches every request through the ${origin} origin.`,
  requestPhase: 'Request phase',
  behaviorsLabel: 'Behaviors',
  behaviorSetOrigin: 'Set origin',
  behaviorRequestHeader: 'Add request header',
  behaviorDeliver: 'Deliver',
  addTo: (service: string) => `Add to ${service}`,

  uploadCrumb: 'Upload a project',
  projectName: 'Project name',
  projectNamePlaceholder: 'my-project',
  projectFiles: 'Project files',
  fileCount: (count: string, total: number) => `${count} ${total === 1 ? 'file' : 'files'}`,
  filesIn: (folder: string) => `Files in ${folder}`,
  moreFiles: (count: string) => `and ${count} more`,
  rootLabel: 'Root (/)',
  rootPlaceholder: 'Select a file',
  rootDescription: "No index.html was found, so pick the file served at your site's root."
}

export type DeployTemplateCopy = typeof DEPLOY_TEMPLATE_COPY
```
