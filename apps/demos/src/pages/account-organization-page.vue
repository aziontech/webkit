<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'

  import { HIERARCHY_COPY } from '../blocks/account-hierarchy.hierarchy-copy'
  import { sampleRoleBindings } from '../blocks/account-hierarchy.sample'
  import AccountHierarchy, { type AccountHierarchyResource } from '../blocks/account-hierarchy.vue'
  import { useMockRequest } from '../lib/mock-request'
  import {
    coloredHierarchy,
    currentWorkspace,
    currentWorkspaceId,
    labelAccounts,
    moveAccounts,
    pendingDeletion,
    pendingDeletionOpen,
    removeAccounts,
    restoreAccounts
  } from '../lib/workspaces'

  const { loading, run } = useMockRequest(700)

  const idsOf = (items: AccountHierarchyResource[]) => items.map((item) => item.id)

  const count = (items: AccountHierarchyResource[]) =>
    `${items.length} ${items.length === 1 ? 'resource' : 'resources'}`

  const onMove = (
    _event: Event,
    payload: { resources: AccountHierarchyResource[]; destination: AccountHierarchyResource }
  ) => {
    const undo = moveAccounts(idsOf(payload.resources), payload.destination.id)
    toast.success(HIERARCHY_COPY.moved(payload.resources.length, payload.destination.name), {
      description: HIERARCHY_COPY.movedDescription,
      actions: [{ label: HIERARCHY_COPY.undo, onClick: undo }],
      closable: true
    })
  }

  const onLabels = (
    _event: Event,
    payload: { resources: AccountHierarchyResource[]; add: string[]; remove: string[] }
  ) => {
    labelAccounts(idsOf(payload.resources), payload.add, payload.remove)
    toast.success(HIERARCHY_COPY.labelsUpdated(payload.resources.length), { closable: true })
  }

  const onDelete = (_event: MouseEvent, removed: AccountHierarchyResource[]) => {
    const leaving = removed.some((item) => item.id === currentWorkspaceId.value)
    const undo = removeAccounts(idsOf(removed))
    const next = leaving ? currentWorkspace.value : undefined
    toast.success(HIERARCHY_COPY.deleted(removed.length), {
      description: next
        ? `${HIERARCHY_COPY.deletedDescription} You are now in ${next.name}.`
        : HIERARCHY_COPY.deletedDescription,
      actions: [{ label: HIERARCHY_COPY.undo, onClick: undo }],
      closable: true
    })
  }

  const restoreDescription = computed(
    () =>
      `${pendingDeletion.value.map((item) => item.name).join(', ')}. Restore puts them back where they were, with their data.`
  )

  const onRestore = () => {
    const restored = pendingDeletion.value
    restoreAccounts(idsOf(restored))
    pendingDeletionOpen.value = false
    toast.success(`${count(restored)} restored.`, { closable: true })
  }
</script>

<template>
  <AccountHierarchy
    :resources="coloredHierarchy"
    :current-id="currentWorkspaceId"
    :role-bindings="sampleRoleBindings"
    :loading="loading"
    @refresh="run()"
    @retry="run()"
    @move="onMove"
    @labels="onLabels"
    @delete="onDelete"
  />
  <ConfirmDialog
    v-model:open="pendingDeletionOpen"
    variant="primary"
    :title="
      pendingDeletion.length
        ? `${count(pendingDeletion)} pending deletion`
        : 'Nothing is pending deletion'
    "
    :description="
      pendingDeletion.length
        ? restoreDescription
        : 'A resource you delete waits here for 30 days before it is removed with its data.'
    "
    confirm-label="Restore all"
    cancel-label="Close"
    :disabled="!pendingDeletion.length"
    @confirm="onRestore"
  />
</template>
