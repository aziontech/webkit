<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Command from '@aziontech/ui/command'
  import ConsoleLayoutRoot, { type BreadcrumbItemData } from '@aziontech/ui/console-layout-root'
  import type { ConversationHistoryItem } from '@aziontech/ui/conversation-history'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import HighlightButton from '@aziontech/ui/highlight-button'
  import IconButton from '@aziontech/ui/icon-button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { ThemeSwitcherValue } from '@aziontech/ui/theme-switcher'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { leavingLink } from '@aziontech/ui/utils/leave-link'
  import { computed, defineAsyncComponent, reactive, ref, shallowRef, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import SidebarAgentSetup from '../blocks/shell-console-sidebar-agent-setup.vue'
  import SidebarLimits from '../blocks/shell-console-sidebar-limits.vue'
  import ThemeRow from '../blocks/shell-console-theme-row.vue'
  import { AUTH_PATHS } from '../lib/auth'
  import { account, HOME, MARKETPLACE, navigation, personalSettings } from '../lib/navigation'
  import { agentPrompt, limits } from '../lib/plan-usage'
  import { resolvedTheme, settings } from '../lib/settings'
  import { resources } from '../lib/store'
  import { useWorkspaceMenu } from '../lib/workspace-menu'
  import {
    groupCreateOpen,
    organizationCreateOpen,
    workspaceCreateOpen,
    workspaceSwitchOpen
  } from '../lib/workspaces'
  import CurrentAccountInfo from './current-account-info.vue'
  import WorkspaceMenuRow from './workspace-menu-row.vue'

  const CopilotHistory = defineAsyncComponent(() => import('./copilot-history.vue'))
  const WorkspaceSwitchDialog = defineAsyncComponent(() => import('./workspace-switch-dialog.vue'))
  const GroupCreateDrawer = defineAsyncComponent(() => import('./group-create-drawer.vue'))
  const OrganizationCreateDrawer = defineAsyncComponent(
    () => import('./organization-create-drawer.vue')
  )
  const WorkspaceCreateDrawer = defineAsyncComponent(() => import('./workspace-create-drawer.vue'))

  const consolePages = [
    { label: 'Home', icon: 'az az-home', href: HOME },
    { label: 'Activity Feed', icon: 'az az-wave-pulse', href: '/app/settings/activity' },
    { label: 'Marketplace', icon: 'az az-marketplace', href: MARKETPLACE },
    { label: 'Workloads', icon: 'az az-workloads', href: '/app/workloads' },
    { label: 'Profile', icon: 'az az-user', href: '/app/profile' },
    {
      label: 'Preferences',
      icon: 'az az-sliders-horizontal',
      href: '/app/profile?tab=preferences'
    },
    { label: 'Billing', icon: 'az az-credit-card', href: '/app/account/billing' }
  ]

  const route = useRoute()
  const router = useRouter()
  const meta = computed(() => route.meta)
  const copilot = computed(() => meta.value.shell === 'copilot')
  const activityKey = ref('')
  const shellNavigation = computed(() =>
    copilot.value ? navigation : navigation.filter((group) => group.id !== 'ai')
  )

  watch(
    copilot,
    (now) => {
      if (now) activityKey.value = 'ai'
    },
    { immediate: true }
  )
  const chats = shallowRef<ConversationHistoryItem[]>([])
  watch(
    copilot,
    async (now) => {
      if (!now || chats.value.length) return
      const { copilotChats } = await import('../lib/copilot-chats')
      chats.value = copilotChats.value
    },
    { immediate: true }
  )
  const breadcrumbs = computed(() => {
    const trail = meta.value.breadcrumbs
    const crumbs: BreadcrumbItemData[] = typeof trail === 'function' ? trail(route) : (trail ?? [])
    return crumbs
  })

  const recents = computed(() =>
    resources.value.slice(0, 3).map((resource) => ({
      id: resource.id,
      label: resource.name,
      icon: 'az az-box',
      type: 'Resource'
    }))
  )

  const theme = computed<ThemeSwitcherValue>({
    get: () => settings.theme,
    set: (value) => {
      settings.theme = value
    }
  })

  const onSearchSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    const [scope, id] = String(value).split(':')
    if (scope === 'recent') router.push(`/app/resources/${id}`)
    if (scope === 'chat') router.push(`/app/assistant/c/${id}`)
    if (scope === 'page') router.push(String(value).slice('page:'.length))
    if (value === 'action:create') router.push('/app/resources/new')
    if (value === 'action:theme') theme.value = resolvedTheme.value === 'dark' ? 'light' : 'dark'
  }

  const createItems = [
    { value: '/app/create', label: 'Project' },
    { value: '/app/workloads/new', label: 'Workload' },
    { value: '/app/support/tickets/new', label: 'Ticket' }
  ]

  const AGENT_PATH = '/app/assistant'
  const openAgent = (event: MouseEvent) => {
    if (!leavingLink(event)) return
    event.preventDefault()
    router.push(AGENT_PATH)
  }

  const onCreateSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    router.push(String(value))
  }

  const ACCOUNT_ROUTES: Record<string, string> = {
    upgrade: '/app/onboarding/plan',
    logout: AUTH_PATHS.signIn
  }

  const { onWorkspaceSelect } = useWorkspaceMenu()

  useShortcuts({
    keys: 'meta+o',
    label: 'Switch account',
    handler: (event) => {
      event.preventDefault()
      workspaceSwitchOpen.value = !workspaceSwitchOpen.value
    }
  })

  const onAccountSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (onWorkspaceSelect(event, value)) return
    const target = String(value)
    const path = target.startsWith('/') ? target : ACCOUNT_ROUTES[target]
    if (path) router.push(path)
  }

  const navigationOpen = ref(true)

  const dialogMounted = ref(false)
  watch(workspaceSwitchOpen, (open) => {
    if (open) dialogMounted.value = true
  })

  const createDrawersMounted = reactive({ organization: false, group: false, workspace: false })
  watch(organizationCreateOpen, (open) => {
    if (open) createDrawersMounted.organization = true
  })
  watch(groupCreateOpen, (open) => {
    if (open) createDrawersMounted.group = true
  })
  watch(workspaceCreateOpen, (open) => {
    if (open) createDrawersMounted.workspace = true
  })

  const DIRECT_SECTIONS: Record<string, string> = { overview: HOME, marketplace: MARKETPLACE }

  const directSection = computed(() =>
    route.path.startsWith(MARKETPLACE) ? 'marketplace' : route.path === HOME ? 'overview' : ''
  )

  watch(
    directSection,
    (now, before) => {
      if (now) {
        activityKey.value = now
        navigationOpen.value = false
      } else if (before) navigationOpen.value = true
    },
    { immediate: true }
  )

  watch([activityKey, navigationOpen], ([key, open]) => {
    const path = DIRECT_SECTIONS[key]
    if (!path) return
    if (directSection.value !== key) router.push(path)
    if (open) navigationOpen.value = false
  })
