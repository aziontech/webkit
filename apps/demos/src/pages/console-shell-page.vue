<script setup lang="ts">
  import Command from '@aziontech/ui/command'
  import type { BreadcrumbItemData } from '@aziontech/ui/console-layout-root'
  import type {
    ConversationHistoryItem,
    ConversationHistoryProject
  } from '@aziontech/ui/conversation-history'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, defineAsyncComponent, onScopeDispose, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleAgentHistoryNow,
    sampleAgentPrompt,
    sampleLimits
  } from '../blocks/shell-console.sample'
  import ShellConsole, {
    type ShellConsoleAccountItem,
    type ShellConsoleCreateItem,
    type ShellConsoleRecent
  } from '../blocks/shell-console.vue'
  import {
    chatPath,
    copilotChats,
    copilotOpenKeys,
    copilotOpenSections,
    copilotProjects,
    createProject,
    newChatProject,
    renameProject
  } from '../lib/copilot-chats'
  import { useInAppLinks } from '../lib/in-app-links'
  import { reaches } from '../lib/leave'
  import { ACCOUNT_ROUTES, linkGroups, navigation } from '../lib/navigation'
  import { eventsDocked, panels, setPanel, useEventsLinks } from '../lib/panels'
  import { settings } from '../lib/settings'
  import { account, resources } from '../lib/store'
  import {
    coloredHierarchy,
    currentOrganization,
    currentWorkspaceId,
    findAccount,
    groupCreateOpen,
    openOrganizationCreate,
    openWorkspaceCreate,
    organizationCreateOpen,
    switchWorkspace,
    workspaceCreateOpen,
    workspaceIn,
    workspaceSwitchOpen
  } from '../lib/workspaces'

  const AgentHistory = defineAsyncComponent(
    () => import('../blocks/shell-console-parts-agent-history.vue')
  )
  const AssistantPanel = defineAsyncComponent(() => import('../components/assistant-panel.vue'))
  const EventsPanel = defineAsyncComponent(() => import('../components/events-panel.vue'))
  const AiChatNameDialog = defineAsyncComponent(() => import('./ai-chat-name-dialog.vue'))
  const WorkspaceSwitchDialog = defineAsyncComponent(
    () => import('../components/workspace-switch-dialog.vue')
  )
  const OrganizationCreateDrawer = defineAsyncComponent(
    () => import('../components/organization-create-drawer.vue')
  )
  const GroupCreateDrawer = defineAsyncComponent(
    () => import('../components/group-create-drawer.vue')
  )
  const WorkspaceCreateDrawer = defineAsyncComponent(
    () => import('../components/workspace-create-drawer.vue')
  )

  const CONSOLE_PAGES = [
    { label: 'Resources', icon: 'az az-box', href: '/console/resources' },
    { label: 'Profile', icon: 'az az-user', href: '/console/profile' },
    { label: 'Account settings', icon: 'az az-settings', href: '/console/settings' }
  ]

  const CREATE_ITEMS: ShellConsoleCreateItem[] = [
    { value: 'resource', label: 'Resource', href: '/console/resources/new' },
    { value: 'project', label: 'Project', href: '/console/create' },
    { value: 'domain', label: 'Domain', href: '/console/domains/create' },
    { value: 'ticket', label: 'Ticket', href: '/console/support/tickets/new' }
  ]

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()
  useEventsLinks()

  const copilot = computed(() => route.meta.shell === 'copilot')
  const breadcrumbs = computed<BreadcrumbItemData[]>(() => {
    const trail = route.meta.breadcrumbs
    return linkGroups(typeof trail === 'function' ? trail(route) : (trail ?? []))
  })
  const wide = useMediaQuery('(min-width: 64rem)')
  const assistantDocked = computed(() => wide.value && !copilot.value)
  const EVENTS_ROUTES = ['real-time-events', 'observe-events']
  watch(
    () => wide.value && !EVENTS_ROUTES.includes(String(route.name)),
    (docked) => (eventsDocked.value = docked),
    { immediate: true, flush: 'sync' }
  )
  onScopeDispose(() => (eventsDocked.value = false))
  const agentOpen = computed({
    get: () => panels.assistant.open,
    set: (open) => setPanel('assistant', open)
  })

  const shellAccount = computed(() => ({ name: account.name, email: account.email }))

  const accountItems = computed<ShellConsoleAccountItem[]>(() => [
    { value: 'profile', label: 'Your profile', icon: 'az az-user', href: ACCOUNT_ROUTES.profile },
    {
      value: 'settings',
      label: 'Account settings',
      icon: 'az az-settings',
      href: ACCOUNT_ROUTES.settings
    },
    {
      value: 'api-keys',
      label: 'Credentials',
      icon: 'az az-key',
      href: ACCOUNT_ROUTES['api-keys']
    },
    {
      value: 'shortcuts',
      label: 'Keyboard shortcuts',
      type: 'checkbox',
      selected: settings.shortcuts
    }
  ])

  const recents = computed<ShellConsoleRecent[]>(() =>
    resources.value.slice(0, 3).map((resource) => ({
      id: resource.id,
      label: resource.name,
      icon: 'az az-box',
      type: 'Resource'
    }))
  )

  const activeChat = computed<string | null>({
    get: () =>
      (route.params.chatId as string | undefined) ??
      (typeof route.query.chat === 'string' ? route.query.chat : null),
    set: (id) => {
      router.push(id ? chatPath(id) : '/console/assistant')
    }
  })

  const onChatsChange = async (next: ConversationHistoryItem[]) => {
    const open = activeChat.value
    const had = copilotChats.value.some((chat) => chat.id === open)
    if (had && !next.some((chat) => chat.id === open)) await router.push('/console/assistant')
    copilotChats.value = next
  }

  const onChatRemove = (_event: MouseEvent, chat: ConversationHistoryItem) =>
    onChatsChange(copilotChats.value.filter((entry) => entry.id !== chat.id))

  const onProjectRemove = (_event: MouseEvent, entry: ConversationHistoryProject) => {
    copilotProjects.value = copilotProjects.value.filter((item) => item.id !== entry.id)
  }

  const onChatCreate = (_event: MouseEvent, project?: ConversationHistoryProject) => {
    newChatProject.value = project?.id ?? ''
    router.push('/console/assistant')
  }

  const onChatShare = async (_event: Event, chat: ConversationHistoryItem) => {
    const { href } = router.resolve(chatPath(chat.id))
    if (await copyText(new URL(href, globalThis.location.origin).href))
      toast.success('Link copied.', { closable: true })
    else toast.error('The link could not be copied.', { closable: true })
  }

  const projectOpen = ref(false)
  const project = ref<ConversationHistoryProject | null>(null)

  const openProject = (entry: ConversationHistoryProject | null) => {
    project.value = entry
    projectOpen.value = true
  }

  const saveProject = (title: string) => {
    if (project.value) renameProject(project.value.id, title)
    else createProject(title)
  }

  const switchAccounts = computed(() =>
    coloredHierarchy.value.map(({ id, name, type, parentId, colors }) => ({
      id,
      clientId: id,
      name,
      type,
      parentId,
      colors
    }))
  )

  const workspaceKey = computed<string>({
    get: () => currentWorkspaceId.value,
    set: (id) => {
      onSwitch(id)
    }
  })

  const onSwitch = async (id: string) => {
    const target = findAccount(id)
    if (!target) return
    if (!workspaceIn(id)) {
      toast.info(`${target.name} has no workspace yet.`, {
        closable: true,
        actions: [{ label: 'Create workspace', onClick: () => openWorkspaceCreate(id) }]
      })
      return
    }
    if (!(await reaches(router, '/console'))) return
    switchWorkspace(id)
    toast.success(`Switched to ${target.name}.`)
  }

  const mounted = reactive({
    project: false,
    switch: false,
    organization: false,
    group: false,
    workspace: false,
    assistant: panels.assistant.open,
    events: panels.events.open
  })
  watch(
    () => panels.assistant.open,
    (open) => open && (mounted.assistant = true)
  )
  watch(
    () => panels.events.open,
    (open) => open && (mounted.events = true)
  )
  watch(projectOpen, (open) => open && (mounted.project = true))
  watch(workspaceSwitchOpen, (open) => open && (mounted.switch = true))
  watch(organizationCreateOpen, (open) => open && (mounted.organization = true))
  watch(groupCreateOpen, (open) => open && (mounted.group = true))
  watch(workspaceCreateOpen, (open) => open && (mounted.workspace = true))

  useShortcuts({
    keys: 'meta+o',
    label: 'Switch account',
    handler: (event) => {
      event.preventDefault()
      workspaceSwitchOpen.value = !workspaceSwitchOpen.value
    }
  })

  const onAccountSelect = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    const key = String(value)
    if (key === 'shortcuts') settings.shortcuts = !settings.shortcuts
    if (key === 'upgrade') router.push(ACCOUNT_ROUTES.upgrade)
    if (key === 'switch-account') workspaceSwitchOpen.value = true
    if (key === 'manage-resources') router.push('/console/settings/organization')
    if (key === 'create-organization') openOrganizationCreate()
    if (key === 'create-workspace') openWorkspaceCreate(currentOrganization.value?.id ?? '')
    if (key.startsWith('organization:')) onSwitch(key.slice('organization:'.length))
  }

  const onSearchSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    const [scope, ...rest] = String(value).split(':')
    const id = rest.join(':')
    if (scope === 'recent') router.push(`/console/resources/${id}`)
    if (scope === 'chat') router.push(chatPath(id))
    if (scope === 'page') router.push(id)
    if (value === 'action:create') router.push('/console/resources/new')
  }
