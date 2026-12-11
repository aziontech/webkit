<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { plural } from '../blocks/account-hierarchy.hierarchy-model'
  import { sampleRoleBindings } from '../blocks/account-hierarchy.sample'
  import AccountHierarchy, { type AccountHierarchyResource } from '../blocks/account-hierarchy.vue'
  import {
    coloredHierarchy,
    currentWorkspaceId,
    openGroupCreate,
    openOrganizationCreate,
    openWorkspaceCreate,
    switchWorkspace
  } from '../lib/workspaces'

  const router = useRouter()
  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onCreate = (
    _event: MouseEvent | KeyboardEvent,
    payload: { type: AccountHierarchyResource['type']; parentId: string | null }
  ) => {
    if (payload.type === 'organization') openOrganizationCreate()
    else if (payload.type === 'group') openGroupCreate(payload.parentId ?? '')
    else openWorkspaceCreate(payload.parentId ?? '')
  }

  const onSwitch = (_event: MouseEvent | KeyboardEvent, resource: AccountHierarchyResource) => {
    if (!switchWorkspace(resource.id)) return
    toast.success(`Switched to ${resource.name}.`)
    router.push('/app/home')
  }

  const count = (items: AccountHierarchyResource[]) => plural(items.length, 'resource', 'resources')

  const onMove = (
    _event: Event,
    payload: { resources: AccountHierarchyResource[]; destination: AccountHierarchyResource }
  ) => {
    toast.success(`${count(payload.resources)} moved to ${payload.destination.name}.`, {
      closable: true
    })
  }

  const onLabels = (
    _event: Event,
    payload: { resources: AccountHierarchyResource[]; add: string[]; remove: string[] }
  ) => {
    toast.success(`Labels updated on ${count(payload.resources)}.`, { closable: true })
  }

  const onDelete = (_event: MouseEvent, removed: AccountHierarchyResource[]) => {
    toast.success(`${count(removed)} scheduled for deletion.`, {
      description: 'They stay in Resources pending deletion for 30 days.',
      closable: true
    })
  }

  const onUndo = (
    _event: MouseEvent,
    payload: { action: 'move' | 'delete'; resources: AccountHierarchyResource[] }
  ) => {
    toast.success(
      payload.action === 'move'
        ? `${count(payload.resources)} moved back.`
        : `${count(payload.resources)} restored.`,
      { closable: true }
    )
  }
</script>

<template>
  <AccountHierarchy
    :resources="coloredHierarchy"
    :current-id="currentWorkspaceId"
    :role-bindings="sampleRoleBindings"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
    @move="onMove"
    @labels="onLabels"
    @delete="onDelete"
    @undo="onUndo"
    @create="onCreate"
    @switch="onSwitch"
  />
</template>
