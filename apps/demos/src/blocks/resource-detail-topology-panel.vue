<script setup lang="ts">
  import FlowDiagramBind from '@aziontech/ui/flow-diagram-bind'
  import type {
    FlowDiagramEdgeData,
    FlowDiagramNodeData,
    FlowDiagramOrientation
  } from '@aziontech/ui/flow-diagram-root'
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, onMounted, onScopeDispose, ref } from 'vue'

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
    /** Draws the diagram as an immersive dotted canvas that fills its container, with its controls and the staged note floating over it. */
    canvas?: boolean
  }

  withDefaults(defineProps<TopologyPanelProps>(), {
    tag: 'section',
    canvas: false
  })

  const openKeys = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    bind: [key: string, value: string]
    remove: [key: string]
    create: [key: string]
  }>()

  defineSlots<{
    'node-actions'?(props: { node: FlowDiagramNodeData }): unknown
  }>()

  const panelEl = ref<HTMLElement | null>(null)

  const wide = ref(false)
  let media: MediaQueryList | null = null
  const onMediaChange = () => {
    wide.value = Boolean(media?.matches)
  }
  onMounted(() => {
    media = globalThis.matchMedia?.('(min-width: 64rem)') ?? null
    onMediaChange()
    media?.addEventListener('change', onMediaChange)
  })
  onScopeDispose(() => media?.removeEventListener('change', onMediaChange))
  const orientation = computed<FlowDiagramOrientation>(() =>
    wide.value ? 'horizontal' : 'responsive'
  )

  defineExpose({
    /** Scrolls the panel into view. */
    reveal: () => panelEl.value?.scrollIntoView({ block: 'start' })
  })
</script>

<template>
  <component
    :is="tag"
    ref="panelEl"
    :data-canvas="canvas || null"
    class="data-canvas:flex data-canvas:min-h-0 data-canvas:flex-1 data-canvas:flex-col"
  >
    <div
      v-if="canvas"
      class="relative flex min-h-(--size-96) flex-1 flex-col bg-(--bg-canvas) bg-[radial-gradient(var(--border-default)_1px,transparent_1px)] bg-size-[var(--spacing-md)_var(--spacing-md)]"
    >
      <h2 class="sr-only">Deployment topology</h2>
      <FlowDiagram
        v-model:open-keys="openKeys"
        :nodes="nodes"
        :edges="edges"
        :orientation="orientation"
        show-controls
        movable
        aria-label="Deployment topology"
        class="min-h-0 flex-1"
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
            @remove="() => emit('remove', node.id)"
            @create="() => emit('create', node.id)"
          />
        </template>
      </FlowDiagram>
      <p
        v-if="stagedNote || stagedCount"
        role="status"
        class="absolute end-(--spacing-sm) top-(--spacing-sm) z-1 m-0 max-w-[min(var(--container-sm),calc(100%-var(--spacing-xl)))] rounded-(--shape-control) border border-solid border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-2xs) text-body-sm text-(--text-muted) shadow-(--shadow-sm)"
      >
        {{ stagedCount ? `${stagedNote} ${stagedCount} staged. Deploy to apply.` : stagedNote }}
      </p>
    </div>
    <template v-else>
      <Subheader
        title="Deployment topology"
        :description="description"
        size="small"
      />
      <div class="rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised)">
        <FlowDiagram
          v-model:open-keys="openKeys"
          :nodes="nodes"
          :edges="edges"
          :orientation="orientation"
          aria-label="Deployment topology"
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
              @remove="() => emit('remove', node.id)"
              @create="() => emit('create', node.id)"
            />
          </template>
        </FlowDiagram>
      </div>
      <p
        role="status"
        class="m-0 text-body-sm text-(--text-muted)"
      >
        {{ stagedCount ? `${stagedNote} ${stagedCount} staged. Deploy to apply.` : stagedNote }}
      </p>
    </template>
  </component>
</template>