</script>

<template>
  <ShellConsole
    class="max-h-(--demo-viewport-height)"
    :navigation="navigation"
    :active-key="copilot ? 'ai' : (route.meta.activeKey ?? '')"
    :breadcrumbs="breadcrumbs"
    :account="shellAccount"
    :recents="recents"
    :create-items="CREATE_ITEMS"
    create-href="/console/resources/new"
    agent-href="/console/assistant"
    :agent-panel="assistantDocked"
    v-model:agent-open="agentOpen"
    :account-items="accountItems"
    docs-href="https://example.com/docs"
    :hierarchy="switchAccounts"
    :limits="sampleLimits"
    :agent-prompt="sampleAgentPrompt"
    :chats="copilotChats"
    v-model:active-chat-key="activeChat"
    v-model:workspace-key="workspaceKey"
    v-model:agent-setup="settings.agentSetup"
    @account-select="onAccountSelect"
    @sign-out="router.push(ACCOUNT_ROUTES.logout)"
    @search-select="onSearchSelect"
    @chat-create="onChatCreate"
  >
    <template #activity-panel="{ id, closeNavigation }">
      <AgentHistory
        v-if="id === 'ai'"
        v-model="activeChat"
        :items="copilotChats"
        :now="sampleAgentHistoryNow"
        v-model:projects="copilotProjects"
        v-model:open-keys="copilotOpenKeys"
        v-model:open-section-keys="copilotOpenSections"
        @update:items="onChatsChange"
        @create="
          (event, entry) => {
            onChatCreate(event, entry)
            closeNavigation()
          }
        "
        @remove="onChatRemove"
        @project-remove="onProjectRemove"
        @item-share="onChatShare"
        @project-create="openProject(null)"
        @project-settings-open="(_event, entry) => openProject(entry)"
      />
    </template>

    <template #docked-panels>
      <AssistantPanel v-if="assistantDocked && mounted.assistant" />
      <EventsPanel v-if="eventsDocked && mounted.events" />
    </template>

    <template #search>
      <template v-if="copilot">
        <Command.Group label="Chats">
          <Command.Item
            v-for="chat in copilotChats"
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
        <Command.Group label="Console">
          <Command.Item
            v-for="page in CONSOLE_PAGES"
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
      </template>
    </template>

    <RouterView />
    <RouterView name="dialog" />
    <AiChatNameDialog
      v-if="copilot || projectOpen || mounted.project"
      v-model:open="projectOpen"
      :title="project ? 'Project settings' : 'New project'"
      label="Project name"
      :confirm-label="project ? 'Save' : 'Create project'"
      :value="project?.title ?? ''"
      @save="saveProject"
    />
    <WorkspaceSwitchDialog v-if="workspaceSwitchOpen || mounted.switch" />
    <OrganizationCreateDrawer v-if="organizationCreateOpen || mounted.organization" />
    <GroupCreateDrawer v-if="groupCreateOpen || mounted.group" />
    <WorkspaceCreateDrawer v-if="workspaceCreateOpen || mounted.workspace" />
  </ShellConsole>
</template>
