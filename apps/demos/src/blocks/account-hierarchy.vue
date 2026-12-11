<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import SplitButton, { type SplitButtonItem } from '@aziontech/ui/split-button'
  import { toast } from '@aziontech/ui/toast'
  import {
    type FilteringProperty,
    matchesQuery,
    type PropertyFilterQuery
  } from '@aziontech/ui/use-collection'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, useId, watch } from 'vue'

  import {
    ancestorsIn,
    buildTree,
    descendantsIn,
    plural,
    pruneTree,
    type ResourceNode,
    types
  } from './account-hierarchy.hierarchy-model'
  import { sampleCurrentId, sampleResources, sampleRoleBindings } from './account-hierarchy.sample'
  import HierarchyDetails, { type HierarchyDetailsBinding } from './account-hierarchy-hierarchy-details.vue'
  import HierarchyLabelsDialog from './account-hierarchy-hierarchy-labels-dialog.vue'
  import HierarchyMoveDialog from './account-hierarchy-hierarchy-move-dialog.vue'
  import HierarchyResources from './account-hierarchy-hierarchy-resources.vue'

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

  export interface AccountHierarchyProps {
    /** Every resource of the account, flat. Left out, the sample renders. */
    resources?: AccountHierarchyResource[]
    /** The id of the workspace the person is in, marked with a check. */
    currentId?: string
    /** Role bindings of the account; the inspector lists the ones set on the selected resource or on one of its ancestors. */
    roleBindings?: AccountHierarchyRoleBinding[]
    /** A request is in flight: with no resources it is the first load, with resources a refresh. */
    loading?: boolean
    /** Why the resources could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
  }

  type Resource = AccountHierarchyResource

  const props = withDefaults(defineProps<AccountHierarchyProps>(), {
    resources: undefined,
    currentId: undefined,
    roleBindings: undefined,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    move: [event: Event, payload: { resources: Resource[]; destination: Resource }]
    labels: [event: Event, payload: { resources: Resource[]; add: string[]; remove: string[] }]
    delete: [event: MouseEvent, resources: Resource[]]
    undo: [event: MouseEvent, payload: { action: 'move' | 'delete'; resources: Resource[] }]
    create: [
      event: MouseEvent | KeyboardEvent,
      payload: { type: AccountHierarchyResourceType; parentId: string | null }
    ]
    switch: [event: MouseEvent | KeyboardEvent, resource: Resource]
  }>()

  const uid = useId()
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

  const tree = computed<ResourceNode[]>(() => buildTree(items.value))

  const query = ref<PropertyFilterQuery>({ tokens: [], operation: 'and' })
  const filtered = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length > 0)
  )
  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'id', label: 'ID' },
    {
      key: 'type',
      label: 'Type',
      options: Object.entries(types).map(([value, meta]) => ({ value, label: meta.label }))
    },
    {
      key: 'labels',
      label: 'Label',
      options: [...new Set(items.value.flatMap((item) => item.labels ?? []))]
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value }))
    }
  ])
  const matches = (item: Resource) =>
    matchesQuery({ ...item, typeLabel: types[item.type].label }, query.value, properties.value, [
      'name',
      'id',
      'typeLabel',
      'labels'
    ])
  const visibleTree = computed<ResourceNode[]>(() =>
    filtered.value ? pruneTree(tree.value, matches) : tree.value
  )
  const empty = computed<boolean>(
    () =>
      !blank.value && (!items.value.length || (filtered.value && !visibleTree.value.length))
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

  const inspectedId = ref<string | null>(null)
  const focused = computed(() => items.value.find((item) => item.id === inspectedId.value) ?? null)

  const descendantsOf = (id: string): Resource[] => descendantsIn(items.value, id)

  const inspecting = computed(() => Boolean(focused.value) && !props.error)
  const focusedPath = computed(() => (focused.value ? ancestorsIn(items.value, focused.value.id) : []))
  const focusedBindings = computed<HierarchyDetailsBinding[]>(() => {
    const target = focused.value
    if (!target) return []
    const reach = new Map([...focusedPath.value, target].map((item) => [item.id, item]))
    return roleBindings.value
      .filter((binding) => !binding.sourceId || reach.has(binding.sourceId))
      .map((binding) => ({
        role: binding.role,
        members: binding.members,
        source:
          binding.sourceId && binding.sourceId !== target.id
            ? (reach.get(binding.sourceId) ?? null)
            : null
      }))
  })
  const focusedTotals = computed(() => {
    const inside = focused.value
      ? descendantsOf(focused.value.id).filter((item) => item.type === 'workspace')
      : []
    return { workspaces: inside.length }
  })
  const openInspector = (_event: MouseEvent | KeyboardEvent, row: Resource) => {
    inspectedId.value = row.id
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
  const openMove = (items: Resource[]) => {
    moving.value = items
    destination.value = ''
    destinationError.value = ''
    moveOpen.value = true
  }
  const confirmMove = (event: Event) => {
    const target = items.value.find((item) => item.id === destination.value)
    if (!target) {
      destinationError.value = 'Choose where to move the resources.'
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
    notify(`${plural(ids.size, 'resource', 'resources')} moved to ${target.name}.`, {
      description: 'Role bindings inherited from the old parent no longer apply.',
      actions: [
        {
          label: 'Undo',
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
    if (inspectedId.value && ids.has(inspectedId.value)) inspectedId.value = null
    deleteOpen.value = false
    emit('delete', event, removed)
    notify(`${plural(ids.size, 'resource', 'resources')} scheduled for deletion.`, {
      description: 'They stay in Resources pending deletion for 30 days.',
      actions: [
        {
          label: 'Undo',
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
    notify(`Labels updated on ${plural(ids.size, 'resource', 'resources')}.`)
  }

  const createItems: SplitButtonItem[] = [
    { label: 'Create group', value: 'group', icon: 'az az-users' },
    { label: 'Create organization', value: 'organization', icon: 'az az-building' }
  ]

  const onCreate = (event: MouseEvent | KeyboardEvent, item: SplitButtonItem | null) => {
    const type = item?.value === 'group' || item?.value === 'organization' ? item.value : 'workspace'
    emit('create', event, { type, parentId: null })
  }

  const onRowAction = (
    event: MouseEvent | KeyboardEvent,
    value: DropdownMenuItemValue,
    row: Resource
  ) => {
    const item = items.value.find((entry) => entry.id === row.id)
    if (!item) return
    if (value === 'switch') emit('switch', event, item)
    if (value === 'create-group') emit('create', event, { type: 'group', parentId: item.id })
    if (value === 'create-workspace')
      emit('create', event, { type: 'workspace', parentId: item.id })
    if (value === 'details') inspectedId.value = item.id
    if (value === 'move') openMove([item])
    if (value === 'labels') openLabels([item])
    if (value === 'delete') openDelete([item])
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex flex-1 flex-col">
      <PageHeader
        title="Manage resources"
        description="Organize workspaces into a hierarchy of organizations and groups. Role bindings set on a parent apply to everything under it."
      >
        <template #actions>
          <SplitButton
            label="Create workspace"
            icon="az az-plus"
            variant="primary"
            size="medium"
            :items="createItems"
            @click="onCreate"
            @item-click="onCreate"
          />
        </template>
      </PageHeader>

      <div
        :data-empty="empty || undefined"
        class="layout-group-start flex min-w-0 flex-col gap-(--spacing-lg) data-[empty]:flex-1 xl:flex-row xl:items-start"
      >
        <HierarchyResources
          v-model:query="query"
          v-model:open-keys="tableExpanded"
          :error="error"
          :loading="loading"
          :refreshing="refreshing"
          :item-count="items.length"
          :properties="properties"
          :filtered="filtered"
          :visible-tree="visibleTree"
          :current-id="currentId"
          :compact="inspecting"
          @retry="(event) => emit('retry', event)"
          @refresh="(event) => emit('refresh', event)"
          @create="(event) => emit('create', event, { type: 'workspace', parentId: null })"
          @row-action="onRowAction"
          @row-click="openInspector"
        />

        <HierarchyDetails
          v-if="focused && !error"
          :uid="uid"
          :focused="focused"
          :path="focusedPath"
          :bindings="focusedBindings"
          :totals="focusedTotals"
          :current-id="currentId"
          @close="inspectedId = null"
          @move="openMove([focused])"
          @labels="openLabels([focused])"
          @delete="openDelete([focused])"
        />
      </div>
    </div>

    <HierarchyMoveDialog
      v-model:open="moveOpen"
      v-model:destination="destination"
      v-model:error="destinationError"
      :moving="moving"
      :destination-options="destinationOptions"
      @confirm="confirmMove"
    />

    <HierarchyLabelsDialog
      v-model:open="labelsOpen"
      v-model:add="addLabels"
      v-model:remove="removeLabels"
      :labelling="labelling"
      :known-labels="knownLabels"
      :present-labels="presentLabels"
      @confirm="confirmLabels"
    />

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="
        deleting.length === 1
          ? `Delete ${deleting[0].name}`
          : `Delete ${plural(deleting.length, 'resource', 'resources')}`
      "
      :description="
        deletingInside
          ? `This also deletes the ${plural(deletingInside, 'resource', 'resources')} inside. Everything stays in Resources pending deletion for 30 days, then is removed with its data.`
          : 'It stays in Resources pending deletion for 30 days, then is removed with its data.'
      "
      confirm-label="Delete"
      size="small"
      @confirm="confirmDelete"
    />
  </div>
</template>
