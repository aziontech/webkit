<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { type PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from './account-hierarchy.hierarchy-copy'
  import { descendantsIn } from './account-hierarchy.hierarchy-model'
  import { sampleCurrentId, sampleResources, sampleRoleBindings } from './account-hierarchy.sample'
  import { useHierarchyFilter } from './account-hierarchy.use-hierarchy-filter'
  import { useHierarchyInspector } from './account-hierarchy.use-hierarchy-inspector'
  import HierarchyDetails from './account-hierarchy-hierarchy-details.vue'
  import HierarchyLabelsDrawer from './account-hierarchy-hierarchy-labels-drawer.vue'
  import HierarchyMoveDrawer from './account-hierarchy-hierarchy-move-drawer.vue'
  import HierarchyResources from './account-hierarchy-hierarchy-resources.vue'
  import HierarchyToolbar from './account-hierarchy-hierarchy-toolbar.vue'

  /** The level of a resource in the hierarchy. */
  export type AccountHierarchyResourceType = 'organization' | 'group' | 'workspace'
  /** The state of a workspace. */
  export type AccountHierarchyResourceStatus = 'Active' | 'Suspended' | 'Pending'

  /** One organization, group or workspace; the tree is built from parentId. */
  export interface AccountHierarchyResource {
    /** Stable key, shown in the ID column. */
    id: string
    /** Display name. */
    name: string
    /** Organization, group or workspace. */
    type: AccountHierarchyResourceType
    /** The id of the parent, or null at the top level. */
    parentId: string | null
    /** Labels used for search, billing reports and policies. */
    labels?: string[]
    /** When it was last accessed: a Date or an ISO 8601 string. */
    lastAccessed?: Date | string
    /** Workspace state. */
    status?: AccountHierarchyResourceStatus
    /** Estimated month-to-date charges in USD. */
    charges?: number
    /** The three theme colours of an organization's mark, the accent picked at onboarding. */
    colors?: string[]
  }

  /** One role and how many members hold it on the selected resource. */
  export interface AccountHierarchyRoleBinding {
    /** Role name. */
    role: string
    /** Members bound to the role. */
    members: number
    /** The id of the resource the binding is set on; it reaches everything inside. Left out, it is set on the selected resource. */
    sourceId?: string
  }

  /** The page's own copy; any key replaces the English default. */
  export type AccountHierarchyLabels = Partial<HierarchyCopy>

  export interface AccountHierarchyProps {
    /** Every resource of the account, flat. Left out, the sample renders. */
    resources?: AccountHierarchyResource[]
    /** The id of the workspace the person is in, marked with a check. */
    currentId?: string
    /** Role bindings of the account; the inspector lists the ones set on the selected resource or on one of its ancestors. */
    roleBindings?: AccountHierarchyRoleBinding[]
    /** A request is in flight: with no resources it is the first load, with resources a refresh. */
    loading?: boolean
    /** Why the resources could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Try again. */
    error?: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: AccountHierarchyLabels
  }

  type Resource = AccountHierarchyResource

  const props = withDefaults(defineProps<AccountHierarchyProps>(), {
    resources: undefined,
    currentId: undefined,
    roleBindings: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    move: [event: Event, payload: { resources: Resource[]; destination: Resource }]
    labels: [event: Event, payload: { resources: Resource[]; add: string[]; remove: string[] }]
    delete: [event: MouseEvent, resources: Resource[]]
    undo: [event: MouseEvent, payload: { action: 'move' | 'delete'; resources: Resource[] }]
  }>()

  const selectedKeys = defineModel<string[]>('selectedKeys', { default: () => [] })

  const uid = useId()
  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))
  const blank = computed(() => props.loading || Boolean(props.error))
  const source = computed<Resource[]>(() => props.resources ?? (blank.value ? [] : sampleResources))
  const items = ref<Resource[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )
  const currentId = computed(() => props.currentId ?? (props.resources ? '' : sampleCurrentId))
  const roleBindings = computed(
    () => props.roleBindings ?? (props.resources ? [] : sampleRoleBindings)
  )
  const refreshing = computed(() => props.loading && items.value.length > 0)

  const query = ref<PropertyFilterQuery>({ tokens: [], operation: 'and' })
  const { filtered, properties, visibleTree } = useHierarchyFilter(items, query, copy)
  const empty = computed<boolean>(
    () => !blank.value && (!items.value.length || (filtered.value && !visibleTree.value.length))
  )

  const expanded = ref<string[]>(['org-1001', 'grp-2101'])
  const parentIds = computed(() => [
    ...new Set(items.value.map((item) => item.parentId).filter((id) => id !== null))
  ])
  const tableExpanded = computed<string[]>({
    get: () => (filtered.value ? parentIds.value : expanded.value),
    set: (value) => {
      if (!filtered.value) expanded.value = value
    }
  })

  const selectedResources = computed(() =>
    items.value.filter((item) => selectedKeys.value.includes(item.id))
  )
  const selectedCount = computed(() => selectedResources.value.length)
  const focused = computed(() =>
    selectedCount.value === 1 ? (selectedResources.value[0] ?? null) : null
  )

  const descendantsOf = (id: string): Resource[] => descendantsIn(items.value, id)

  const detailsOpen = ref(true)
  const inspecting = computed(() => detailsOpen.value && selectedCount.value > 0 && !props.error)
  watch(selectedCount, (count, before) => {
    if (count > 0 && !before) detailsOpen.value = true
  })
  const {
    path: focusedPath,
    bindings: focusedBindings,
    totals: focusedTotals
  } = useHierarchyInspector(items, focused, roleBindings)
  const openInspector = (_event: MouseEvent | KeyboardEvent, row: Resource) => {
    selectedKeys.value = [row.id]
    detailsOpen.value = true
  }
  const closeDetails = async () => {
    detailsOpen.value = false
    await nextTick()
    document.getElementById(`${uid}-details-toggle`)?.focus()
  }
  const notify = (...args: Parameters<typeof toast.success>) => {
    if (!props.resources) toast.success(...args)
  }

  const moveOpen = ref(false)
  const moving = ref<Resource[]>([])
  const destination = ref('')
  const destinationError = ref('')
  const destinationOptions = computed(() => {
    const blocked = new Set(
      moving.value.flatMap((item) => [item.id, ...descendantsOf(item.id).map((child) => child.id)])
    )
    return items.value
      .filter((item) => item.type !== 'workspace' && !blocked.has(item.id))
      .map((item) => ({ value: item.id, label: item.name, type: item.type }))
  })
  const openMove = (picked: Resource[]) => {
    const inside = new Set(
      picked.flatMap((item) => descendantsOf(item.id).map((child) => child.id))
    )
    moving.value = picked.filter((item) => !inside.has(item.id))
    destination.value = ''
    destinationError.value = ''
    moveOpen.value = true
  }
  const confirmMove = (event: Event) => {
    const target = items.value.find((item) => item.id === destination.value)
    if (!target) {
      destinationError.value = copy.value.newParentRequired
      return
    }
    const ids = new Set(moving.value.map((item) => item.id))
    const before = items.value
    const moved = moving.value
    items.value = items.value.map((item) =>
      ids.has(item.id) ? { ...item, parentId: target.id } : item
    )
    expanded.value = [...new Set([...expanded.value, target.id])]
    moveOpen.value = false
    emit('move', event, { resources: moved, destination: target })
    notify(copy.value.moved(ids.size, target.name), {
      description: copy.value.movedDescription,
      actions: [
        {
          label: copy.value.undo,
          onClick: (undoEvent) => {
            items.value = before
            emit('undo', undoEvent, { action: 'move', resources: moved })
          }
        }
      ]
    })
  }

  const deleteOpen = ref(false)
  const deleting = ref<Resource[]>([])
  const deletingInside = computed(() => {
    const ids = new Set(deleting.value.map((item) => item.id))
    const inside = new Set<string>()
    for (const item of deleting.value)
      for (const child of descendantsOf(item.id)) if (!ids.has(child.id)) inside.add(child.id)
    return inside.size
  })
  const openDelete = (items: Resource[]) => {
    deleting.value = items
    deleteOpen.value = true
  }
  const confirmDelete = (event: MouseEvent) => {
    const removed = items.value.filter((item) =>
      deleting.value.some(
        (target) =>
          target.id === item.id || descendantsOf(target.id).some((child) => child.id === item.id)
      )
    )
    const ids = new Set(
      deleting.value.flatMap((item) => [
        item.id,
        ...descendantsOf(item.id).map((child) => child.id)
      ])
    )
    const before = items.value
    items.value = items.value.filter((item) => !ids.has(item.id))
    selectedKeys.value = []
    deleteOpen.value = false
    emit('delete', event, removed)
    notify(copy.value.deleted(ids.size), {
      description: copy.value.deletedDescription,
      actions: [
        {
          label: copy.value.undo,
          onClick: (undoEvent) => {
            items.value = before
            emit('undo', undoEvent, { action: 'delete', resources: removed })
          }
        }
      ]
    })
  }

  const labelsOpen = ref(false)
  const labelling = ref<Resource[]>([])
  const addLabels = ref<string[]>([])
  const removeLabels = ref<string[]>([])
  const knownLabels = computed(() =>
    [...new Set(items.value.flatMap((item) => item.labels ?? []))].sort()
  )
  const presentLabels = computed(() =>
    [...new Set(labelling.value.flatMap((item) => item.labels ?? []))].sort()
  )
  const openLabels = (items: Resource[]) => {
    labelling.value = items
    addLabels.value = []
    removeLabels.value = []
    labelsOpen.value = true
  }
  const confirmLabels = (event: Event) => {
    const ids = new Set(labelling.value.map((item) => item.id))
    emit('labels', event, {
      resources: labelling.value,
      add: [...addLabels.value],
      remove: [...removeLabels.value]
    })
    items.value = items.value.map((item) => {
      if (!ids.has(item.id)) return item
      const next = new Set(item.labels ?? [])
      addLabels.value.forEach((label) => next.add(label))
      removeLabels.value.forEach((label) => next.delete(label))
      return { ...item, labels: [...next].sort() }
    })
    labelsOpen.value = false
    notify(copy.value.labelsUpdated(ids.size))
  }

  const onRowAction = (value: DropdownMenuItemValue, row: Resource) => {
    const item = items.value.find((entry) => entry.id === row.id)
    if (!item) return
    if (value === 'details') {
      selectedKeys.value = [item.id]
      detailsOpen.value = true
    }
    if (value === 'move') openMove([item])
    if (value === 'labels') openLabels([item])
    if (value === 'delete') openDelete([item])
  }
