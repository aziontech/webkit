<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'
  import { productionSteps, serviceEdges, serviceTargets, serviceTopology } from './resource-detail.sample'
  import type { UseTopologyStagingReturn } from './resource-detail.use-topology-staging'
  import ProductionChecklistCard from './resource-detail-production-checklist-card.vue'
  import ProductionChecklistDrawer from './resource-detail-production-checklist-drawer.vue'
  import ServiceSummaryCard, { type ServiceSummary } from './resource-detail-service-summary-card.vue'
  import TopologyPanel from './resource-detail-topology-panel.vue'

  export interface ServiceOverviewTabProps {
    /** The staged topology of the service. */
    staging: UseTopologyStagingReturn
    /** The service the summary card sums up; left out, the sample. */
    service?: ServiceSummary
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceOverviewTabProps>(), {
    service: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** An item of the service actions menu was picked. */
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** Add custom domain was pressed. */
    'add-domain': [event: MouseEvent]
    /** Add environment was picked in the environment menu. */
    'add-environment': [event: MouseEvent | KeyboardEvent]
  }>()

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const detailOpen = ref(false)
  const expanded = ref<string[]>([])
  const topologyEl = ref<InstanceType<typeof TopologyPanel> | null>(null)

  const topologyNodes = computed(() => [
    serviceTopology.domains,
    serviceTopology.service,
    props.staging.slotNode('policy'),
    serviceTopology.resource,
    props.staging.slotNode('errorPage'),
    props.staging.slotNode('origin'),
    serviceTopology.storage
  ])

  const reveal = () => topologyEl.value?.reveal()

  const showStep = (_event: MouseEvent, key: string) => {
    detailOpen.value = false
    if (!(key in serviceTargets)) return
    if (!expanded.value.includes(key)) expanded.value = [...expanded.value, key]
    reveal()
  }

  defineExpose({
    /** Scrolls the topology into view. */
    reveal
  })
</script>

<template>
  <div>
    <div class="layout-column layout-boundary flex min-w-0 flex-col">
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <ServiceSummaryCard
          v-model:environment="environment"
          :service="service"
          :labels="labels"
          @select="(event, value) => emit('select', event, value)"
          @add-domain="(event) => emit('add-domain', event)"
          @add-environment="(event) => emit('add-environment', event)"
        />
        <ProductionChecklistCard
          :steps="productionSteps"
          :labels="labels"
          @expand="detailOpen = true"
        />
        <ProductionChecklistDrawer
          v-model:open="detailOpen"
          :steps="productionSteps"
          :labels="labels"
          @step="showStep"
        />
        <TopologyPanel
          ref="topologyEl"
          v-model:open-keys="expanded"
          tag="div"
          class="flex scroll-mt-(--spacing-lg) flex-col gap-(--layout-group-gap)"
          :description="copy.serviceTopologyDescription"
          :nodes="topologyNodes"
          :edges="serviceEdges"
          :staged-count="staging.stagedCount.value"
          :staged-note="staging.stagedNote.value"
          :labels="labels"
          @bind="staging.bind"
          @remove="staging.unbind"
          @create="staging.createTarget"
        >
          <template #node-actions="{ node }">
            <Tooltip
              v-if="node.id === 'domains'"
              :content="copy.addDomain"
            >
              <IconButton
                icon="az az-plus"
                variant="outline"
                size="small"
                :aria-label="copy.addDomain"
                href="/domains/create"
              />
            </Tooltip>
          </template>
        </TopologyPanel>
      </section>
    </div>
  </div>
</template>
