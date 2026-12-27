<script setup lang="ts">
  import type { FlowDiagramNodeData } from '@aziontech/ui/flow-diagram-root'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import { SERVICE_EDGES } from './detail-resource.resource-defaults'
  import type { UseTopologyStagingReturn } from './detail-resource.use-topology-staging'
  import ProductionChecklistCard from './detail-resource-production-checklist-card.vue'
  import ProductionChecklistDrawer from './detail-resource-production-checklist-drawer.vue'
  import type { ProductionStep } from './detail-resource-production-progress-tag.vue'
  import ServiceSummaryCard, {
    type ServiceSummary,
    type ServiceSummaryEmits
  } from './detail-resource-service-summary-card.vue'
  import TopologyPanel from './detail-resource-topology-panel.vue'

  /** A fixed node of the service topology; the policy, error page and origin slots come from the staging. */
  export type ServiceTopologyNode = 'domains' | 'service' | 'resource' | 'storage'

  export interface ServiceOverviewTabProps {
    /** The staged topology of the service. */
    staging: UseTopologyStagingReturn
    /** The service the summary card sums up. */
    service: ServiceSummary
    /** The fixed nodes of the topology, by key: domains, service, resource and storage; a key left out is not drawn. */
    nodes?: Partial<Record<ServiceTopologyNode, FlowDiagramNodeData>>
    /** The production checklist; left out or empty, its card is hidden. */
    steps?: ProductionStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceOverviewTabProps>(), {
    nodes: () => ({}),
    steps: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<ServiceSummaryEmits>()

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const detailOpen = ref(false)
  const expanded = ref<string[]>([])
  const topologyEl = ref<InstanceType<typeof TopologyPanel> | null>(null)

  const SLOTS = ['policy', 'errorPage', 'origin']

  const topologyNodes = computed(() =>
    [
      props.nodes.domains,
      props.nodes.service,
      props.staging.slotNode('policy'),
      props.nodes.resource,
      props.staging.slotNode('errorPage'),
      props.staging.slotNode('origin'),
      props.nodes.storage
    ].filter((node): node is FlowDiagramNodeData => node !== undefined)
  )
  const topologyEdges = computed(() => {
    const drawn = new Set(topologyNodes.value.map((node) => node.id))
    return SERVICE_EDGES.filter((edge) => drawn.has(edge.from) && drawn.has(edge.to))
  })

  const reveal = () => topologyEl.value?.reveal()

  const showStep = (event: MouseEvent, key: string) => {
    detailOpen.value = false
    if (key === 'domain') emit('add-domain', event)
    if (!SLOTS.includes(key)) return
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
          v-if="steps.length"
          :steps="steps"
          :labels="labels"
          @expand="detailOpen = true"
        />
        <TopologyPanel
          ref="topologyEl"
          v-model:open-keys="expanded"
          tag="div"
          class="flex scroll-mt-(--spacing-lg) flex-col gap-(--layout-group-gap)"
          :description="copy.serviceTopologyDescription"
          :nodes="topologyNodes"
          :edges="topologyEdges"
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
                @click="(event: MouseEvent) => emit('add-domain', event)"
              />
            </Tooltip>
          </template>
        </TopologyPanel>
      </section>
    </div>
    <ProductionChecklistDrawer
      v-model:open="detailOpen"
      :steps="steps"
      :labels="labels"
      @step="showStep"
    />
  </div>
</template>
