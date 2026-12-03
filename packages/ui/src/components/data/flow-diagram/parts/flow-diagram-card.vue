<script setup lang="ts">
  import { computed, onBeforeUnmount, useId } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { safeHref } from '../../../../utils/safe-href'
  import CopyButton from '../../../action/copy-button/copy-button.vue'
  import Tag from '../../../content/tag/tag.vue'
  import StatusIndicator from '../../../feedback/status-indicator/status-indicator.vue'
  import { useFlowDiagramMapContext } from '../composables/use-flow-diagram-map-context'
  import FlowDiagramDescription from '../flow-diagram-description/flow-diagram-description.vue'
  import FlowDiagramFooter from '../flow-diagram-footer/flow-diagram-footer.vue'
  import FlowDiagramItem from '../flow-diagram-item/flow-diagram-item.vue'
  import { TYPE_ICONS } from '../lib/type-icons'
  import type { FlowDiagramNodeData } from '../types'

  defineOptions({ name: 'FlowDiagramCard' })

  const props = defineProps<{
    /** The node to draw. */
    node: FlowDiagramNodeData
    /** The node sits in an Azion group: its icon sits on an orange tile. */
    azion: boolean
  }>()

  const { t } = useTranslate({ flowDiagram: en.flowDiagram })
  const map = useFlowDiagramMapContext()
  const uid = useId()
  const bodyId = `${uid}-details`

  const testId = computed(() => map.testId.value)
  const selected = computed(() => map.selectedKey.value === props.node.id)
  const open = computed(() => map.isOpen(props.node.id))
  const faded = computed(() => map.isFaded(props.node.id))
  const icon = computed(
    () => props.node.icon || (props.node.type ? TYPE_ICONS[props.node.type] : '')
  )
  const unbound = computed(() => Boolean(props.node.bindable) && !props.node.title)
  const status = computed(
    () => props.node.status || (unbound.value ? t('flowDiagram.notBound') : '')
  )
  const href = computed(() => (unbound.value ? null : safeHref(props.node.href ?? '')))
  const collapsible = computed(
    () => Boolean(props.node.message) || Boolean(props.node.fields?.length)
  )
  const kind = computed(() => props.node.eyebrow ?? '')
  const targets = computed(() => map.targetsOf(props.node.id))
  const actionable = computed(() => Boolean(map.renderActions()))
  const header = computed(() => Boolean(icon.value || props.node.eyebrow || status.value))

  onBeforeUnmount(() => map.preview(null))

  const NodeActions = (): unknown => map.renderActions()?.(props.node)

  const WRAPPER_CLASS =
    'relative z-1 flex w-full flex-col rounded-(--shape-card) border border-solid border-(--border-default) bg-(--bg-surface-raised) shadow-(--shadow-xs) ' +
    'transition-[border-color,opacity] duration-fast-02 ease-productive-entrance motion-reduce:transition-none hover:border-(--border-strong) ' +
    'data-[severity=danger]:border-(--danger-mark) data-[severity=warning]:border-(--warning-mark) data-[dashed]:border-dashed ' +
    'data-[selected]:outline-2 data-[selected]:outline-offset-2 data-[selected]:outline-(--accent) ' +
    'group/node data-[faded]:border-(--border-muted) data-[faded]:shadow-none data-[faded]:[&_i]:opacity-50 data-[disabled]:opacity-50 ' +
    'group-data-[row]/flow-diagram:w-(--size-56) group-data-[uniform]/flow-diagram:h-full'

  const TITLE_CLASS =
    'inline-flex min-h-6 min-w-0 items-center pointer-coarse:min-h-11 rounded-(--shape-control) text-start text-label-md wrap-break-word text-(--text-default) outline-none group-data-[faded]/node:text-(--text-muted) ' +
    'focus-visible:ring-2 focus-visible:ring-(--ring-color)'

  const SELECT_CLASS = `${TITLE_CLASS} cursor-pointer hover:underline underline-offset-2`

  const TARGETS_CLASS =
    'border-t border-solid border-(--border-muted) px-(--spacing-md) py-(--spacing-xs) text-body-xs text-(--text-muted) ' +
    'group-data-[row]/flow-diagram:sr-only'

  const NODE_TOGGLE_CLASS =
    'group/toggle flex w-full items-center gap-(--spacing-2xs) rounded-b-(--shape-card) border-t border-solid border-(--border-muted) px-(--spacing-md) py-(--spacing-xs) text-start ' +
    'text-label-sm text-(--text-muted) outline-none transition-colors duration-moderate-01 ease-productive-entrance ' +
    'hover:bg-(--bg-hover) hover:text-(--text-default) focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset ' +
    'data-[state=open]:rounded-b-none ' +
    'motion-reduce:transition-none'

  const TOGGLE_CHEVRON_CLASS =
    'az az-chevron-down ms-auto shrink-0 text-body-xs transition-[rotate] duration-moderate-01 ease-productive-entrance ' +
    'group-data-[state=open]/toggle:rotate-180 ' +
    'motion-reduce:transition-none'

  const FIELD_LINK_CLASS =
    'min-w-0 truncate rounded-(--shape-control) text-body-xs text-(--text-default) underline-offset-2 outline-none ' +
    'hover:underline focus-visible:ring-2 focus-visible:ring-(--ring-color)'
</script>

