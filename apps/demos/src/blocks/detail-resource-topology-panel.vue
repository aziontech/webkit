<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FlowDiagramBind from '@aziontech/ui/flow-diagram-bind'
  import type {
    FlowDiagramEdgeData,
    FlowDiagramNodeData,
    FlowDiagramOrientation
  } from '@aziontech/ui/flow-diagram-root'
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import Subheader from '@aziontech/ui/subheader'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { computed, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface TopologyPanelProps {
    /** The element the panel renders as. */
    tag?: 'section' | 'div'
    /** What the topology shows and what can change in it. */
    description: string
    /** The nodes of the diagram. */
    nodes: FlowDiagramNodeData[]
    /** The connectors of the diagram. */
    edges: FlowDiagramEdgeData[]
    /** How many changes wait for the next deploy. */
    stagedCount: number
    /** The last thing that was staged. */
    stagedNote: string
    /** The remove request is in flight, for an app that removes at once: the dialog stays open and Remove spins; when it ends with no `removeError`, the dialog closes. */
    removing?: boolean
    /** Why the remove was refused, shown in the dialog, which stays open for another try. */
    removeError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<TopologyPanelProps>(), {
    tag: 'section',
    removing: false,
    removeError: '',
    labels: () => ({})
  })

  const openKeys = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    bind: [key: string, value: string]
    /** The remove was confirmed in its dialog, or a pick that was only staged was dropped. */
    remove: [key: string]
    create: [key: string]
  }>()

  defineSlots<{
    'node-actions'?(props: { node: FlowDiagramNodeData }): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const panelEl = ref<HTMLElement | null>(null)

  const wide = useMediaQuery('(min-width: 64rem)')
  const orientation = computed<FlowDiagramOrientation>(() =>
    wide.value ? 'horizontal' : 'responsive'
  )

  const removeOpen = ref(false)
  const removeFailure = ref('')
  const target = ref<FlowDiagramNodeData | null>(null)
  const targetGone = computed(
    () =>
      target.value !== null &&
      !props.nodes.some(
        (node) => node.id === target.value?.id && node.boundValue === target.value.boundValue
      )
  )

  const askRemoval = (node: FlowDiagramNodeData) => {
    if (node.dashed) return emit('remove', node.id)
    target.value = node
    removeFailure.value = ''
    removeOpen.value = true
  }
  const remove = () => {
    if (target.value && !props.removing) emit('remove', target.value.id)
  }
  watch([() => props.removing, () => props.removeError], ([busy, message], [wasBusy]) => {
    removeFailure.value = busy || !removeOpen.value ? '' : message
    if (wasBusy && !busy && !message) removeOpen.value = false
  })
  watch(targetGone, (gone) => {
    if (gone) removeOpen.value = false
  })

  defineExpose({
    /** Scrolls the panel into view. */
    reveal: () => panelEl.value?.scrollIntoView({ block: 'start' })
  })
</script>

<template>
  <component
    :is="tag"
    ref="panelEl"
  >
    <Subheader
      :title="copy.topologyTitle"
      :description="description"
    />
    <div class="rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised)">
      <FlowDiagram
        v-model:open-keys="openKeys"
        :nodes="nodes"
        :edges="edges"
        :orientation="orientation"
        :aria-label="copy.topologyTitle"
      >
        <template #actions="{ node }">
          <slot
            name="node-actions"
            :node="node"
          />
          <FlowDiagramBind
            v-if="node.bindable"
            :label="node.eyebrow"
            :options="node.bindOptions"
            :value="node.boundValue"
            :removable="node.removable"
            @bind="(_event, value) => emit('bind', node.id, value)"
            @remove="askRemoval(node)"
            @create="() => emit('create', node.id)"
          />
        </template>
      </FlowDiagram>
    </div>
    <p
      role="status"
      class="m-0 text-body-sm text-(--text-muted)"
    >
      {{ stagedCount ? copy.topologyStaged(stagedNote, stagedCount) : stagedNote }}
    </p>
    <ConfirmDialog
      v-model:open="removeOpen"
      :title="copy.removeBindingTitle(target?.eyebrow ?? '')"
      :description="copy.removeBindingDescription(target?.title ?? '')"
      :confirm-label="copy.removeBinding"
      :loading="removing"
      @confirm="remove"
    >
      <template
        v-if="removeFailure"
        #default
      >
        <Alert
          severity="danger"
          :label="removeFailure"
        />
      </template>
    </ConfirmDialog>
  </component>
</template>
