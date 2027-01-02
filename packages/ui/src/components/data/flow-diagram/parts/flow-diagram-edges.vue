<script setup lang="ts">
  import { computed } from 'vue'

  import type { MapPath } from '../lib/edge-route'

  defineOptions({ name: 'FlowDiagramEdges' })

  const props = defineProps<{
    /** The measured connections. */
    paths: MapPath[]
    /** Natural size of the map, before zoom. */
    size: { width: number; height: number }
    /** Whether a path is in focus, so the rest fades. */
    tracing: boolean
    /** Whether an entry is on the path in focus. */
    traced: (id: string) => boolean
    /** Draws the port squares where connectors meet the nodes. */
    showPorts: boolean
    /** Base data-testid of the diagram. */
    testId: string
  }>()

  const drawn = computed(() =>
    props.paths
      .map((path) => {
        const active = props.tracing && props.traced(path.from) && props.traced(path.to)
        return { ...path, active, faded: props.tracing && !active }
      })
      .sort((a, b) => Number(a.active) - Number(b.active))
  )
  const ports = computed(() => {
    if (!props.showPorts) return []
    const byKey = new Map(
      drawn.value.flatMap((path) => path.ends.map((end) => [end.key, { ...end, ...path, ...end }]))
    )
    return [...byKey.values()]
  })

  const EDGE_CLASS =
    'stroke-(--border-mark) transition-opacity duration-fast-02 motion-reduce:transition-none ' +
    'data-[severity=danger]:stroke-(--danger-mark) data-[severity=warning]:stroke-(--warning-mark) ' +
    'data-[severity=success]:stroke-(--success-mark) data-[severity=info]:stroke-(--info-mark) ' +
    'data-[active]:not-data-[severity]:stroke-(--accent) data-[active]:[stroke-width:2] data-[faded]:opacity-25'

  const PORT_CLASS =
    'pointer-events-none absolute z-2 size-(--size-2) -translate-1/2 rounded-(--radius-sm) bg-(--border-mark) ' +
    'data-[severity=danger]:bg-(--danger-mark) data-[severity=warning]:bg-(--warning-mark) ' +
    'data-[severity=success]:bg-(--success-mark) data-[severity=info]:bg-(--info-mark) ' +
    'data-[active]:not-data-[severity]:bg-(--accent) data-[faded]:opacity-25'

  const LABEL_CLASS =
    'group/edge-label pointer-events-none absolute z-2 flex -translate-1/2 items-center overflow-hidden rounded-(--shape-control) border border-solid border-(--border-default) ' +
    'bg-(--bg-canvas) text-body-xs whitespace-nowrap text-(--text-muted) tabular-nums data-[faded]:border-(--border-muted) ' +
    'not-data-[faded]:data-[severity=danger]:border-(--danger-border) not-data-[faded]:data-[severity=danger]:text-(--text-danger) ' +
    'not-data-[faded]:data-[severity=warning]:border-(--warning-border) not-data-[faded]:data-[severity=warning]:text-(--text-default)'

  const STEP_CLASS =
    'flex size-(--size-5) items-center justify-center bg-(--primary) text-label-sm text-(--primary-foreground) tabular-nums ' +
    'group-data-[faded]/edge-label:bg-(--bg-surface-raised) group-data-[faded]/edge-label:text-(--text-muted)'
</script>

<template>
  <svg
    v-if="drawn.length"
    :viewBox="`0 0 ${size.width} ${size.height}`"
    fill="none"
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 size-full overflow-visible"
  >
    <path
      v-for="path in drawn"
      :key="path.key"
      :d="path.d"
      :data-severity="path.severity"
      :data-active="path.active || null"
      :data-faded="path.faded || null"
      :stroke-dasharray="path.dashed ? '4 4' : undefined"
      :data-testid="`${testId}__edge`"
      :class="EDGE_CLASS"
    />
  </svg>
  <span
    v-for="port in ports"
    :key="port.key"
    aria-hidden="true"
    data-slot="flow-diagram-port"
    :data-severity="port.severity"
    :data-active="port.active || null"
    :data-faded="port.faded || null"
    :style="{ left: `${port.x}px`, top: `${port.y}px` }"
    :class="PORT_CLASS"
  />
  <template
    v-for="path in drawn"
    :key="`${path.key}:label`"
  >
    <span
      v-if="path.label || path.step"
      aria-hidden="true"
      :data-severity="path.severity"
      :data-faded="path.faded || null"
      :data-testid="`${testId}__edge-label`"
      :style="{ left: `${path.x}px`, top: `${path.y}px` }"
      :class="LABEL_CLASS"
    >
      <span
        v-if="path.step"
        :class="STEP_CLASS"
        ><bdi>{{ path.step }}</bdi></span
      >
      <bdi
        v-if="path.label"
        class="px-(--spacing-2xs)"
        >{{ path.label }}</bdi
      >
    </span>
  </template>
</template>