</script>

<template>
  <ConsoleLayoutRoot
    v-model:navigation-open="navigationOpen"
    v-model:activity-key="activityKey"
    activity-bar
    :navigation="shellNavigation"
    :breadcrumbs="breadcrumbs"
    :active-id="typeof meta.navId === 'string' ? meta.navId : ''"
    :account="account"
    class="max-h-(--demo-viewport-height)"
    @search-select="onSearchSelect"
    @account-select="onAccountSelect"
  >
    <template #actions="{ compact }">
      <template v-if="compact">
        <DropdownMenu @select="onCreateSelect">
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-circle-plus"
              variant="outline"
              size="medium"
              aria-label="Create"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Item
            v-for="item in createItems"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </DropdownMenu>
        <Tooltip
          content="Agent"
          side="bottom"
        >
          <IconButton
            icon="az az-ask-azion"
            variant="outline"
            size="medium"
            aria-label="Agent"
            :href="AGENT_PATH"
            @click="openAgent"
          />
        </Tooltip>
      </template>
      <template v-else>
        <DropdownMenu @select="onCreateSelect">
          <DropdownMenu.Trigger>
            <Button
              label="Create"
              variant="outline"
              size="medium"
              icon="az az-circle-plus"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Item
            v-for="item in createItems"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </DropdownMenu>
        <HighlightButton
          label="Agent"
          size="medium"
          icon="az az-ask-azion"
          :href="AGENT_PATH"
          @click="openAgent"
        />
      </template>
    </template>

    <template #activity-panel="{ id }">
      <CopilotHistory v-if="id === 'ai'" />
    </template>

    <template #search="{ query }">
      <Command.Group
        v-if="copilot"
        label="Chats"
      >
        <Command.Item
          v-for="chat in chats"
          :key="chat.id"
          :value="`chat:${chat.id}`"
        >
          <template #leading>
            <i
              class="az az-comment"
              aria-hidden="true"
            />
          </template>
          {{ chat.title }}
        </Command.Item>
      </Command.Group>
      <Command.Group
        key="command.group-2"
        v-if="copilot"
        label="Console"
      >
        <Command.Item
          v-for="page in consolePages"
          :key="page.href"
          :value="`page:${page.href}`"
        >
          <template #leading>
            <i
              :class="page.icon"
              aria-hidden="true"
            />
          </template>
          {{ page.label }}
        </Command.Item>
      </Command.Group>
      <Command.Group
        key="command.group-3"
        v-if="!query"
        label="Recents"
      >
        <Command.Item
          v-for="row in recents"
          :key="row.id"
          :value="`recent:${row.id}`"
        >
          <template #leading>
            <i
              :class="row.icon"
              aria-hidden="true"
            />
          </template>
          {{ row.label }}
          <template #trailing>
            <span class="text-label-sm text-(--text-muted)">{{ row.type }}</span>
          </template>
        </Command.Item>
      </Command.Group>
      <Command.Group label="Actions">
        <Command.Item value="action:create">
          <template #leading>
            <i
              class="az az-circle-plus"
              aria-hidden="true"
            />
          </template>
          Create resource
        </Command.Item>
        <Command.Item value="action:theme">
          <template #leading>
            <i
              class="az az-moon"
              aria-hidden="true"
            />
          </template>
          Switch theme
        </Command.Item>
      </Command.Group>
    </template>

    <template #account-menu>
      <DropdownMenu.Group>
        <template #header>
          <div class="flex min-w-0 flex-col">
            <span class="truncate text-label-md text-(--text-default)">{{ account.name }}</span>
            <span class="truncate text-body-xs text-(--text-muted)">{{ account.email }}</span>
            <CurrentAccountInfo class="mt-(--spacing-xs)" />
          </div>
        </template>
      </DropdownMenu.Group>
      <DropdownMenu.Group>
        <WorkspaceMenuRow />
      </DropdownMenu.Group>
      <DropdownMenu.Group>
        <DropdownMenu.Item
          v-for="item in personalSettings"
          :key="item.id"
          :value="item.href ?? ''"
          :label="item.label"
        />
        <ThemeRow v-model="theme" />
      </DropdownMenu.Group>
      <DropdownMenu.Group>
        <DropdownMenu.Item
          value="docs"
          label="Docs"
          href="https://example.com/docs"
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
            label="All systems normal"
          />
        </div>
      </DropdownMenu.Group>
    </template>

    <template
      v-if="!copilot"
      #sidebar-secondary="{ rail, compact }"
    >
      <div
        v-if="!compact && rail"
        class="flex flex-col items-center gap-(--spacing-xs)"
      >
        <SidebarAgentSetup
          v-if="settings.agentSetup && !navigationOpen"
          :prompt="agentPrompt"
          rail
          @close="settings.agentSetup = false"
        />
        <SidebarLimits
          :limits="limits"
          href="/app/account/usage"
          @upgrade="router.push('/app/onboarding/plan')"
        />
      </div>
      <SidebarAgentSetup
        v-else-if="!compact && settings.agentSetup"
        :prompt="agentPrompt"
        @close="settings.agentSetup = false"
      />
    </template>
    <RouterView />
    <RouterView name="dialog" />
    <WorkspaceSwitchDialog v-if="workspaceSwitchOpen || dialogMounted" />
    <OrganizationCreateDrawer v-if="organizationCreateOpen || createDrawersMounted.organization" />
    <WorkspaceCreateDrawer v-if="workspaceCreateOpen || createDrawersMounted.workspace" />
    <GroupCreateDrawer v-if="groupCreateOpen || createDrawersMounted.group" />
  </ConsoleLayoutRoot>
</template>
