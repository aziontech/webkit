<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { useWorkspaceMenu } from '../lib/workspace-menu'
  import { currentWorkspace, workspaceSwitchOpen } from '../lib/workspaces'
  import WorkspaceMenuItems from './workspace-menu-items.vue'

  const props = defineProps<{
    /** The header is compact: the trigger shows the folder only. */
    compact: boolean
    /** A page trail follows the trigger, so it ends with a crumb separator. */
    trail: boolean
  }>()

  useShortcuts({
    keys: 'meta+o',
    label: 'Switch account',
    handler: (event) => {
      event.preventDefault()
      workspaceSwitchOpen.value = !workspaceSwitchOpen.value
    }
  })

  const { onWorkspaceSelect } = useWorkspaceMenu()

  const name = computed(() => currentWorkspace.value?.name ?? 'Select a workspace')
</script>

<template>
  <div class="flex min-w-0 shrink-0 items-center gap-(--spacing-2xs)">
    <DropdownMenu
      side="bottom"
      align="start"
      @select="onWorkspaceSelect"
    >
      <DropdownMenu.Trigger v-slot="{ isOpen }">
        <Button
          variant="ghost"
          size="small"
          icon="az az-folder"
          :aria-label="`Workspace: ${name}`"
          :data-state="isOpen ? 'open' : 'closed'"
          data-testid="workspace-switch-trigger"
          class="max-w-(--container-3xs) min-w-0"
        >
          <span
            v-if="!props.compact"
            class="min-w-0 truncate"
            >{{ name }}</span
          >
          <i
            class="az az-chevron-down shrink-0 text-body-xs"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenu.Trigger>
      <WorkspaceMenuItems />
    </DropdownMenu>
    <i
      v-if="!props.compact && props.trail"
      class="az az-chevron-right size-[0.875rem]! shrink-0 text-[0.875rem]! leading-none text-(--text-muted) rtl:-scale-x-100"
      aria-hidden="true"
    />
  </div>
</template>
