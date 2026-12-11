<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import Link from '@aziontech/ui/link'
  import Subheader from '@aziontech/ui/subheader'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref, watch } from 'vue'

  import type { GetStartedGuide } from '../lib/application-get-started'

  export interface ApplicationGetStartedProps {
    /** The paths a person can follow and the steps of each; the first path is selected. */
    guide: GetStartedGuide
  }

  const props = defineProps<ApplicationGetStartedProps>()

  const emit = defineEmits<{
    /** The Connect Git Repository step action was pressed. */
    connect: [event: MouseEvent]
    /** The Open Deployments step action was pressed. */
    deployments: [event: MouseEvent]
  }>()

  const path = ref(props.guide.paths[0]?.value ?? '')
  watch(
    () => props.guide,
    (guide) => {
      if (!guide.paths.some((item) => item.value === path.value))
        path.value = guide.paths[0]?.value ?? ''
    }
  )

  const options = computed(() =>
    props.guide.paths.map((item) => ({ label: item.label, value: item.value }))
  )
  const steps = computed(
    () => props.guide.paths.find((item) => item.value === path.value)?.steps ?? []
  )

  const onAction = (event: MouseEvent, action: 'connect' | 'deployments') => {
    if (action === 'connect') emit('connect', event)
    else emit('deployments', event)
  }
</script>

<template>
  <div class="@container flex min-w-0 flex-col gap-(--spacing-md)">
    <Subheader title="Get started">
      <template #description>
        {{ guide.description }} Read the
        <Link
          href="https://example.com/docs/cli"
          target="_blank"
          inline
          >deploy docs</Link
        >
        for every option.
      </template>
      <template
        v-if="options.length > 1"
        #actions
      >
        <ToggleGroup
          v-model="path"
          :options="options"
          size="large"
          aria-label="Deploy with"
        />
      </template>
    </Subheader>

    <ol class="m-0 grid min-w-0 list-none gap-(--spacing-lg) p-0 @4xl:grid-cols-3">
      <li
        v-for="(step, index) in steps"
        :key="`${path}-${step.title}`"
        class="relative flex min-w-0"
      >
        <span
          v-if="index > 0"
          aria-hidden="true"
          class="absolute end-full top-9 hidden w-(--spacing-lg) border-t border-dashed border-(--border-default) @4xl:block"
        />
        <Card
          :padded="false"
          class="w-full"
        >
          <template #default>
            <div class="flex min-w-0 flex-col gap-(--spacing-sm) p-(--spacing-lg)">
              <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                <span
                  aria-hidden="true"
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
              <div
                v-if="step.tabs"
                class="mt-(--spacing-2xs) min-w-0"
              >
                <CodeBlock
                  :tabs="step.tabs"
                  :show-line-numbers="false"
                  :copy-aria-label="`Copy the commands for ${step.title}`"
                  class="w-full"
                />
              </div>
              <div
                v-else-if="step.action"
                class="mt-(--spacing-2xs) flex"
              >
                <Button
                  :label="step.action.label"
                  :icon="step.action.icon"
                  variant="outline"
                  size="medium"
                  @click="(event: MouseEvent) => step.action && onAction(event, step.action.event)"
                />
              </div>
            </div>
          </template>
        </Card>
      </li>
    </ol>
  </div>
</template>
