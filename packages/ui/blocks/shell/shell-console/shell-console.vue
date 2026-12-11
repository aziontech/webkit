<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Command from '@aziontech/ui/command'
  import ConsoleLayoutRoot, {
    type BreadcrumbItemData,
    type ConsoleLayoutAccount,
    type ConsoleLayoutNavGroup
  } from '@aziontech/ui/console-layout-root'
  import ConversationHistory, {
    type ConversationHistoryItem
  } from '@aziontech/ui/conversation-history'
  import HighlightButton from '@aziontech/ui/highlight-button'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import { Toaster } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useColorMode } from '@aziontech/ui/use-color-mode'
  import { computed, nextTick, ref } from 'vue'

  import AccountMenu from './parts/account-menu.vue'
  import SidebarAgentSetup from './parts/sidebar-agent-setup.vue'
  import SidebarLimits from './parts/sidebar-limits.vue'
  import {
    sampleAccount,
    sampleAgentPrompt,
    sampleChats,
    sampleChatsNow,
    sampleLimits,
    sampleNavigation,
    sampleRecents,
    sampleSwitchAccounts,
    sampleWorkspaceKey,
    type ShellConsoleLimit,
    type ShellConsoleSwitchAccount
  } from './sample'

  /** A page the search palette lists under Recents. */
  export interface ShellConsoleRecent {
    /** Stable key; the palette value is `recent:` followed by it. */
    id: string
    /** The resource name. */
    label: string
    /** Icon class of the resource kind. */
    icon: string
    /** The resource kind, shown after the name. */
    type: string
  }

  export interface ShellConsoleProps {
    /** Accessible name of the tools region the tools slot fills. */
    toolsLabel?: string
    /** The rail's navigation tree. Left out, the sample console tree renders. */
    navigation?: ConsoleLayoutNavGroup[]
    /** The signed-in account at the rail's foot. Left out, the sample account renders. */
    account?: ConsoleLayoutAccount
    /** The pages the search palette lists under Recents. Left out, the sample renders. */
    recents?: ShellConsoleRecent[]
    /** Id of the rail item to mark current. Left out, the layout follows the route (the sample tree marks Applications). */
    activeId?: string
    /** The trail of the current page, for example from route meta; a page may replace it with `ConsoleLayout.Breadcrumb`. */
    breadcrumbs?: BreadcrumbItemData[]
    /** The AI chats the AI panel lists. Left out, the sample chats render. */
    chats?: ConversationHistoryItem[]
    /** The plan's metered resources, shown in the Plan usage popover at the foot of the sidebar. Left out, the sample limits render; an empty list hides the item. */
    limits?: ShellConsoleLimit[]
    /** Where the Plan usage item leads: the app's usage page. */
    usageHref?: string
    /** The prompt the Set up your coding agent button copies, above Plan usage at the foot of the sidebar. Left out, the sample prompt; an empty string hides the button. */
    agentPrompt?: string
    /** The account tree (organizations, groups and workspaces) behind the account menu's Organization row and its sub-menu. Left out, the sample tree renders; an empty list hides the row. */
    hierarchy?: ShellConsoleSwitchAccount[]
  }

  const props = withDefaults(defineProps<ShellConsoleProps>(), {
    toolsLabel: '',
    navigation: undefined,
    account: () => sampleAccount,
    recents: () => sampleRecents,
    activeId: undefined,
    breadcrumbs: () => [],
    chats: () => sampleChats,
    limits: () => sampleLimits,
    usageHref: '/settings/usage',
    agentPrompt: sampleAgentPrompt,
    hierarchy: () => sampleSwitchAccounts
  })

  const emit = defineEmits<{
    /** Log out in the account menu. */
    'sign-out': [event: MouseEvent | KeyboardEvent]
    /** Create in the header or the palette's Create action: the app opens its creation hub. */
    create: [event: MouseEvent | KeyboardEvent]
    /** Any other palette value (`recent:<id>`, `action:<id>`) for the app to route. */
    'search-select': [event: MouseEvent | KeyboardEvent, value: string]
    /** Any other account menu value (`profile`, `settings`, `personal-tokens`, `docs`, `upgrade`; from the Organization sub-menu `organization:<id>`, `switch-account`, `manage-resources`, `create-organization`). */
    'account-select': [event: MouseEvent | KeyboardEvent, value: string]
    /** New chat in the AI panel: the app opens an empty conversation. */
    'chat-create': [event: MouseEvent]
    /** Upgrade plan in Plan usage: the app opens its plans. */
    upgrade: [event: MouseEvent]
    /** Set up your coding agent at the foot of the sidebar copied its prompt. */
    'agent-prompt-copy': [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  const toolsOpen = defineModel<boolean>('toolsOpen', { default: false })

  /** Whether the rail is expanded on wide layouts; false collapses it to its icon rail. */
  const navigationOpen = defineModel<boolean>('navigationOpen', { default: true })

  /** The navigation group open in the panel beside the activity bar (`ai` for the chats); empty follows the current page. */
  const activityKey = defineModel<string>('activityKey', { default: '' })

  /** The chat open in the AI panel; null starts a new one. */
  const activeChatKey = defineModel<string | null>('activeChatKey', { default: null })

  /** Id of the account in `hierarchy` the console works in; the account menu's Organization row names its organization and it. Left out, the sample workspace. */
  const workspaceKey = defineModel<string>('workspaceKey', { default: sampleWorkspaceKey })

  /** Whether Set up your coding agent shows at the foot of the sidebar; Dismiss sets it to false, so persist it to remove the button for good. */
  const agentSetup = defineModel<boolean>('agentSetup', { default: true })

  defineSlots<{
    /** The page body; a stand-in list page when empty. */
    default(): unknown
    /** Header actions after Create and Agent. */
    actions(props: { compact: boolean }): unknown
    /** Content before the breadcrumbs in the header. */
    'header-leading'(props: { compact: boolean }): unknown
    /** Content under the wordmark in the rail. */
    'sidebar-header'(props: { compact: boolean }): unknown
    /** Pinned content at the foot of the sidebar, in place of Set up your coding agent and Plan usage; rail is true while the sidebar is collapsed and the content sits in the icon bar. */
    'sidebar-secondary'(props: { rail: boolean; compact: boolean }): unknown
    /** Flash messages above the page body. */
    notifications(): unknown
    /** The tools region beside the content. */
    tools(): unknown
  }>()

  const { mode: theme } = useColorMode()

  const navigation = computed(() => props.navigation ?? sampleNavigation)
  const activeId = computed(
    () => props.activeId ?? (props.navigation === undefined ? 'applications' : undefined)
  )

  const onSearchSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'action:theme') theme.value = theme.value === 'dark' ? 'light' : 'dark'
    else if (value === 'action:create') emit('create', event)
    else emit('search-select', event, String(value))
  }

  const secondaryEl = ref<HTMLElement | null>(null)

  const onAgentSetupClose = async () => {
    agentSetup.value = false
    await nextTick()
    secondaryEl.value?.querySelector<HTMLElement>('button, a[href]')?.focus()
  }

  const onAccountSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'logout') emit('sign-out', event)
    else emit('account-select', event, String(value))
  }
