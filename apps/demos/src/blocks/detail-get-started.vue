<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { GET_STARTED_COPY, type GetStartedCopy } from './detail-get-started.get-started-copy'
  import { sampleResourceName } from './detail-get-started.sample'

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
  <div
    data-block="detail/detail-get-started"
    class="@container flex min-w-0 flex-col gap-(--spacing-md)"
  >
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
                    class="flex size-6 shrink-0 items-center justify-center rounded-(--radius-full) bg-(--secondary) text-label-sm text-(--secondary-foreground)"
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
                    show-label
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
