<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Spinner from '@aziontech/ui/spinner'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, watch } from 'vue'

  import type { CreateWizardStage, CreateWizardStageStatus } from './create-wizard.types'
  import { WIZARD_COPY, type WizardCopy } from './create-wizard.wizard-copy'

  export interface PipelineStepProps {
    /** The stages, in the order they run. */
    stages: CreateWizardStage[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<PipelineStepProps>(), { labels: () => ({}) })

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))

  const statusText = (status: CreateWizardStageStatus) =>
    ({
      pending: copy.value.stagePending,
      running: copy.value.stageRunning,
      success: copy.value.stageSuccess,
      error: copy.value.stageError
    })[status]

  const current = computed(
    () =>
      props.stages.find((stage) => stage.status === 'error') ??
      props.stages.find((stage) => stage.status === 'running')
  )
  const doneCount = computed(
    () => props.stages.filter((stage) => stage.status === 'success').length
  )
  const announcement = computed(() =>
    current.value
      ? copy.value.stageAnnouncement(current.value.label, statusText(current.value.status))
      : copy.value.stagesDone(doneCount.value, props.stages.length)
  )

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(announcement, (message) => announce(message))
</script>

<template>
  <Card :padded="false">
    <template #default>
      <ol
        class="flex flex-col"
        :aria-label="copy.pipeline"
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
                  v-else-if="stage.status === 'success'"
                  class="az az-circle-check text-body-md text-(--success-mark)"
                  aria-hidden="true"
                />
                <i
                  v-else-if="stage.status === 'error'"
                  class="az az-circle-x text-body-md text-(--danger-mark)"
                  aria-hidden="true"
                />
                <i
                  v-else
                  class="az az-circle text-body-md text-(--text-muted)"
                  aria-hidden="true"
                />
              </span>
            </Item.Media>
            <Item.Content>
              <Item.Title>{{ stage.label }}</Item.Title>
              <Item.Description v-if="stage.detail">
                <span class="in-data-[status=error]:text-(--text-danger)">{{ stage.detail }}</span>
              </Item.Description>
            </Item.Content>
            <Item.Actions>
              <span class="text-body-sm text-(--text-muted)">{{ statusText(stage.status) }}</span>
            </Item.Actions>
          </Item>
        </li>
      </ol>
    </template>
  </Card>
</template>
