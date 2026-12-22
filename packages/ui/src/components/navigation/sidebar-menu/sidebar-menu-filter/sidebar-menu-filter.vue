<script setup lang="ts">
  import { computed, onScopeDispose, ref, useAttrs, watch } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useLocale } from '../../../../composables/use-locale/use-locale'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import ToggleGroup from '../../../action/toggle-group/toggle-group.vue'
  import ListState from '../../../feedback/list-state/list-state.vue'
  import Input from '../../../input/input/input.vue'
  import DropdownMenuRoot from '../../dropdown-menu/dropdown-menu.vue'
  import DropdownMenuGroup from '../../dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuItem from '../../dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
  import DropdownMenuTrigger from '../../dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import { useSidebarMenuContext } from '../composables/use-sidebar-menu-context'
  import { useSidebarMenuTip } from '../composables/use-sidebar-menu-tip'
  import {
    countSidebarMenuRows,
    filterSidebarMenuGroups,
    searchSidebarMenuTree,
    sidebarMenuLevelGroups
  } from '../lib/menu-filter'
  import HostOutlet from '../parts/host-outlet.vue'

  defineOptions({
    name: 'SidebarMenuFilter',
    inheritAttrs: false
  })

  export interface SidebarMenuFilterProps {
    /** The filter shows on a drill level that holds more rows than this. */
    threshold?: number
    /** Placeholder of the field. Empty uses the locale catalog. */
    placeholder?: string
  }

  const props = withDefaults(defineProps<SidebarMenuFilterProps>(), {
    threshold: 20,
    placeholder: ''
  })

  const ctx = useSidebarMenuContext()
  const attrs = useAttrs()
  const { t, formatNumber } = useLocale({ sidebarMenu: en.sidebarMenu })
  const { rail } = useSidebarMenuTip('')

  const scope = ref<'level' | 'all'>('level')

  ctx.setRowFilter((groups, query) =>
    scope.value === 'all'
      ? searchSidebarMenuTree(ctx.groups.value, query)
      : filterSidebarMenuGroups(groups, query)
  )
  onScopeDispose(() => ctx.setRowFilter(null))

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'sidebar-menu-filter'
  })

  const path = computed(() => ctx.levels.value.map((level) => level.id))

  const levelGroups = computed(() =>
    path.value.length ? sidebarMenuLevelGroups(ctx.groups.value, path.value) : null
  )

  const isVisible = computed(
    () =>
      (ctx.filterHost.value !== null || !ctx.mounted.value) &&
      !rail.value &&
      levelGroups.value !== null &&
      countSidebarMenuRows(levelGroups.value) > props.threshold
  )

  const levelMatches = computed(() =>
    levelGroups.value
      ? countSidebarMenuRows(filterSidebarMenuGroups(levelGroups.value, ctx.query.value))
      : 0
  )

  const treeMatches = computed(() =>
    ctx.query.value
      ? countSidebarMenuRows(searchSidebarMenuTree(ctx.groups.value, ctx.query.value))
      : 0
  )

  const matches = computed(() => (scope.value === 'all' ? treeMatches.value : levelMatches.value))

  const currentLevel = computed(() => ctx.levels.value[ctx.levels.value.length - 1])

  watch(path, () => (scope.value = 'level'))

  const scopeOptions = computed(() => [
    {
      value: 'level',
      label: t('sidebarMenu.filterScopeLevel', {
        label: `\u2068${currentLevel.value?.label ?? ''}\u2069`,
        count: formatNumber(levelMatches.value)
      })
    },
    {
      value: 'all',
      label: t('sidebarMenu.filterScopeAll', { count: formatNumber(treeMatches.value) })
    }
  ])

  const onScope = (value: string | undefined) => {
    scope.value = value === 'all' ? 'all' : 'level'
  }

  const parentLabel = computed(() => ctx.levels.value[ctx.levels.value.length - 2]?.label ?? '')

  const siblings = computed(() =>
    (sidebarMenuLevelGroups(ctx.groups.value, path.value, path.value.length - 1) ?? [])
      .flatMap((group) => group.items)
      .filter((node) => node.type === 'drill')
  )

  const rootEl = ref<globalThis.HTMLElement | null>(null)

  const levelRows = () =>
    [
      ...(rootEl.value
        ?.closest('[data-slot="sidebar-menu-sub-content"]')
        ?.querySelectorAll<globalThis.HTMLElement>('li a[href], li button') ?? [])
    ].filter((row) => !row.closest('[hidden],[inert],[data-level-id]'))

  const onKeydown = (event: globalThis.KeyboardEvent) => {
    if (!(event.target instanceof globalThis.HTMLInputElement)) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.stopPropagation()
    } else if (event.key === 'Escape' && ctx.query.value) {
      event.stopPropagation()
      event.preventDefault()
      ctx.setQuery('')
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      levelRows()[0]?.focus()
    } else if (event.key === 'Enter' && ctx.query.value) {
      event.preventDefault()
      levelRows()[0]?.click()
    }
  }

  useElementListener(rootEl, 'keydown', onKeydown)

  watch(isVisible, (shown) => ctx.setFilterShown(shown), { immediate: true })
  onScopeDispose(() => ctx.setFilterShown(false))

  watch(
    rootEl,
    (el) => {
      if (!el) return
      const target =
        el.querySelector<globalThis.HTMLElement>('[data-slot="icon-button"]') ??
        el.querySelector<globalThis.HTMLElement>('input')
      ctx.setBackElement(target)
    },
    { flush: 'post' }
  )

  const onPick = (_event: globalThis.Event, value: string | number) => {
    const node = siblings.value.find((item) => item.id === value)
    if (node && node.id !== currentLevel.value?.id) ctx.swap({ id: node.id, label: node.label })
  }

  const ROOT_CLASS =
    'relative mb-(--spacing-sm) flex w-full min-w-0 shrink-0 flex-col gap-(--spacing-xs)'
