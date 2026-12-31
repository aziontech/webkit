<script setup lang="ts">
  import { computed, ref, useId } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { safeHref } from '../../../../utils/safe-href'
  import CopyButton from '../../../action/copy-button/copy-button.vue'
  import CopyText from '../../../content/copy-text/copy-text.vue'
  import Tag from '../../../content/tag/tag.vue'
  import StatusIndicator from '../../../feedback/status-indicator/status-indicator.vue'
  import { useFlowDiagramMapContext } from '../composables/use-flow-diagram-map-context'
  import { useFlowDiagramNodeMove } from '../composables/use-flow-diagram-node-move'
  import FlowDiagramDescription from '../flow-diagram-description/flow-diagram-description.vue'
  import FlowDiagramFooter from '../flow-diagram-footer/flow-diagram-footer.vue'
  import FlowDiagramItem from '../flow-diagram-item/flow-diagram-item.vue'
  import { TYPE_ICONS } from '../lib/type-icons'
  import type { FlowDiagramNodeData } from '../types'
  import FlowDiagramMoveButton from './flow-diagram-move-button.vue'

  defineOptions({ name: 'FlowDiagramCard' })

  const props = defineProps<{
    /** The node to draw. */
    node: FlowDiagramNodeData
    /** The node sits in an Azion group: its icon sits on an orange tile. */
    azion: boolean
  }>()

  const { t } = useTranslate({ flowDiagram: en.flowDiagram, common: en.common })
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
  const copyLabelOf = (label: string): string =>
    t('flowDiagram.copy', { field: `${kind.value} ${label}` })
  const targets = computed(() => map.targetsOf(props.node.id))
  const actionable = computed(() => Boolean(map.renderActions()))
  const label = computed(() => (props.node.title || unbound.value ? kind.value : ''))
  const header = computed(() => Boolean(icon.value || label.value || status.value))

  const movable = computed(() => map.movable.value)
  const offset = computed(() => map.offsetOf(props.node.id))
  const offsetStyle = computed(() =>
    offset.value ? { translate: `${offset.value.x}px ${offset.value.y}px` } : undefined
  )
  const name = computed(() => props.node.title || kind.value || props.node.id)
  const { moving, onPointerdown, onPointermove, onPointerup, onKeydown, step } =
    useFlowDiagramNodeMove(() => props.node.id, map)

  const SELECT_BLOCKERS =
    'a, button, input, select, textarea, [role="menuitem"], [data-slot="flow-diagram-title-actions"], [data-slot="flow-diagram-move"]'
  const CLICK_SLOP = 4
  let pressedAt: { x: number; y: number } | null = null

  const onCardPointerdown = (event: PointerEvent): void => {
    pressedAt = event.button === 0 ? { x: event.clientX, y: event.clientY } : null
    onPointerdown(event)
  }

  const onCardPointerup = (event: PointerEvent): void => {
    const from = pressedAt
    pressedAt = null
    onPointerup(event)
    if (!from || selected.value || props.node.disabled) return
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) >= CLICK_SLOP) return
    const target = event.target
    if (!(target instanceof Element) || target.closest(SELECT_BLOCKERS)) return
    map.select(props.node)
  }

  const onCardPointercancel = (event: PointerEvent): void => {
    pressedAt = null
    onPointerup(event)
  }

  const labelCut = ref(false)
  const onLabelEnter = ({ currentTarget: el }: PointerEvent): void => {
    labelCut.value = el instanceof HTMLElement && el.scrollWidth > el.clientWidth
  }

  const NodeActions = (): unknown => map.renderActions()?.(props.node)

  const WRAPPER_CLASS =
    'relative z-1 flex w-full flex-col rounded-(--shape-card) border border-solid border-(--border-default) bg-(--bg-surface-raised) shadow-(--shadow-xs) ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none hover:border-(--border-strong) not-data-[movable]:not-data-[disabled]:cursor-pointer ' +
    'data-[severity=danger]:border-(--danger-mark) data-[severity=warning]:border-(--warning-mark) data-[dashed]:border-dashed ' +
    'data-[selected]:outline-2 data-[selected]:outline-offset-2 data-[selected]:outline-(--accent) ' +
    'group/node data-[faded]:border-(--border-muted) data-[faded]:shadow-none data-[faded]:[&_i]:opacity-50 data-[disabled]:cursor-not-allowed ' +
    'data-[disabled]:opacity-50 data-[disabled]:hover:border-(--border-default) ' +
    'group-data-[row]/flow-diagram:w-(--size-56) group-data-[uniform]/flow-diagram:group-data-[row]/flow-diagram:w-(--size-60) group-data-[uniform]/flow-diagram:h-full ' +
    'focus-within:z-3 data-[selected]:z-3 has-[[data-pending]]:z-3 data-[movable]:cursor-grab data-[moving]:z-4 data-[moving]:cursor-grabbing ' +
    'data-[moving]:select-none data-[moving]:shadow-(--shadow-md)'

  const ACTIONS_CLASS =
    'absolute end-(--spacing-sm) top-0 z-1 flex -translate-y-3/4 items-stretch overflow-hidden rounded-(--shape-control) border border-solid ' +
    'border-(--border-default) bg-(--bg-surface-raised) shadow-(--shadow-sm) empty:hidden [&>:first-child]:-ms-px ' +
    'pointer-events-none opacity-0 transition-opacity duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'group-data-[selected]/node:pointer-events-auto group-data-[selected]/node:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 ' +
    'has-[[data-pending]]:pointer-events-auto has-[[data-pending]]:opacity-100 ' +
    '[&_[data-slot=flow-diagram-bind]]:gap-0 ' +
    '[&_[data-slot=icon-button]]:rounded-none! [&_[data-slot=icon-button]]:border-0! [&_[data-slot=icon-button]]:border-s! ' +
    '[&_[data-slot=icon-button]]:border-solid! [&_[data-slot=icon-button]]:border-(--border-default)! ' +
    '[&_[data-slot=icon-button][data-variant=outline]]:bg-transparent! [&_[data-slot=icon-button][data-variant=ghost]]:bg-transparent! ' +
    '[&_[data-slot=icon-button]]:focus-visible:ring-inset [&_[data-slot=icon-button]]:focus-visible:ring-offset-0'

  const ICON_TILE_CLASS =
    'flex size-(--size-6) shrink-0 items-center justify-center rounded-(--shape-control) border border-solid border-(--border-default) ' +
    'bg-(--bg-surface) group-data-[faded]/node:border-(--border-muted)'

  const TITLE_CLASS =
    'relative inline-flex min-h-6 min-w-6 items-center pointer-coarse:min-h-11 rounded-(--shape-control) text-start text-label-md wrap-break-word ' +
    'text-(--text-default) outline-none group-data-[faded]/node:text-(--text-muted) ' +
    "before:absolute before:content-[''] before:inset-[min(0rem,calc(50%-12px/var(--flow-diagram-tap-zoom,1)))] " +
    'pointer-coarse:before:inset-[min(0rem,calc(50%-22px/var(--flow-diagram-tap-zoom,1)))] focus-ring'

  const SELECT_CLASS = `${TITLE_CLASS} cursor-pointer hover:underline underline-offset-2`

  const TARGETS_CLASS =
    'border-t border-solid border-(--border-muted) px-(--spacing-md) py-(--spacing-xs) text-body-xs text-(--text-muted) ' +
    'group-data-[row]/flow-diagram:sr-only'

  const NODE_TOGGLE_CLASS =
    'group/toggle relative flex w-full items-center pointer-coarse:min-h-11 gap-(--spacing-2xs) rounded-b-(--shape-card) ' +
    'border-t border-solid border-(--border-muted) px-(--spacing-md) py-(--spacing-xs) text-start ' +
    'text-label-sm text-(--text-muted) outline-none transition-colors duration-moderate-01 ease-productive-entrance ' +
    'hover:bg-(--bg-hover) hover:text-(--text-default) focus-ring-inset ' +
    'data-[state=open]:rounded-b-none ' +
    'motion-reduce:transition-none'

  const TOGGLE_CHEVRON_CLASS =
    'az az-chevron-down ms-auto shrink-0 text-body-xs transition-transform duration-moderate-01 ease-productive-entrance ' +
    'group-data-[state=open]/toggle:rotate-180 ' +
    'motion-reduce:transition-none'

  const FIELD_LINE_CLASS =
    '-m-(--spacing-2xs) min-w-0 p-(--spacing-2xs) data-[copyable]:overflow-x-auto data-[copyable]:overflow-y-hidden data-[copyable]:whitespace-nowrap ' +
    'overscroll-x-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

  const FIELD_LINK_CLASS =
    'group/field-link inline-flex items-center gap-(--spacing-2xs) rounded-(--shape-control) text-body-xs text-(--text-default) ' +
    'outline-none focus-ring'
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
    :data-movable="movable || null"
    :data-moving="moving || null"
    :aria-disabled="node.disabled || undefined"
    :data-testid="`${testId}__node`"
    :style="offsetStyle"
    :class="WRAPPER_CLASS"
    @pointerdown="onCardPointerdown"
    @pointermove="onPointermove"
    @pointerup="onCardPointerup"
    @pointercancel="onCardPointercancel"
  >
    <FlowDiagramMoveButton
      v-if="movable"
      :name="name"
      :test-id="testId"
      @keydown="onKeydown"
      @step="step"
    />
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
        <span
          v-else-if="icon"
          data-slot="flow-diagram-icon-tile"
          :class="ICON_TILE_CLASS"
        >
          <i
            :class="icon"
            :data-azion="icon === TYPE_ICONS.azion || null"
            class="text-label-sm leading-none text-(--text-muted) data-[azion]:text-(--primary)"
            aria-hidden="true"
          />
        </span>
        <span
          v-if="label"
          :title="labelCut ? label : undefined"
          class="min-w-0 truncate text-label-sm text-(--text-muted)"
          @pointerenter="onLabelEnter"
          >{{ label }}</span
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
          <bdi class="min-w-0 underline-offset-2 group-hover/link:underline">{{ name }}</bdi>
        </a>
        <button
          v-else
          type="button"
          :aria-pressed="selected"
          :data-testid="`${testId}__select`"
          :class="SELECT_CLASS"
          @click="map.select(node)"
        >
          <bdi>{{ name }}</bdi>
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
      </div>
    </div>
    <span
      v-if="actionable"
      data-slot="flow-diagram-title-actions"
      :data-testid="`${testId}__actions`"
      :class="ACTIONS_CLASS"
    >
      <NodeActions />
    </span>
    <FlowDiagramDescription v-if="node.description">{{ node.description }}</FlowDiagramDescription>
    <FlowDiagramFooter v-if="node.metrics?.length">
      <FlowDiagramItem
        v-for="metric in node.metrics"
        :key="metric.label"
        :label="metric.label"
        >{{ metric.value }}</FlowDiagramItem
      >
    </FlowDiagramFooter>
    <div
      v-if="targets || collapsible"
      data-slot="flow-diagram-card-end"
      class="mt-auto flex flex-col"
    >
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
          <span class="sr-only">{{ name }}</span>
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
          class="grid grid-rows-[0fr] transition-all duration-moderate-01 ease-productive-entrance data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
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
                  <CopyText
                    v-if="field.copyable && !field.href"
                    :value="field.value"
                    :aria-label="copyLabelOf(field.label)"
                    :bordered="false"
                    size="small"
                    class="text-body-xs text-(--text-default)"
                  />
                  <span
                    v-else-if="field.href"
                    :data-copyable="field.copyable || null"
                    :class="FIELD_LINE_CLASS"
                  >
                    <a
                      :href="safeHref(field.href) ?? undefined"
                      target="_blank"
                      rel="noopener noreferrer"
                      :class="FIELD_LINK_CLASS"
                    >
                      <span
                        dir="auto"
                        :data-copyable="field.copyable || null"
                        class="min-w-0 not-data-[copyable]:wrap-anywhere underline-offset-2 group-hover/field-link:underline [text-align:-webkit-match-parent] [text-align:match-parent]"
                        >{{ field.value }}</span
                      >
                      <span class="sr-only">{{ ` ${t('common.newTab')}` }}</span>
                      <i
                        class="az az-external-link shrink-0 text-body-xs leading-none"
                        aria-hidden="true"
                      />
                    </a>
                  </span>
                  <span
                    v-else
                    dir="auto"
                    class="min-w-0 wrap-anywhere text-body-xs text-(--text-default) [text-align:-webkit-match-parent] [text-align:match-parent]"
                    >{{ field.value }}</span
                  >
                  <CopyButton
                    v-if="field.copyable && field.href"
                    variant="outline"
                    :value="field.value"
                    :aria-label="copyLabelOf(field.label)"
                    size="small"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