</script>

<template>
  <ConsoleLayoutRoot
    :navigation="navigation"
    :account="account"
    :active-id="activeId"
    :breadcrumbs="breadcrumbs"
    v-model:tools-open="toolsOpen"
    v-model:navigation-open="navigationOpen"
    v-model:activity-key="activityKey"
    :tools-label="toolsLabel"
    activity-bar
    @search-select="onSearchSelect"
    @account-select="onAccountSelect"
  >
    <template
      v-if="$slots['sidebar-header']"
      #sidebar-header="{ compact }"
    >
      <slot
        name="sidebar-header"
        :compact="compact"
      />
    </template>

    <template #activity-panel="{ id }">
      <ConversationHistory
        v-if="id === 'ai'"
        v-model="activeChatKey"
        aria-label="AI chats"
        :items="chats"
        :now="sampleChatsNow"
        creatable
        show-time
        @create="(event) => emit('chat-create', event)"
      />
    </template>

    <template
      v-if="$slots['sidebar-secondary'] || limits.length || (agentPrompt && agentSetup)"
      #sidebar-secondary="{ rail, compact }"
    >
      <slot
        name="sidebar-secondary"
        :rail="rail"
        :compact="compact"
      >
        <div
          v-if="!compact && rail"
          ref="secondaryEl"
          class="flex flex-col items-center gap-(--spacing-xs)"
        >
          <SidebarAgentSetup
            v-if="agentPrompt && agentSetup && !navigationOpen"
            :prompt="agentPrompt"
            rail
            @copy="(event, value) => emit('agent-prompt-copy', event, value)"
            @close="onAgentSetupClose"
          />
          <SidebarLimits
            v-if="limits.length"
            :limits="limits"
            :href="usageHref"
            @upgrade="(event) => emit('upgrade', event)"
          />
        </div>
        <SidebarAgentSetup
          v-else-if="!compact && agentPrompt && agentSetup"
          :prompt="agentPrompt"
          @copy="(event, value) => emit('agent-prompt-copy', event, value)"
          @close="onAgentSetupClose"
        />
      </slot>
    </template>

    <template
      v-if="$slots['header-leading']"
      #header-leading="{ compact }"
    >
      <slot
        name="header-leading"
        :compact="compact"
      />
    </template>

    <template #actions="{ compact }">
      <template v-if="compact">
        <Tooltip
          content="Create"
          side="bottom"
        >
          <IconButton
            icon="az az-circle-plus"
            variant="primary"
            size="medium"
            aria-label="Create"
            @click="emit('create', $event)"
          />
        </Tooltip>
        <Tooltip
          content="Agent"
          side="bottom"
        >
          <IconButton
            icon="az az-ask-azion"
            variant="outline"
            size="medium"
            aria-label="Agent"
            href="/assistant"
          />
        </Tooltip>
      </template>
      <template v-else>
        <Button
          label="Create"
          variant="primary"
          size="medium"
          icon="az az-circle-plus"
          @click="emit('create', $event)"
        />
        <HighlightButton
          label="Agent"
          size="medium"
          icon="az az-ask-azion"
          href="/assistant"
        />
      </template>
      <slot
        name="actions"
        :compact="compact"
      />
    </template>

    <template #search="{ query }">
      <Command.Group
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
          Create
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
      <AccountMenu
        v-model:theme="theme"
        :account="account"
        :hierarchy="hierarchy"
        :workspace-key="workspaceKey"
      />
    </template>

    <template
      v-if="$slots.notifications"
      #notifications
    >
      <slot name="notifications" />
    </template>

    <template
      v-if="$slots.tools"
      #tools
    >
      <slot name="tools" />
    </template>

    <slot>
      <div class="layout-boundary">
        <div class="layout-column flex flex-col gap-(--layout-group-gap)">
          <PageHeader
            title="Applications"
            description="Build, deploy, and manage your applications."
          >
            <template #actions>
              <Button
                label="Documentation"
                aria-label="Documentation (opens in a new tab)"
                icon="az az-book"
                variant="outline"
                size="medium"
                href="https://www.azion.com/en/documentation/"
                target="_blank"
              />
              <Button
                label="Create application"
                icon="az az-plus"
                variant="outline"
                size="medium"
              />
            </template>
          </PageHeader>

          <Card :padded="false">
            <template #default>
              <div
                class="flex min-h-(--container-3xs) items-center justify-center text-body-sm text-(--text-muted)"
              >
                The page body: view/view-table
              </div>
            </template>
          </Card>
        </div>
      </div>
    </slot>
    <Toaster position="bottom-end" />
  </ConsoleLayoutRoot>
</template>