</script>

<template>
  <div
    data-block="account/account-hierarchy"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.createWorkspace"
            icon="az az-plus"
            variant="primary"
            size="medium"
            href="/account/resources/new"
          />
        </template>
      </PageHeader>

      <HierarchyToolbar
        v-model:details-open="detailsOpen"
        :uid="uid"
        :refreshing="refreshing"
        :details-available="!error && selectedCount > 0"
        :labels="labels"
        @refresh="(event) => emit('refresh', event)"
      />

      <div
        :data-empty="empty || undefined"
        class="layout-group-start flex min-w-0 flex-col gap-(--spacing-lg) data-[empty]:flex-1 xl:flex-row xl:items-start"
      >
        <HierarchyResources
          v-model:query="query"
          v-model:open-keys="tableExpanded"
          v-model:selected-keys="selectedKeys"
          :uid="uid"
          :error="error"
          :loading="loading"
          :item-count="items.length"
          :selected-count="selectedCount"
          :properties="properties"
          :filtered="filtered"
          :visible-tree="visibleTree"
          :current-id="currentId"
          :compact="inspecting"
          :labels="labels"
          @retry="(event) => emit('retry', event)"
          @row-action="onRowAction"
          @row-click="openInspector"
        />

        <HierarchyDetails
          v-if="selectedCount > 0 && !error"
          v-show="detailsOpen"
          :uid="uid"
          :focused="focused"
          :selected="selectedResources"
          :path="focusedPath"
          :bindings="focusedBindings"
          :totals="focusedTotals"
          :current-id="currentId"
          :labels="labels"
          @close="closeDetails"
          @move="openMove(selectedResources)"
          @labels="openLabels(selectedResources)"
          @delete="openDelete(selectedResources)"
        />
      </div>
    </div>

    <HierarchyMoveDrawer
      v-model:open="moveOpen"
      v-model:destination="destination"
      v-model:error="destinationError"
      :moving="moving"
      :destination-options="destinationOptions"
      :labels="labels"
      @confirm="confirmMove"
    />

    <HierarchyLabelsDrawer
      v-model:open="labelsOpen"
      v-model:add="addLabels"
      v-model:remove="removeLabels"
      :labelling="labelling"
      :known-labels="knownLabels"
      :present-labels="presentLabels"
      :labels="labels"
      @confirm="confirmLabels"
    />

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="
        deleting.length === 1
          ? copy.deleteTitle(deleting[0]?.name ?? '')
          : copy.deleteManyTitle(deleting.length)
      "
      :description="
        deletingInside ? copy.deleteInsideDescription(deletingInside) : copy.deleteDescription
      "
      :confirm-label="copy.delete"
      size="small"
      @confirm="confirmDelete"
    />
  </div>
</template>
