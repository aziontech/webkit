<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { useLocale } from '../../../../composables/use-locale/use-locale'
  import * as en from '../../../../locales/en'
  import ContextMenu from '../../../navigation/context-menu/context-menu.vue'
  import ContextMenuTrigger from '../../../navigation/context-menu/context-menu-trigger/context-menu-trigger.vue'
  import DropdownMenuGroup from '../../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuItem from '../../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
  import type { DropdownMenuItemValue } from '../../../navigation/dropdown-menu/injection-key'
  import type { FlowDiagramGroupData, FlowDiagramNodeData } from '../types'

  defineOptions({ name: 'FlowDiagramMenu' })

  /** What a menu row asks the map to do. */
  export type FlowDiagramMenuAction =
    | 'focus'
    | 'details'
    | 'reset'
    | 'fit'
    | 'actual'
    | 'lock'
    | 'snap'
    | 'reset-layout'

  const props = defineProps<{
    /** Leaves the canvas to the browser's own menu. */
    disabled: boolean
    /** Nodes of the diagram. */
    nodes: FlowDiagramNodeData[]
    /** Frames around the nodes. */
    groups: FlowDiagramGroupData[]
    /** Whether a group, or the details of a node, are open. */
    openFor: (id: string) => boolean
    /** Whether a node was moved from its layout place. */
    movedFor: (id: string) => boolean
    /** Shows the arrange rows, because people can move the nodes. */
    movable: boolean
    /** Whether the nodes are locked in place. */
    locked: boolean
    /** Whether moved nodes land on the grid. */
    snapped: boolean
    /** Whether any node was moved. */
    moved: boolean
    /** Base data-testid of the diagram. */
    testId: string
  }>()

  const emit = defineEmits<{
    /** A row was picked, for the node or frame under the pointer, or the canvas when null. */
    action: [action: FlowDiagramMenuAction, id: string | null]
  }>()

  defineSlots<{
    /** The canvas the menu opens on. */
    default(): unknown
  }>()

  const { t } = useLocale({ flowDiagram: en.flowDiagram })
  const targetKey = ref<string | null>(null)

  const target = computed(() => {
    const id = targetKey.value
    const node = props.nodes.find((entry) => entry.id === id)
    const group = props.groups.find((entry) => entry.id === id)
    if (!id) return null
    if (group) return { id, name: group.title, frame: true, details: true, open: props.openFor(id) }
    if (!node) return null
    const details = Boolean(node.message) || Boolean(node.fields?.length)
    const name = node.title || node.eyebrow || id
    return { id, name, frame: false, details, open: props.openFor(id) }
  })
  const arrangeable = computed(
    () => props.movable && !props.locked && Boolean(target.value && !target.value.frame)
  )

  const aim = (event: Event): void => {
    const el = event.target instanceof Element ? event.target.closest('[data-map-id]') : null
    targetKey.value = el?.getAttribute('data-map-id') ?? null
  }
  const onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) aim(event)
  }
  const onPointerdown = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') aim(event)
  }
  const MENU_ACTIONS: readonly string[] = [
    'focus',
    'details',
    'reset',
    'fit',
    'actual',
    'lock',
    'snap',
    'reset-layout'
  ]
  const isMenuAction = (value: DropdownMenuItemValue): value is FlowDiagramMenuAction =>
    typeof value === 'string' && MENU_ACTIONS.includes(value)
  const onSelect = (_event: Event, value: DropdownMenuItemValue): void => {
    if (isMenuAction(value)) emit('action', value, target.value?.id ?? null)
  }
</script>

<template>
  <ContextMenu
    :disabled="disabled"
    :aria-label="t('flowDiagram.menu')"
    :data-testid="`${testId}__menu`"
    class="flex min-h-0 flex-1 flex-col"
    @select="onSelect"
  >
    <ContextMenuTrigger
      :data-testid="`${testId}__menu-trigger`"
      class="flex min-h-0 flex-1 flex-col"
      @contextmenu.capture="aim"
      @keydown.capture="onKeydown"
      @pointerdown.capture="onPointerdown"
    >
      <slot />
    </ContextMenuTrigger>
    <template
      v-for="scope in [targetKey ?? '']"
      :key="scope"
    >
      <DropdownMenuGroup
        v-if="target"
        :label="target.name"
      >
        <DropdownMenuItem
          value="focus"
          :label="t('flowDiagram.zoomTo', { name: target.name })"
        />
        <DropdownMenuItem
          v-if="target.details"
          value="details"
          :label="
            t(target.open ? 'flowDiagram.hide' : 'flowDiagram.show', {
              title: target.frame ? target.name : t('flowDiagram.details')
            })
          "
        />
        <DropdownMenuItem
          key="dropdown-menu-item-2"
          v-if="arrangeable && movedFor(target.id)"
          value="reset"
          :label="t('flowDiagram.putBack', { name: target.name })"
        />
      </DropdownMenuGroup>
      <DropdownMenuGroup>
        <DropdownMenuItem
          value="fit"
          :label="t('flowDiagram.fit')"
        />
        <DropdownMenuItem
          value="actual"
          :label="t('flowDiagram.actualSize')"
        />
      </DropdownMenuGroup>
      <DropdownMenuGroup
        key="dropdown-menu-group-2"
        v-if="movable"
        :label="t('flowDiagram.arrange')"
      >
        <DropdownMenuItem
          value="snap"
          type="checkbox"
          :selected="snapped"
          :label="t('flowDiagram.snap')"
        />
        <DropdownMenuItem
          value="lock"
          type="checkbox"
          :selected="locked"
          :label="t('flowDiagram.lock')"
        />
        <DropdownMenuItem
          v-if="moved && !locked"
          value="reset-layout"
          :label="t('flowDiagram.resetLayout')"
        />
      </DropdownMenuGroup>
    </template>
  </ContextMenu>
</template>
