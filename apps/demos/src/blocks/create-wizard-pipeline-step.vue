<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Spinner from '@aziontech/ui/spinner'
  import { computed } from 'vue'

  import type { CreateWizardStage, CreateWizardStageStatus } from './create-wizard.types'

  export interface PipelineStepProps {
    /** The stages, in the order they run. */
    stages: CreateWizardStage[]
    /** Names the list, read by screen readers. */
    label?: string
  }

  const props = withDefaults(defineProps<PipelineStepProps>(), { label: 'Progress' })

  const STATUS_TEXT: Record<CreateWizardStageStatus, string> = {
    pending: 'Waiting',
    running: 'Running',
    done: 'Done',
    failed: 'Failed'
  }

  const ICONS: Record<Exclude<CreateWizardStageStatus, 'running'>, string> = {
    pending: 'az az-circle text-(--text-muted)',
    done: 'az az-circle-check text-(--success-mark)',
    failed: 'az az-circle-x text-(--danger-mark)'
  }

  const current = computed(
    () =>
      props.stages.find((stage) => stage.status === 'failed') ??
      props.stages.find((stage) => stage.status === 'running')
  )
  const doneCount = computed(() => props.stages.filter((stage) => stage.status === 'done').length)
  const announcement = computed(() =>
    current.value
      ? `${current.value.label}: ${STATUS_TEXT[current.value.status]}`
      : `${doneCount.value} of ${props.stages.length} done`
  )
</script>

<template>
  <Card :padded="false">
    <template #default>
      <ol
        class="flex flex-col"
        :aria-label="label"
        data-testid="create-wizard__pipeline"
      >
        <li
          v-for="stage in stages"
          :key="stage.id"
          :data-status="stage.status"
          :aria-current="stage === current ? 'step' : undefined"
        >
          <Item size="small">
            <Item.Media>
              <span class="flex size-4 shrink-0 items-center justify-center text-(--text-default)">
                <Spinner
                  v-if="stage.status === 'running'"
                  class="w-full"
                />
                <i
                  v-else
                  :class="['text-body-md leading-none', ICONS[stage.status]]"
                  aria-hidden="true"
                />
              </span>
            </Item.Media>
            <Item.Content>
              <Item.Title>{{ stage.label }}</Item.Title>
              <Item.Description v-if="stage.detail">
                <span :class="stage.status === 'failed' ? 'text-(--text-danger)' : undefined">{{
                  stage.detail
                }}</span>
              </Item.Description>
            </Item.Content>
            <Item.Actions>
              <span class="text-body-sm text-(--text-muted)">{{ STATUS_TEXT[stage.status] }}</span>
            </Item.Actions>
          </Item>
        </li>
      </ol>
      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announcement }}
      </p>
    </template>
  </Card>
</template>
