<script setup lang="ts">
  import type { ConsoleLayoutAccount } from '@aziontech/ui/console-layout-root'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { ThemeSwitcherValue } from '@aziontech/ui/theme-switcher'
  import { computed } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'
  import type { ShellConsoleSwitchAccount } from './shell-console.console-types'
  import type { ShellConsoleAccountItem, ShellConsoleSystemStatus } from './shell-console.vue'
  import OrganizationRow from './shell-console-organization-row.vue'
  import ThemeRow from './shell-console-theme-row.vue'

  const props = withDefaults(
    defineProps<{
      /** The signed-in account named in the menu's header. */
      account: ConsoleLayoutAccount
      /** The first group of the menu, under the account. */
      items: ShellConsoleAccountItem[]
      /** The account tree behind the Organization row; empty leaves the row out. */
      hierarchy?: ShellConsoleSwitchAccount[]
      /** Id of the account in the tree the console works in. */
      workspaceKey?: string
      /** Where the Docs item links; empty keeps it a plain item. */
      docsHref?: string
      /** The status summary at the foot; null leaves the foot out. */
      systemStatus?: ShellConsoleSystemStatus | null
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { hierarchy: () => [], workspaceKey: '', docsHref: '', systemStatus: null, labels: () => ({}) }
  )

  /** The colour theme the Theme row switches. */
  const theme = defineModel<ThemeSwitcherValue>('theme', { required: true })

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))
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
      v-for="item in items"
      :key="item.value"
      :value="item.value"
      :label="item.label"
      :href="item.href || undefined"
      :type="item.type"
      :selected="item.selected"
    >
      <template
        v-if="item.icon"
        #trailing
      >
        <i
          :class="item.icon"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
  </DropdownMenu.Group>
  <OrganizationRow
    v-if="hierarchy.length"
    :hierarchy="hierarchy"
    :workspace-key="workspaceKey"
    :labels="labels"
  />
  <DropdownMenu.Group>
    <ThemeRow
      v-model="theme"
      :labels="labels"
    />
  </DropdownMenu.Group>
  <DropdownMenu.Group>
    <DropdownMenu.Item
      value="docs"
      :label="copy.docs"
      :href="docsHref || undefined"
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
      :label="copy.logOut"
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
      :label="copy.upgradeToPro"
    >
      <template #trailing>
        <i
          class="az az-sparkles"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
    <div
      v-if="systemStatus"
      class="flex justify-center px-(--spacing-xs) py-(--spacing-2xs)"
    >
      <StatusIndicator
        :severity="systemStatus.severity"
        :label="systemStatus.label"
      />
    </div>
  </DropdownMenu.Group>
</template>
