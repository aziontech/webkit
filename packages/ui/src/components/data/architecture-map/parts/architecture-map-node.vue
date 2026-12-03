<script setup lang="ts">
  import { computed, onBeforeUnmount } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Tag from '../../../content/tag/tag.vue'
  import { useArchitectureMapContext } from '../composables/use-architecture-map-context'
  import { TYPE_ICONS } from '../lib/type-icons'
  import type { ArchitectureMapNode } from '../types'

  defineOptions({ name: 'ArchitectureMapNode' })

  const props = defineProps<{
    /** The node to draw. */
    node: ArchitectureMapNode
    /** The node is an Azion product: its icon sits on an orange tile. */
    azion: boolean
  }>()

  const { t } = useTranslate({ architectureMap: en.architectureMap })
  const map = useArchitectureMapContext()

  const selected = computed(() => map.selectedKey.value === props.node.id)
  const icon = computed(() => props.node.icon || (props.node.type && TYPE_ICONS[props.node.type]))
  const targets = computed(() => map.targetsOf(props.node.id))

  onBeforeUnmount(() => map.preview(null))

  const NodeActions = (): unknown => map.renderActions()?.(props.node)

  const WRAPPER_CLASS =
    'relative z-1 flex w-full items-start rounded-(--shape-card) border border-solid border-(--border-default) bg-(--bg-surface) shadow-(--shadow-xs) ' +
    'transition-[border-color,opacity] duration-fast-02 ease-productive-entrance motion-reduce:transition-none hover:border-(--border-strong) ' +
    'data-[severity=danger]:border-(--danger-mark) data-[severity=warning]:border-(--warning-mark) data-[selected]:outline-2 ' +
    'data-[selected]:outline-offset-2 data-[selected]:outline-(--accent) data-[faded]:opacity-50 focus-within:opacity-100 ' +
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:w-(--size-48) group-data-[layout=graph]/architecture-map:w-(--size-48)'

  const NODE_CLASS =
    'flex min-w-0 flex-1 cursor-pointer items-start gap-(--spacing-xs) rounded-(--shape-card) p-(--spacing-sm) text-start outline-none ' +
    'focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset'

  const TARGETS_CLASS =
    'text-body-xs text-(--text-muted) @xl/architecture-map:group-data-[layout=auto]/architecture-map:sr-only ' +
    'group-data-[layout=graph]/architecture-map:sr-only'
</script>

<template>
  <div
    :data-map-id="node.id"
    data-slot="architecture-map-node"
    :data-severity="node.severity"
    :data-selected="selected || null"
    :data-faded="map.isFaded(node.id) || null"
    :data-testid="`${map.testId.value}__node`"
    :class="WRAPPER_CLASS"
  >
    <button
      type="button"
      :aria-pressed="selected"
      :data-severity="node.severity"
      :data-selected="selected || null"
      :class="NODE_CLASS"
      @click="map.select(node)"
      @pointerenter="map.preview(node.id)"
      @pointerleave="map.preview(null)"
    >
      <span
        v-if="icon && azion"
        data-slot="architecture-map-azion-tile"
        class="flex size-(--size-7) shrink-0 items-center justify-center rounded-(--shape-control) bg-(--primary) text-(--primary-foreground)"
      >
        <i
          :class="icon"
          class="text-label-md leading-none"
          aria-hidden="true"
        />
      </span>
      <i
        v-else-if="icon"
        :class="icon"
        class="shrink-0 text-heading-sm leading-none text-(--text-default)"
        aria-hidden="true"
      />
      <span class="flex min-w-0 flex-1 flex-col items-start gap-(--spacing-2xs)">
        <span class="flex w-full min-w-0 items-baseline gap-(--spacing-2xs)">
          <bdi class="min-w-0 text-label-sm wrap-break-word text-(--text-default)">{{
            node.title
          }}</bdi>
          <bdi
            v-if="node.count"
            class="ms-auto shrink-0 text-label-sm text-(--text-muted) tabular-nums"
            >{{ t('architectureMap.times', { count: node.count }) }}</bdi
          >
        </span>
        <bdi
          v-if="node.description"
          class="text-body-xs text-(--text-muted)"
          >{{ node.description }}</bdi
        >
        <Tag
          v-if="node.status"
          :label="node.status"
          :severity="node.severity ?? 'neutral'"
          size="small"
        />
        <span
          v-if="targets"
          :data-testid="`${map.testId.value}__targets`"
          :class="TARGETS_CLASS"
          >{{ targets }}</span
        >
      </span>
    </button>
    <span
      v-if="map.renderActions()"
      class="flex shrink-0 items-center pe-(--spacing-2xs) pt-(--spacing-2xs) empty:hidden"
    >
      <NodeActions />
    </span>
  </div>
</template>
