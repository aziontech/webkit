<script setup lang="ts">
  import Command from '@aziontech/ui/command'
  import type { BreadcrumbItemData } from '@aziontech/ui/console-layout-root'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { computed, defineAsyncComponent } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ShellConsole, {
    type ShellConsoleAccountItem,
    type ShellConsoleCreateItem,
    type ShellConsoleRecent
  } from '../blocks/shell-console.vue'
  import { copilotChats, copilotOpenKeys, copilotProjects } from '../lib/copilot-chats'
  import { useInAppLinks } from '../lib/in-app-links'
  import { ACCOUNT_ROUTES, navigation } from '../lib/navigation'
  import { settings } from '../lib/settings'
  import { account, resources } from '../lib/store'

  const AgentHistory = defineAsyncComponent(
    () => import('../blocks/shell-console-parts-agent-history.vue')
  )

  const CONSOLE_PAGES = [
    { label: 'Resources', icon: 'az az-box', href: '/app/resources' },
    { label: 'Profile', icon: 'az az-user', href: '/app/profile' },
    { label: 'Account settings', icon: 'az az-settings', href: '/app/settings' }
  ]

  const CREATE_ITEMS: ShellConsoleCreateItem[] = [
    { value: 'resource', label: 'Resource', href: '/app/resources/new' },
    { value: 'ticket', label: 'Ticket', href: '/app/support/tickets/new' }
  ]

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const copilot = computed(() => route.meta.shell === 'copilot')
  const breadcrumbs = computed(() => (route.meta.breadcrumbs ?? []) as BreadcrumbItemData[])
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
    get: () => (route.params.chatId as string | undefined) ?? null,
    set: (id) => {
      router.push(id ? `/app/assistant/c/${id}` : '/app/assistant')
    }
  })

  const onAccountSelect = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'shortcuts') settings.shortcuts = !settings.shortcuts
    if (value === 'upgrade') router.push(ACCOUNT_ROUTES.upgrade)
  }

  const onSearchSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    const [scope, ...rest] = String(value).split(':')
    const id = rest.join(':')
    if (scope === 'recent') router.push(`/app/resources/${id}`)
    if (scope === 'chat') router.push(`/app/assistant/c/${id}`)
    if (scope === 'page') router.push(id)
    if (value === 'action:create') router.push('/app/resources/new')
  }
</script>

<template>
  <ShellConsole
    class="max-h-(--demo-viewport-height)"
    :navigation="copilot ? [] : navigation"
    :active-key="route.meta.activeKey ?? ''"
    :breadcrumbs="breadcrumbs"
    :account="shellAccount"
    :recents="recents"
    :create-items="CREATE_ITEMS"
    create-href="/app/resources/new"
    agent-href="/app/assistant"
    :account-items="accountItems"
    docs-href="https://example.com/docs"
    @account-select="onAccountSelect"
    @sign-out="router.push(ACCOUNT_ROUTES.logout)"
    @search-select="onSearchSelect"
  >
    <template
      v-if="copilot"
      #sidebar-header
    >
      <AgentHistory
        v-model="activeChat"
        v-model:items="copilotChats"
        v-model:projects="copilotProjects"
        v-model:open-keys="copilotOpenKeys"
        @create="router.push('/app/assistant')"
      />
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
  </ShellConsole>
</template>
