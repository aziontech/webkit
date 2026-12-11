<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import Subheader from '@aziontech/ui/subheader'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref } from 'vue'

  import type { UseTopologyStagingReturn } from '../blocks/resource-detail.use-topology-staging'
  import TopologyPanel from '../blocks/resource-detail-topology-panel.vue'
  import { workloadEdges, workloadNodes } from '../lib/workload-topology'
  import type { Workload } from '../lib/workloads'

  export interface WorkloadTopologyProps {
    /** The workload the topology describes. */
    workload: Workload
    /** The staged topology of the workload. */
    staging: UseTopologyStagingReturn
  }

  const props = defineProps<WorkloadTopologyProps>()

  const emit = defineEmits<{
    settings: [event: MouseEvent | KeyboardEvent]
  }>()

  const expanded = ref<string[]>([])

  const nodes = computed(() => workloadNodes(props.workload))

  const topologyNodes = computed(() => [
    nodes.value.domains,
    nodes.value.workload,
    props.staging.slotNode('firewall'),
    nodes.value.application,
    props.staging.slotNode('errorPage'),
    props.staging.slotNode('origin')
  ])
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      title="Deployment topology"
      description="What serves the workload's traffic, from its domains to the origin. Bind a firewall, an error page or an origin here; changes wait for the next deploy."
      size="small"
    />
    <div
      class="flex h-(--size-96) min-h-0 flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default)"
    >
      <TopologyPanel
        v-model:open-keys="expanded"
        tag="div"
        description=""
        :nodes="topologyNodes"
        :edges="workloadEdges"
        canvas
        :staged-count="staging.stagedCount.value"
        :staged-note="staging.stagedNote.value"
        @bind="staging.bind"
        @remove="staging.unbind"
        @create="staging.createTarget"
      >
        <template #node-actions="{ node }">
          <Tooltip
            v-if="node.id === 'domains'"
            content="Add domain"
          >
            <IconButton
              icon="az az-plus"
              variant="outline"
              size="small"
              aria-label="Add domain"
              @click="(event: MouseEvent) => emit('settings', event)"
            />
          </Tooltip>
        </template>
      </TopologyPanel>
    </div>
  </section>
</template>
