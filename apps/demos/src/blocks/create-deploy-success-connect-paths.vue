<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import Link from '@aziontech/ui/link'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  import { actionsSteps, cliSteps, connectPaths } from './create-deploy-success.connect-paths'
  import { DEPLOY_SUCCESS_COPY, type DeploySuccessCopy } from './create-deploy-success.deploy-success-copy'

  export interface ConnectPathsProps {
    /** The project name the CLI steps use. */
    getStarted: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploySuccessCopy>
  }

  const props = withDefaults(defineProps<ConnectPathsProps>(), { labels: () => ({}) })

  const copy = computed<DeploySuccessCopy>(() => ({ ...DEPLOY_SUCCESS_COPY, ...props.labels }))

  const path = ref('cli')
  const steps = computed(() =>
    path.value === 'actions' ? actionsSteps(copy.value) : cliSteps(copy.value, props.getStarted)
  )
</script>

<template>
  <div class="@container flex min-w-0 flex-col gap-(--spacing-md)">
    <div class="flex flex-wrap items-start justify-between gap-(--spacing-md)">
      <div class="flex min-w-0 grow basis-64 flex-col gap-(--spacing-2xs)">
        <h2 class="text-label-md text-(--text-default)">{{ copy.getStarted }}</h2>
        <p class="text-pretty text-body-sm text-(--text-muted)">
          {{ copy.getStartedIntro }}
          <Link
            href="https://example.com/docs/cli"
            target="_blank"
            inline
            >{{ copy.cliDocs }}</Link
          >{{ copy.getStartedEnd }}
        </p>
      </div>
      <ToggleGroup
        v-model="path"
        :options="connectPaths(copy)"
        size="large"
        :aria-label="copy.deployWith"
      />
    </div>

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
                  <h3 class="min-w-0 text-title-sm text-(--text-default)">
                    {{ step.title }}
                  </h3>
                </div>
                <p class="text-pretty text-body-sm text-(--text-muted)">
                  {{ step.description }}
                </p>
                <div class="mt-(--spacing-2xs) min-w-0">
                  <CodeBlock
                    :tabs="step.tabs"
                    :show-line-numbers="false"
                    :copy-aria-label="copy.copyCommands(step.title)"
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
