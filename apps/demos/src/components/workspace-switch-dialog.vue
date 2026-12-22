<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Input from '@aziontech/ui/input'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { toast } from '@aziontech/ui/toast'
  import { leavingLink } from '@aziontech/ui/utils/leave-link'
  import { computed, nextTick, ref, useId, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    buildTree,
    pruneTree,
    type ResourceNode
  } from '../blocks/account-hierarchy.hierarchy-model'
  import type { AccountHierarchyResource } from '../blocks/account-hierarchy.vue'
  import HierarchyResourcesTable from '../blocks/account-hierarchy-hierarchy-resources-table.vue'
  import { reaches } from '../lib/leave'
  import {
    coloredHierarchy,
    currentOrganization,
    currentWorkspaceId,
    openGroupCreate,
    openWorkspaceCreate,
    switchWorkspace,
    workspaceSwitchOpen
  } from '../lib/workspaces'

  const router = useRouter()
  const searchId = useId()
  const titleId = useId()
  const query = ref('')
  const expanded = ref<string[]>([])
  const selectedKeys = ref<string[]>([])

  watch(workspaceSwitchOpen, (open) => {
    if (!open) return
    query.value = ''
    expanded.value = []
    nextTick(() => document.getElementById(searchId)?.focus())
  })

  const needle = computed(() => query.value.trim().toLowerCase())
  const matches = (entry: AccountHierarchyResource) =>
    entry.name.toLowerCase().includes(needle.value) || entry.id.toLowerCase().includes(needle.value)

  const tree = computed<ResourceNode[]>(() => {
    const all = buildTree(coloredHierarchy.value)
    return needle.value ? pruneTree(all, matches) : all
  })

  const parentIds = computed(() => [
    ...new Set(
      coloredHierarchy.value
        .map((entry) => entry.parentId)
        .filter((id): id is string => id !== null)
    )
  ])

  const openKeys = computed<string[]>({
    get: () => (needle.value ? parentIds.value : expanded.value),
    set: (value) => {
      if (!needle.value) expanded.value = value
    }
  })

  const choose = async (row: AccountHierarchyResource) => {
    if (row.type !== 'workspace') return
    workspaceSwitchOpen.value = false
    if (row.id === currentWorkspaceId.value) {
      toast.info(`You are already in ${row.name}.`)
      return
    }
    if (!(await reaches(router, '/console'))) return
    switchWorkspace(row.id)
    toast.success(`Switched to ${row.name}.`)
  }

  const onRowAction = (value: DropdownMenuItemValue, row: AccountHierarchyResource) => {
    if (value === 'switch') {
      choose(row)
      return
    }
    workspaceSwitchOpen.value = false
    if (value === 'create-group') {
      openGroupCreate(row.id)
      return
    }
    if (value === 'create-workspace') {
      openWorkspaceCreate(row.id)
      return
    }
    router.push('/console/settings/organization')
  }

  const go = (event: MouseEvent, path: string) => {
    if (!leavingLink(event)) return
    event.preventDefault()
    workspaceSwitchOpen.value = false
    router.push(path)
  }

  const newGroup = () => {
    workspaceSwitchOpen.value = false
    openGroupCreate(currentOrganization.value?.id ?? '')
  }

  const newWorkspace = () => {
    workspaceSwitchOpen.value = false
    openWorkspaceCreate(currentOrganization.value?.id ?? '')
  }
</script>

<template>
  <Dialog
    v-model:open="workspaceSwitchOpen"
    size="xlarge"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>Select a workspace</DialogTitle>
          <DialogDescription
            >The full tree of your organizations, groups and workspaces. Pick a workspace to work in
            it.</DialogDescription
          >
        </div>
      </PanelHeader>
      <PanelBody>
        <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
            <div class="flex flex-wrap items-center gap-(--spacing-xs)">
              <div class="min-w-0 flex-1 basis-(--container-3xs)">
                <Input
                  :id="searchId"
                  v-model="query"
                  size="medium"
                  placeholder="Search organizations, groups and workspaces"
                  aria-label="Search organizations, groups and workspaces"
                >
                  <template #leading>
                    <i
                      class="az az-search"
                      aria-hidden="true"
                    />
                  </template>
                </Input>
              </div>
            </div>
            <span
              :id="titleId"
              class="sr-only"
            >
              Organizations, groups and workspaces
            </span>
            <HierarchyResourcesTable
              v-model:open-keys="openKeys"
              v-model:selected-keys="selectedKeys"
              :visible-tree="tree"
              :current-id="currentWorkspaceId"
              :loading="false"
              :compact="false"
              :labelledby="titleId"
              class="h-[min(26rem,55dvh)]"
              @row-click="(_event, row) => choose(row)"
              @row-action="onRowAction"
            />
          </div>
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full min-w-0 flex-wrap items-center justify-end gap-(--spacing-sm)">
          <div class="flex flex-wrap items-center gap-(--spacing-xs)">
            <Button
              label="Manage resources"
              variant="ghost"
              size="medium"
              href="/console/settings/organization"
              @click="(event: MouseEvent) => go(event, '/console/settings/organization')"
            />
            <Button
              label="New group"
              icon="az az-plus"
              variant="outline"
              size="medium"
              @click="newGroup"
            />
            <Button
              label="New workspace"
              icon="az az-plus"
              variant="secondary"
              size="medium"
              @click="newWorkspace"
            />
          </div>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
