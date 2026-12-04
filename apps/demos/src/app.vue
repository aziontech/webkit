<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Command from '@aziontech/ui/command'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConsoleLayoutRoot, { type BreadcrumbItemData } from '@aziontech/ui/console-layout-root'
  import type { ConversationHistoryItem } from '@aziontech/ui/conversation-history'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import HighlightButton from '@aziontech/ui/highlight-button'
  import IconButton from '@aziontech/ui/icon-button'
  import ShortcutsDialog from '@aziontech/ui/shortcuts-dialog'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { ThemeSwitcherValue } from '@aziontech/ui/theme-switcher'
  import { Toaster } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { leavingLink } from '@aziontech/ui/utils/leave-link'
  import { computed, defineAsyncComponent, shallowRef, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DemoBar from './components/demo-bar.vue'
  import { account, navigation } from './lib/navigation'
  import { catalogs, resolvedTheme, settings } from './lib/settings'
  import { resources } from './lib/store'
  import { announcement, firstMeta } from './router'

  const CopilotHistory = defineAsyncComponent(() => import('./components/copilot-history.vue'))

  const consolePages = [
    { label: 'Resources', icon: 'az az-box', href: '/resources' },
    { label: 'Profile', icon: 'az az-user', href: '/profile' },
    { label: 'Preferences', icon: 'az az-settings', href: '/settings' }
  ]

  const route = useRoute()
  const router = useRouter()
  const meta = computed(() => (route.matched.length ? route.meta : firstMeta))
  const focused = computed(() => meta.value.shell === 'focused')
  const copilot = computed(() => meta.value.shell === 'copilot')
  const chats = shallowRef<ConversationHistoryItem[]>([])
  watch(
    copilot,
    async (now) => {
      if (!now || chats.value.length) return
      const { copilotChats } = await import('./lib/copilot-chats')
      chats.value = copilotChats.value
    },
    { immediate: true }
  )
  const breadcrumbs = computed(() => (meta.value.breadcrumbs ?? []) as BreadcrumbItemData[])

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
    if (scope === 'recent') router.push(`/resources/${id}`)
    if (scope === 'chat') router.push(`/assistant/c/${id}`)
    if (scope === 'page') router.push(String(value).slice('page:'.length))
    if (value === 'action:create') router.push('/resources/new')
    if (value === 'action:theme') theme.value = resolvedTheme.value === 'dark' ? 'light' : 'dark'
  }

  const createItems = [
    { value: '/resources/new', label: 'Resource' },
    { value: '/support/tickets/new', label: 'Ticket' }
  ]

  // The header's Agent goes to the assistant page: a real link (it opens in a new tab, reads as a
  // link), followed with the router on a plain click.
  const AGENT_PATH = '/assistant'
  const openAgent = (event: MouseEvent) => {
    if (!leavingLink(event)) return
    event.preventDefault()
    router.push(AGENT_PATH)
  }

  const onCreateSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    router.push(String(value))
  }

  const ACCOUNT_ROUTES: Record<string, string> = {
    profile: '/profile',
    settings: '/settings',
    'api-keys': '/settings/api-keys',
    upgrade: '/onboarding/plan',
    logout: '/onboarding'
  }

  const onAccountSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'theme:system' || value === 'theme:dark' || value === 'theme:light')
      theme.value = value.slice('theme:'.length) as ThemeSwitcherValue
    if (value === 'shortcuts') settings.shortcuts = !settings.shortcuts
    const path = ACCOUNT_ROUTES[String(value)]
    if (path) router.push(path)
  }
</script>

<template>
  <ConfigProvider
    :locale="settings.locale"
    :catalogs="catalogs"
    :dir="settings.dir"
    :keyboard-shortcuts="settings.shortcuts"
    class="min-h-dvh"
  >
    <template v-if="focused">
      <RouterView />
      <ShortcutsDialog />
    </template>
    <ConsoleLayoutRoot
      v-else
      :navigation="copilot ? [] : navigation"
      :breadcrumbs="breadcrumbs"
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

      <template
        v-if="copilot"
        #sidebar-header
      >
        <CopilotHistory />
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
            label="Preferences"
          >
            <template #trailing>
              <i
                class="az az-settings"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            value="api-keys"
            label="Integration keys"
          >
            <template #trailing>
              <i
                class="az az-key"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
        <DropdownMenu.Group label="Theme">
          <DropdownMenu.Item
            value="theme:system"
            label="System"
            type="radio"
            :selected="theme === 'system'"
          >
            <template #trailing>
              <i
                class="az az-desktop"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            value="theme:dark"
            label="Dark"
            type="radio"
            :selected="theme === 'dark'"
          >
            <template #trailing>
              <i
                class="az az-moon"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            value="theme:light"
            label="Light"
            type="radio"
            :selected="theme === 'light'"
          >
            <template #trailing>
              <i
                class="az az-sun"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            value="shortcuts"
            label="Keyboard shortcuts"
            type="checkbox"
            :selected="settings.shortcuts"
          />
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

      <RouterView />
      <RouterView name="dialog" />
    </ConsoleLayoutRoot>
    <DemoBar />
    <div class="relative overflow-hidden">
      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announcement }}
      </p>
    </div>
    <Toaster position="bottom-end" />
  </ConfigProvider>
</template>