<template>
  <div
    :data-map-id="node.id"
    data-slot="flow-diagram-node"
    :data-node-key="node.id"
    :data-severity="node.severity"
    :data-selected="selected || null"
    :data-faded="faded || null"
    :data-disabled="node.disabled || null"
    :data-dashed="node.dashed || unbound || null"
    :data-state="collapsible ? (open ? 'open' : 'closed') : undefined"
    :aria-disabled="node.disabled || undefined"
    :data-testid="`${testId}__node`"
    :class="WRAPPER_CLASS"
    @pointerenter="map.preview(node.id)"
    @pointerleave="map.preview(null)"
  >
    <div data-slot="flow-diagram-anchor">
      <div
        v-if="header"
        data-slot="flow-diagram-header"
        class="flex min-h-8 min-w-0 items-center gap-(--spacing-xs) px-(--spacing-md) pt-(--spacing-sm)"
      >
        <span
          v-if="icon && azion"
          data-slot="flow-diagram-azion-tile"
          class="flex size-(--size-6) shrink-0 items-center justify-center rounded-(--shape-control) bg-(--primary) text-(--primary-foreground)"
        >
          <i
            :class="icon"
            class="text-label-sm leading-none"
            aria-hidden="true"
          />
        </span>
        <i
          v-else-if="icon"
          :class="icon"
          class="shrink-0 text-label-md leading-none text-(--text-muted)"
          aria-hidden="true"
        />
        <span
          v-if="node.eyebrow"
          class="min-w-0 truncate text-label-sm text-(--text-muted)"
          >{{ node.eyebrow }}</span
        >
        <StatusIndicator
          v-if="status"
          :severity="node.severity ?? 'neutral'"
          :label="status"
          :data-testid="`${testId}__status`"
          class="ms-auto shrink-0"
        />
      </div>
      <div
        data-slot="flow-diagram-title"
        class="flex min-h-11 min-w-0 items-center gap-(--spacing-xs) px-(--spacing-md) pt-(--spacing-2xs) pb-(--spacing-sm) first:pt-(--spacing-sm)"
      >
        <span
          v-if="unbound"
          aria-hidden="true"
          class="text-(--text-muted)"
          >—</span
        >
        <a
          v-else-if="href"
          :href="href"
          :data-testid="`${testId}__link`"
          :class="`${TITLE_CLASS} group/link inline-flex items-center gap-(--spacing-2xs)`"
        >
          <bdi class="min-w-0 underline-offset-2 group-hover/link:underline">{{ node.title }}</bdi>
          <i
            class="az az-external-link shrink-0 text-body-xs leading-none"
            aria-hidden="true"
          />
        </a>
        <button
          v-else
          type="button"
          :aria-pressed="selected"
          :data-testid="`${testId}__select`"
          :class="SELECT_CLASS"
          @click="map.select(node)"
        >
          <bdi>{{ node.title }}</bdi>
        </button>
        <bdi
          v-if="node.count"
          class="shrink-0 text-label-sm text-(--text-muted) tabular-nums"
          >{{ t('flowDiagram.times', { count: node.count }) }}</bdi
        >
        <Tag
          v-if="node.badge"
          :label="node.badge"
          variant="primary"
          size="small"
          :data-testid="`${testId}__badge`"
          class="shrink-0"
        />
        <span
          v-if="actionable"
          data-slot="flow-diagram-title-actions"
          :data-testid="`${testId}__actions`"
          class="ms-auto flex shrink-0 items-center gap-(--spacing-2xs) empty:hidden"
        >
          <NodeActions />
        </span>
      </div>
    </div>
    <FlowDiagramDescription v-if="node.description">{{ node.description }}</FlowDiagramDescription>
    <FlowDiagramFooter v-if="node.metrics?.length">
      <FlowDiagramItem
        v-for="metric in node.metrics"
        :key="metric.label"
        :label="metric.label"
        >{{ metric.value }}</FlowDiagramItem
      >
    </FlowDiagramFooter>
    <span
      v-if="targets"
      :data-testid="`${testId}__targets`"
      :class="TARGETS_CLASS"
      >{{ targets }}</span
    >
    <template v-if="collapsible">
      <button
        type="button"
        :aria-expanded="open"
        :aria-controls="bodyId"
        :data-state="open ? 'open' : 'closed'"
        :data-testid="`${testId}__node-toggle`"
        :class="NODE_TOGGLE_CLASS"
        @click="map.toggle(node.id)"
      >
        <span class="sr-only">{{ node.title || kind }}</span>
        {{ t('flowDiagram.details') }}
        <i
          :class="TOGGLE_CHEVRON_CLASS"
          aria-hidden="true"
        />
      </button>
      <div
        :id="bodyId"
        :inert="!open || undefined"
        :data-state="open ? 'open' : 'closed'"
        :data-testid="`${testId}__node-details`"
        class="grid grid-rows-[0fr] transition-[grid-template-rows] duration-moderate-01 ease-productive-entrance data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
      >
        <div class="overflow-hidden">
          <div
            class="flex flex-col gap-(--spacing-sm) border-t border-solid border-(--border-muted) p-(--spacing-md)"
          >
            <p
              v-if="node.message"
              class="m-0 text-body-xs text-(--text-muted)"
            >
              {{ node.message }}
            </p>
            <div
              v-for="field in node.fields ?? []"
              :key="field.label"
              class="flex flex-col gap-(--spacing-2xs)"
            >
              <span class="text-label-sm text-(--text-muted)">{{ field.label }}</span>
              <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                <a
                  v-if="field.href"
                  :href="safeHref(field.href) ?? undefined"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="auto"
                  :class="FIELD_LINK_CLASS"
                  >{{ field.value }}</a
                >
                <span
                  v-else
                  dir="auto"
                  class="min-w-0 truncate text-body-xs text-(--text-default)"
                  >{{ field.value }}</span
                >
                <CopyButton
                  v-if="field.copyable"
                  variant="outline"
                  :value="field.value"
                  :aria-label="t('flowDiagram.copy', { field: `${kind} ${field.label}` })"
                  size="small"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