</script>

<template>
  <HostOutlet
    v-if="isVisible"
    :to="ctx.filterHost.value"
  >
    <div
      ref="rootEl"
      data-slot="sidebar-menu-filter"
      v-bind="$attrs"
      role="search"
      :data-testid="testId"
      :class="ROOT_CLASS"
    >
      <div class="flex w-full min-w-0 items-center gap-(--spacing-2xs)">
        <Input
          size="medium"
          autocomplete="off"
          :spellcheck="false"
          :data-testid="`${testId}__input`"
          class="min-w-0 flex-1"
          :model-value="ctx.query.value"
          :placeholder="placeholder || t('sidebarMenu.filterPlaceholder')"
          :aria-label="t('sidebarMenu.filterNamed', { label: currentLevel?.label ?? '' })"
          @update:model-value="ctx.setQuery"
        >
          <template #leading>
            <i
              class="az az-filter text-body-sm"
              aria-hidden="true"
            />
          </template>
        </Input>
        <DropdownMenuRoot
          v-if="siblings.length > 1"
          align="end"
          @select="onPick"
        >
          <DropdownMenuTrigger>
            <IconButton
              variant="ghost"
              size="medium"
              icon="az az-layout-grid"
              :data-testid="`${testId}__picker`"
              :aria-label="t('sidebarMenu.switchLevel')"
            />
          </DropdownMenuTrigger>
          <DropdownMenuGroup :label="parentLabel">
            <DropdownMenuItem
              v-for="node in siblings"
              :key="node.id"
              :value="node.id"
              :label="node.label"
              type="radio"
              :selected="node.id === currentLevel?.id"
            />
          </DropdownMenuGroup>
        </DropdownMenuRoot>
      </div>
      <ToggleGroup
        v-if="ctx.query.value"
        :model-value="scope"
        :options="scopeOptions"
        size="small"
        fluid
        :aria-label="t('sidebarMenu.filterScope')"
        :data-testid="`${testId}__scope`"
        @update:model-value="onScope"
      />
      <ListState
        v-if="ctx.query.value"
        size="small"
        filtered
        :count="matches"
      />
    </div>
  </HostOutlet>
</template>
