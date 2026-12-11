<script setup lang="ts">
  import DropdownMenu from '@aziontech/ui/dropdown-menu'

  import { recentMenuWorkspaces } from '../lib/workspace-menu'
  import { currentWorkspaceId } from '../lib/workspaces'
</script>

<template>
  <DropdownMenu.Group
    v-if="recentMenuWorkspaces.length"
    label="Recent"
  >
    <DropdownMenu.Item
      v-for="entry in recentMenuWorkspaces"
      :key="entry.id"
      :value="`workspace:${entry.id}`"
      :label="entry.name"
      :selected="entry.id === currentWorkspaceId"
    >
      <template #leading>
        <i
          class="az az-folder"
          aria-hidden="true"
        />
      </template>
      <template
        v-if="entry.organization"
        #trailing
      >
        <span
          class="inline-flex max-w-28 min-w-0 items-center gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) px-(--spacing-2xs) text-label-sm text-(--text-muted)"
        >
          <span
            class="size-2.5 shrink-0 rounded-xs"
            :style="{ backgroundImage: entry.organization.mark }"
            aria-hidden="true"
          />
          <span class="min-w-0 truncate">{{ entry.organization.name }}</span>
        </span>
      </template>
    </DropdownMenu.Item>
  </DropdownMenu.Group>
  <DropdownMenu.Group>
    <DropdownMenu.Item
      value="switch-account"
      label="Switch account"
    >
      <template #trailing>
        <i
          class="az az-sort"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
    <DropdownMenu.Item
      value="create-workspace"
      label="Create workspace"
    >
      <template #trailing>
        <i
          class="az az-folder-plus"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
    <DropdownMenu.Item
      value="manage-resources"
      label="Manage resources"
    >
      <template #trailing>
        <i
          class="az az-sitemap"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
  </DropdownMenu.Group>
</template>
