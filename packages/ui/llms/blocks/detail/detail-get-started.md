# DetailGetStarted (`detail/detail-get-started`)

> The onboarding block for a resource made from the CLI: a section heading with a toggle between the CLI and GitHub Actions paths, then three numbered step cards, each with a code block for its commands. It sits under the summary on a resource Overview tab and at the end of a create wizard, on the deploy success screen. Built from `Subheader`, `ToggleGroup`, `Card` and `CodeBlock`.

- Surface: app
- Source: `blocks/detail/detail-get-started/detail-get-started.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-get-started")`
- Components: [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [Link](../../components/link.md), [Subheader](../../components/subheader.md), [ToggleGroup](../../components/toggle-group.md)
- Skills: `azion-ui-microcopy`

## Asked as

get started; cli setup steps; github actions setup; onboarding steps; deploy with cli; numbered steps with code; primeiros passos; como começar; passos de configuração

The first thing a user reads about a resource they created from the CLI and have not deployed yet. They need the exact commands to build and ship it, in order, for the path they work with: the CLI on their own machine or a GitHub Actions workflow. The block names the two paths, lets them pick one and walks them through three numbered steps, each with commands they can copy.

## When to use

- Use get-started inside a resource's Overview tab or a deploy success screen to list the next commands; it is a card, not a page.
- Under the summary card on the Overview tab of a resource made from the CLI that has no deployment yet.
- At the end of a create wizard, on the deploy success screen, when the next move happens in a terminal.
- Any onboarding that comes down to three ordered steps with commands per step.

## When not to use

- A resource that already serves traffic: show the summary and its deployments in `detail/detail-resource` instead.
- A list of gates to pass before going to production (domain, policy, error pages): use `detail/detail-production-checklist`.
- A module the account has never used: use `state/state-first-use`, which explains the module before any resource exists.
- Connecting a repository or editing build commands: that is the Build tab of `detail/detail-resource`.

## Building blocks

### A. Section heading — `Subheader`, `Link` (required)

`Subheader` titled "Get started" with a one-sentence description that ends on a link to the CLI docs, a `Link inline` that opens in a new tab. It is a section inside the page, never the page title.

### B. Path switch — `ToggleGroup` (required)

A large `ToggleGroup` in the heading's actions slot, `aria-label="Deploy with"`, with two options: CLI and GitHub Actions. Switching swaps all three steps at once; the heading and the layout stay put.

### C. Step cards — `Card` (required)

Three `Card`s with `:padded="false"`, one per step, each led by a round step number, an `h3` title and one sentence of context. They sit in one column and go to three columns from the `@4xl` container width (1024 px, where each step card fits its commands), joined by a dashed connector that is hidden from assistive technology.

### D. Commands — `CodeBlock` (required)

One `CodeBlock` per step with `:line-numbers="false"` and a `copy-aria-label` that names the step. A step with alternatives (npm, yarn, pnpm, brew) carries them as tabs of the same block; a workflow file shows its `fileName`.

## Data

The block fetches nothing; the steps are its copy. `GetStartedProps` and `GetStartedPath` are exported from `detail-get-started.vue`, and `sample.ts` holds the sample resource name the link command fills in when `resourceName` is left out.

| Prop           | Type                 | What it does                                              |
| -------------- | -------------------- | --------------------------------------------------------- |
| `resourceName` | `string`             | The resource slug in the Link your project command.       |
| `v-model`      | `'cli' \| 'actions'` | The open path; left unbound, the toggle keeps it locally. |

| Event               | Payload  | When                       |
| ------------------- | -------- | -------------------------- |
| `update:modelValue` | `(path)` | The toggle switches paths. |

To go live, pass the resource the page shows:

```vue
<script setup lang="ts">
  import DetailGetStarted from './detail-get-started.vue'

  const { data: resource } = useResource()
</script>

<template>
  <DetailGetStarted
    v-if="resource"
    :resource-name="resource.name"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Keep exactly three steps per path, in the order the user runs them: install or authenticate, connect, deploy.
- Make every command copyable and runnable as shown, with the resource name already filled in.
- Keep the two paths parallel: same number of steps, same card shape, same last step that ends in a live deployment.
- Point to the docs from the description, not from a separate button.

## Don't

- Don't add a primary button to the block; the action happens in the terminal or the repository.
- Don't put secrets or real tokens in a command; refer to the repository secret by name.
- Don't nest cards or put more than one `CodeBlock` in a step.
- Don't let a long command push the page sideways; the code block scrolls inside its card.

## Copy

- **Translate or reword through `labels`:** every string lives in `get-started-copy.ts`; pass `labels` with any key (`{ installTitle: 'Instale a CLI' }`) to replace it.
- **Section title:** "Get started".
- **Description:** one sentence that names the choice, then the docs link, e.g. "Two ways to build and deploy this resource. Select one and follow the steps, or read the CLI docs."
- **Path options:** the tool names as their makers write them, e.g. "CLI", "GitHub Actions".
- **Step titles:** verb first, sentence case, no period, e.g. "Install the CLI", "Link your project", "Push to deploy".
- **Step descriptions:** one or two sentences that say what the step does and why, e.g. "Authenticate, then link the local project to this resource so every deploy lands on it."
- **Copy button label:** names the step, e.g. "Copy the commands for Install the CLI".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The section title is a heading below the page `h1`; each step title is an `h3`.
- The toggle group carries `aria-label="Deploy with"`, so the switch reads as a choice of path.
- The step number is visible text, so the order is announced; the dashed connector is `aria-hidden`.
- Each copy button names its step, so several copy buttons on the page stay distinguishable.
- The docs link opens in a new tab with `rel="noopener noreferrer"` and keeps a visible focus ring.

## States

- Cli: the default `v-model` (`cli`), install the CLI, link the project named by `resourceName`, then deploy and sync.
- Ci: `model-value="actions"`, the GitHub Actions path: store a personal token as a repository secret, add the deploy workflow, then push to the production branch.

## Related

- `detail/detail-resource` — the resource Overview tab this block sits on, under the summary card.
- `create/create-deploy-success` — the end of a create flow that can show these steps.
- `detail/detail-production-checklist` — the next set of tasks once the resource is live.
- `CodeBlock` — tabs, file name and copy for each step's commands.

## Variants

- `Cli` — primary (the code below)
- `Ci` — The GitHub Actions path: store a personal token as a repository secret, add the deploy workflow, then push to the production branch.

Each variant is the same screen in another state: `get_block("detail/detail-get-started", { variant })`, or the file under `blocks/detail/detail-get-started/variants/`.

## Code (`Cli`)

```vue
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { GET_STARTED_COPY, type GetStartedCopy } from './get-started-copy'
  import { sampleResourceName } from './sample'

  /** A deploy path the steps follow. */
  export type GetStartedPath = 'cli' | 'actions'

  export type GetStartedLabels = Partial<GetStartedCopy>

  export interface GetStartedProps {
    /** The resource slug the link command fills in. Left out, the sample renders. */
    resourceName?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: GetStartedLabels
  }

  const props = withDefaults(defineProps<GetStartedProps>(), {
    resourceName: '',
    labels: () => ({})
  })

  const path = defineModel<GetStartedPath>({ default: 'cli' })

  const copy = computed<GetStartedCopy>(() => ({ ...GET_STARTED_COPY, ...props.labels }))

  const name = computed(() => props.resourceName || sampleResourceName)

  const paths = computed<{ label: string; value: GetStartedPath }[]>(() => [
    { label: copy.value.pathCli, value: 'cli' },
    { label: copy.value.pathActions, value: 'actions' }
  ])

  const INSTALL_COMMANDS = [
    { value: 'npm', code: 'npm install -g platform-cli' },
    { value: 'yarn', code: 'yarn global add platform-cli' },
    { value: 'pnpm', code: 'pnpm add -g platform-cli' },
    { value: 'brew', code: 'brew install platform-cli' }
  ]

  const WORKFLOW_FILE = '.github/workflows/deploy.yml'

  const cliSteps = computed(() => [
    {
      title: copy.value.installTitle,
      description: copy.value.installDescription,
      tabs: INSTALL_COMMANDS.map((command) => ({
        label: command.value,
        value: command.value,
        language: 'bash',
        code: command.code
      }))
    },
    {
      title: copy.value.linkTitle,
      description: copy.value.linkDescription,
      tabs: [
        {
          label: copy.value.linkTab,
          value: 'link',
          language: 'bash',
          code: `platform login
platform link \\
  --name ${name.value}`
        }
      ]
    },
    {
      title: copy.value.deployTitle,
      description: copy.value.deployDescription,
      tabs: [
        {
          label: copy.value.deployTab,
          value: 'deploy',
          language: 'bash',
          code: `platform deploy --auto --local
platform sync`
        }
      ]
    }
  ])

  const actionsSteps = computed(() => [
    {
      title: copy.value.tokenTitle,
      description: copy.value.tokenDescription,
      tabs: [
        {
          label: copy.value.tokenTab,
          value: 'secret',
          language: 'bash',
          code: `gh secret set \\
  PLATFORM_TOKEN`
        }
      ]
    },
    {
      title: copy.value.workflowTitle,
      description: copy.value.workflowDescription,
      tabs: [
        {
          label: WORKFLOW_FILE.split('/').pop() ?? WORKFLOW_FILE,
          value: 'workflow',
          fileName: WORKFLOW_FILE,
          language: 'yaml',
          code: `on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm install -g platform-cli
      - run: platform login --token \${{ secrets.PLATFORM_TOKEN }}
      - run: platform deploy --auto --local`
        }
      ]
    },
    {
      title: copy.value.pushTitle,
      description: copy.value.pushDescription,
      tabs: [
        { label: copy.value.pushTab, value: 'push', language: 'bash', code: 'git push origin main' }
      ]
    }
  ])

  const steps = computed(() => (path.value === 'actions' ? actionsSteps.value : cliSteps.value))
</script>

<template>
  <div class="@container flex min-w-0 flex-col gap-(--spacing-md)">
    <Subheader :title="copy.title">
      <template #description>
        {{ copy.descriptionLead }}
        <Link
          href="https://example.com/docs/cli"
          target="_blank"
          inline
          >{{ copy.docsLink }}</Link
        >.
      </template>
      <template #actions>
        <ToggleGroup
          v-model="path"
          :options="paths"
          size="large"
          :aria-label="copy.pathsLabel"
        />
      </template>
    </Subheader>

    <div class="grid min-w-0 gap-(--spacing-lg) @4xl:grid-cols-3">
      <div
        v-for="(step, index) in steps"
        :key="step.title"
        class="relative flex min-w-0"
      >
        <span
          v-if="index > 0"
          aria-hidden="true"
          class="absolute end-full top-9 hidden w-(--spacing-lg) border-t border-dashed border-(--border-default) @4xl:block"
        />
        <div class="flex min-w-0 flex-1">
          <Card
            :padded="false"
            class="w-full"
          >
            <template #default>
              <div class="flex min-w-0 flex-col gap-(--spacing-sm) p-(--spacing-lg)">
                <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <span
                    class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
                  >
                    {{ index + 1 }}
                  </span>
                  <h3 class="min-w-0 text-title-sm text-(--text-default)">{{ step.title }}</h3>
                </div>
                <p class="text-pretty text-body-sm text-(--text-muted)">{{ step.description }}</p>
                <div class="mt-(--spacing-2xs) min-w-0">
                  <CodeBlock
                    :tabs="step.tabs"
                    :show-line-numbers="false"
                    :copy-aria-label="copy.copyStepCommands(step.title)"
                    class="w-full"
                  />
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>
    </div>
  </div>
</template>
```

## `sample.ts`

```ts
export const sampleResourceName = 'analytics-app'
```

## `get-started-copy.ts`

```ts
export const GET_STARTED_COPY = {
  title: 'Get started',
  descriptionLead:
    'Two ways to build and deploy this resource. Select one and follow the steps, or read the',
  docsLink: 'CLI docs',
  pathsLabel: 'Deploy with',
  pathCli: 'CLI',
  pathActions: 'GitHub Actions',
  copyStepCommands: (step: string) => `Copy the commands for ${step}`,

  installTitle: 'Install the CLI',
  installDescription:
    'Install it globally. It builds with your framework preset and ships the build in one step.',
  linkTitle: 'Link your project',
  linkDescription:
    'Authenticate, then link the local project to this resource so every deploy lands on it.',
  linkTab: 'Link',
  deployTitle: 'Deploy and visit your site',
  deployDescription:
    'Build and ship. The CLI prints the domain when it finishes, and sync reconciles platform.json with what the console shows.',
  deployTab: 'Deploy',

  tokenTitle: 'Store your personal token',
  tokenDescription:
    'Create a personal token in Account settings and keep it as the repository secret the workflow authenticates with.',
  tokenTab: 'Secret',
  workflowTitle: 'Add the deploy workflow',
  workflowDescription:
    'One job that installs the CLI and deploys the build. Every push to the production branch runs it.',
  pushTitle: 'Push to deploy',
  pushDescription:
    'Every push to the production branch builds and ships. The deployment lands on the Overview tab as it runs.',
  pushTab: 'Push'
}

export type GetStartedCopy = typeof GET_STARTED_COPY
```
