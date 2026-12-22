<script setup lang="ts">
  import {
    computed,
    type ComputedRef,
    getCurrentInstance,
    h,
    onMounted,
    provide,
    ref,
    shallowRef,
    useAttrs,
    type VNode,
    watch
  } from 'vue'

  import { logicalArrowKey, useDirection } from '../../../composables/use-direction'
  import { useElementListener } from '../../../composables/use-element-listener'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import { useSidebarMenuExpanded } from './composables/use-sidebar-menu-expanded'
  import { useSidebarMenuFilterState } from './composables/use-sidebar-menu-filter-state'
  import { useSidebarMenuLevels } from './composables/use-sidebar-menu-levels'
  import {
    type SidebarMenuGroupNode,
    SidebarMenuInjectionKey,
    type SidebarMenuNode
  } from './injection-key'
  import { describeSidebarMenuShapeProblem, sidebarMenuShapeProblems } from './lib/menu-shape'
  import FirstPaintLevel from './parts/first-paint-level.vue'
  import SidebarMenuGroup from './sidebar-menu-group/sidebar-menu-group.vue'
  import SidebarMenuItem from './sidebar-menu-item/sidebar-menu-item.vue'
  import SidebarMenuSub from './sidebar-menu-sub/sidebar-menu-sub.vue'
  import SidebarMenuSubContent from './sidebar-menu-sub-content/sidebar-menu-sub-content.vue'
  import SidebarMenuSubTrigger from './sidebar-menu-sub-trigger/sidebar-menu-sub-trigger.vue'

  defineOptions({
    name: 'SidebarMenu',
    inheritAttrs: false
  })

  export interface SidebarMenuProps {
    /** Data-driven tree of groups and items; leave empty to compose the parts in the default slot. */
    groups?: SidebarMenuGroupNode[]
    /** Id of the node rendered as the current page. */
    activeKey?: string
    /** Plays the level enter motion on the first render. */
    enterOnMount?: boolean
    /** Accessible name of the navigation landmark; empty uses the locale catalog. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<SidebarMenuProps>(), {
    groups: () => [],
    activeKey: '',
    enterOnMount: false,
    ariaLabel: ''
  })

  const emit = defineEmits<{
    navigate: [event: globalThis.MouseEvent, node: SidebarMenuNode]
  }>()

  const path = defineModel<string[]>('path', { default: () => [] })

  const expandedModel = defineModel<string[]>('openKeys', { default: () => [] })

  const slots = defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const dir = useDirection()
  const { t } = useTranslate({ sidebarMenu: en.sidebarMenu })
  const findNode = (groups: SidebarMenuGroupNode[], id: string): SidebarMenuNode | undefined => {
    for (const group of groups) {
      for (const node of group.items) {
        if (node.id === id) return node
        const found = findNode([...(node.groups ?? []), { items: node.children ?? [] }], id)
        if (found) return found
      }
    }
    return undefined
  }

  const levelState = useSidebarMenuLevels(path, (id) => findNode(props.groups, id)?.label ?? '')
  const mounted = ref(typeof globalThis.window !== 'undefined' && !getCurrentInstance()?.vnode.el)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'sidebar-menu')
  const role = computed(() => `${attrs['role'] ?? 'navigation'}`)

  const ariaLabelAttr = computed(() =>
    role.value === 'presentation' || role.value === 'none'
      ? undefined
      : props.ariaLabel || t('sidebarMenu.label')
  )

  const hasGroups = computed(() => props.groups.length > 0)
  const hasContent = () => hasGroups.value || Boolean(slots.default)

  const rootClass = computed(() =>
    cn('relative flex w-full flex-col [overflow-anchor:none]', attrs.class as string | undefined)
  )

  const rootEl = ref<globalThis.HTMLElement | null>(null)
  const levelHostEl = shallowRef<globalThis.HTMLElement | null>(null)
  const backHostEl = shallowRef<globalThis.HTMLElement | null>(null)
  const { levelRows, ...filterState } = useSidebarMenuFilterState(path, levelState.isCurrentLevel)

  const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true

  provide(SidebarMenuInjectionKey, {
    ...levelState,
    enterOnMount: computed(() => props.enterOnMount),
    mounted: computed(() => mounted.value),
    levelHost: levelHostEl,
    backHost: backHostEl,
    setBackHost: (el: globalThis.HTMLElement | null) => {
      backHostEl.value = el
    },
    ...filterState,
    groups: computed(() => props.groups),
    ...useSidebarMenuExpanded(expandedModel)
  })

  onMounted(() => {
    mounted.value = true
    if (props.enterOnMount) levelState.playEnter()
  })

  if (dev) {
    const warnedShapes = new Set<string>()
    const auditShape = () => {
      for (const problem of sidebarMenuShapeProblems(props.groups)) {
        const text = describeSidebarMenuShapeProblem(problem)
        if (warnedShapes.has(text)) continue
        warnedShapes.add(text)
        console.warn(
          `[azion-ui] <SidebarMenu>: ${text}. A sidebar has two levels at most, and a group ` +
            'separates the rows of one level only (rule azion-ui-navigation-levels).'
        )
      }
    }

    onMounted(auditShape)
    watch(() => props.groups, auditShape)
  }

  useElementListener(rootEl, 'keydown', (event: globalThis.KeyboardEvent) => {
    const key = logicalArrowKey(event.key, dir.value)
    if (key !== 'Escape' && key !== 'ArrowLeft') return
    if (path.value.length === 0) return
    event.preventDefault()
    levelState.pop()
  })

  let activeRows = new Map<string, ComputedRef<boolean>>()
  watch(
    () => props.groups,
    () => (activeRows = new Map())
  )

  const isActiveRow = (id: string): boolean => {
    let row = activeRows.get(id)
    if (!row) {
      row = computed(() => props.activeKey !== '' && props.activeKey === id)
      activeRows.set(id, row)
    }
    return row.value
  }

  const renderItem = (node: SidebarMenuNode): VNode =>
    h(SidebarMenuItem, {
      key: node.id,
      label: node.label,
      icon: node.icon ?? '',
      href: node.href ?? '',
      target: node.target ?? '_self',
      tagValue: node.tagValue,
      lang: node.lang ?? '',
      disabled: node.disabled ?? false,
      active: isActiveRow(node.id),
      onClick: (event: globalThis.MouseEvent) => emit('navigate', event, node)
    })

  const renderNode = (node: SidebarMenuNode): VNode => {
    const children = node.children ?? []
    const type = node.type ?? 'inline'
    const levelGroups = type === 'drill' ? node.groups : undefined

    if (children.length === 0 && !levelGroups?.length) return renderItem(node)

    return h(
      SidebarMenuSub,
      {
        key: node.id,
        'data-node-id': node.id,
        defaultOpen: node.defaultOpen ?? false
      },
      {
        default: () => [
          h(SidebarMenuSubTrigger, {
            label: node.label,
            type,
            icon: node.icon ?? '',
            href: node.href ?? '',
            disabled: node.disabled ?? false,
            lang: node.lang ?? '',
            onClick: (event: globalThis.MouseEvent) => emit('navigate', event, node)
          }),
          h(SidebarMenuSubContent, null, {
            default: () =>
              type === 'drill'
                ? levelRows(node.id, levelGroups ?? [{ items: children }]).map(renderGroup)
                : children.map(renderNode)
          })
        ]
      }
    )
  }

  const renderGroup = (group: SidebarMenuGroupNode, index: number): VNode =>
    h(
      SidebarMenuGroup,
      { key: group.label ?? index, label: group.label ?? '' },
      { default: () => group.items.map(renderNode) }
    )

  const renderRootGroup = (group: SidebarMenuGroupNode, index: number): VNode =>
    h(
      SidebarMenuGroup,
      { key: group.label ?? index, label: group.label ?? '' },
      { default: () => (props.groups[index]?.items ?? []).map(renderNode), $stable: true }
    )

  const groupTrees = computed<VNode[]>(() => props.groups.map(renderRootGroup))

  const firstPaintLevel = computed<VNode | null>(() => {
    if (mounted.value) return null
    const id = path.value[path.value.length - 1]
    const node = id === undefined ? undefined : findNode(props.groups, id)
    if (!node || node.type !== 'drill') return null
    const levelGroups = node.groups ?? [{ items: node.children ?? [] }]
    return h(
      FirstPaintLevel,
      { id: node.id, label: node.label },
      { default: () => levelRows(node.id, levelGroups).map(renderGroup) }
    )
  })

  defineExpose({
    pop: levelState.pop
  })
</script>

<template>
  <div
    data-slot="sidebar-menu"
    v-if="hasContent()"
    v-bind="$attrs"
    :role="role"
    :aria-label="ariaLabelAttr"
    ref="rootEl"
    :data-testid="testId"
    :class="rootClass"
  >
    <slot />
    <component
      v-for="(tree, index) in groupTrees"
      :is="tree"
      :key="index"
    />
    <div
      ref="levelHostEl"
      :data-testid="`${testId}__levels`"
      class="flex w-full flex-col"
    >
      <component
        :is="firstPaintLevel"
        v-if="firstPaintLevel"
      />
    </div>
  </div>
</template>
