<script setup lang="ts">
  import type { ConsoleLayoutAccount } from '@aziontech/ui/console-layout-root'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { ThemeSwitcherValue } from '@aziontech/ui/theme-switcher'

  import OrganizationRow, { type OrganizationRowAccount } from './organization-row.vue'
  import ThemeRow from './theme-row.vue'

  defineProps<{
    /** The signed-in account named at the top of the menu. */
    account: ConsoleLayoutAccount
    /** The account tree: organizations, their groups and workspaces. */
    hierarchy: OrganizationRowAccount[]
    /** Id of the account in the tree the console works in. */
    workspaceKey: string
  }>()

  /** The colour theme the Theme row switches. */
  const theme = defineModel<ThemeSwitcherValue>('theme', { required: true })
</script>

<template>
  <DropdownMenu.Group>
    <template #header>
      <div class="flex min-w-0 flex-col">
        <span class="truncate text-label-md text-(--text-default)">{{ account.name }}</span>
        <span class="truncate text-body-xs text-(--text-muted)">{{ account.email }}</span>
      </div>
    </template>
    <DropdownMenu.Item
      value="profile"
      label="Your profile"
    >
      <template #trailing>
        <i
          class="az az-user"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
    <DropdownMenu.Item
      value="settings"
      label="Account settings"
    >
      <template #trailing>
        <i
          class="az az-settings"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
    <DropdownMenu.Item
      value="personal-tokens"
      label="Personal tokens"
    >
      <template #trailing>
        <i
          class="az az-key"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
  </DropdownMenu.Group>
  <OrganizationRow
    :hierarchy="hierarchy"
    :workspace-key="workspaceKey"
  />
  <DropdownMenu.Group>
    <ThemeRow v-model="theme" />
  </DropdownMenu.Group>
  <DropdownMenu.Group>
    <DropdownMenu.Item
      value="docs"
      label="Docs"
    >
      <template #trailing>
        <i
          class="az az-book"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
    <DropdownMenu.Item
      value="logout"
      label="Log out"
    >
      <template #trailing>
        <i
          class="az az-log-out rtl:-scale-x-100"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
  </DropdownMenu.Group>
  <DropdownMenu.Group>
    <DropdownMenu.Item
      value="upgrade"
      label="Upgrade to Pro"
    >
      <template #trailing>
        <i
          class="az az-sparkles"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
    <div class="flex justify-center px-(--spacing-xs) py-(--spacing-2xs)">
      <StatusIndicator
        severity="success"
        label="All systems operational"
      />
    </div>
  </DropdownMenu.Group>
</template>
