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
  import PageHeader from '@aziontech/ui/page-header'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { useColorMode } from '@aziontech/ui/use-color-mode'
  import { computed } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'
  import type { ShellConsoleSwitchAccount } from './shell-console.console-types'
  import ConsoleAccountMenu from './shell-console-console-account-menu.vue'
  import ConsoleHeaderActions from './shell-console-console-header-actions.vue'
  import ConsoleSidebarFoot from './shell-console-console-sidebar-foot.vue'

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

  /** An entry of the Create menu in the header. */
  export interface ShellConsoleCreateItem {
    /** Value emitted with `create-select` when the entry is chosen. */
    value: string
    /** The entry's text. */
    label: string
    /** Icon class shown before the label. */
    icon?: string
    /** Destination URL; the entry renders as a link that still emits `create-select`. */
    href?: string
  }

  /** An entry of the account menu's first group. */
  export interface ShellConsoleAccountItem {
    /** Value emitted with `account-select` when the entry is chosen. */
    value: string
    /** The entry's text. */
    label: string
    /** Icon class shown after the label. */
    icon?: string
    /** Destination URL; the entry renders as a link that still emits `account-select`. */
    href?: string
    /** A checkbox entry that keeps the menu open, such as a preference toggle. */
    type?: 'checkbox'
    /** Whether a checkbox entry is checked. */
    selected?: boolean
  }

  /** The status page's summary at the foot of the account menu. */
  export interface ShellConsoleSystemStatus {
    /** Colour meaning of the summary: success while every system is up. */
    severity: StatusIndicatorSeverity
    /** The summary, a short state such as All systems operational. */
    label: string
  }

  /** One metered resource of the plan, listed in the Plan usage popover. */
  export interface ShellConsoleLimit {
    /** Stable key. */
    id: string
    /** What is metered. */
    label: string
    /** How much of it the account has used this cycle. */
    used: number
    /** How much the plan includes. */
    included: number
    /** The unit both amounts are in: `M` joins the number (`82M`), any other follows it (`88 GB`). */
    unit: string
  }

  export type ShellConsoleLabels = Partial<ConsoleCopy>

  export interface ShellConsoleProps {
    /** Accessible name of the tools region the tools slot fills. */
    toolsLabel?: string
    /** The rail's navigation tree; empty leaves the rail without rows. */
    navigation?: ConsoleLayoutNavGroup[]
    /** Id of the current navigation row. Empty matches the current route against each row's href. */
    activeKey?: string
    /** The header trail; the last crumb is the current page and has no href. */
    breadcrumbs?: BreadcrumbItemData[]
    /** Where Create links when it has no menu; empty keeps it a button that only emits `create`. */
    createHref?: string
    /** Where Agent links; empty leaves Agent out, for a console with no assistant. */
    agentHref?: string
    /** Agent opens and closes the assistant's panel in `docked-panels` (`v-model:agent-open`); while the header is compact it stays the link of `agentHref`. */
    agentPanel?: boolean
    /** Entries of the Create menu; empty keeps Create a single link to createHref. */
    createItems?: ShellConsoleCreateItem[]
    /** The account menu's first group. Left out, Account settings and Personal Tokens render. */
    accountItems?: ShellConsoleAccountItem[]
    /** Where the account menu's Docs item links; empty keeps it a plain item. */
    docsHref?: string
    /** The signed-in account at the rail's foot, with the account menu; left out, the rail shows no account. */
    account?: ConsoleLayoutAccount
    /** The pages the search palette lists under Recents; empty leaves Recents out. */
    recents?: ShellConsoleRecent[]
    /** The system status at the account menu's foot. Left out, All systems operational renders; null leaves the foot out. */
    systemStatus?: ShellConsoleSystemStatus | null
    /** The AI chats the AI panel of the activity bar lists. */
    chats?: ConversationHistoryItem[]
    /** Reference time for the ages of the AI chats, as ISO 8601. Empty uses the nearest ConfigProvider now, then the current time. */
    now?: string
    /** The plan's metered resources, in the Plan usage popover at the foot of the sidebar; empty hides the item. */
    limits?: ShellConsoleLimit[]
    /** Where the Plan usage item leads: the app's usage page. */
    usageHref?: string
    /** The prompt Set up your coding agent copies, above Plan usage at the foot of the sidebar; empty hides the button. */
    agentPrompt?: string
    /** The account tree (organizations, groups and workspaces) behind the account menu's Organization row; empty hides the row. */
    hierarchy?: ShellConsoleSwitchAccount[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: ShellConsoleLabels
  }

  const props = withDefaults(defineProps<ShellConsoleProps>(), {
    toolsLabel: '',
    navigation: () => [],
    activeKey: '',
    breadcrumbs: () => [],
    createHref: '/create',
    agentHref: '/assistant',
    agentPanel: false,
    createItems: () => [],
    accountItems: undefined,
    docsHref: '',
    account: undefined,
    recents: () => [],
    systemStatus: undefined,
    chats: () => [],
    now: '',
    limits: () => [],
    usageHref: '/settings/usage',
    agentPrompt: '',
    hierarchy: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Log out in the account menu. */
    'sign-out': [event: MouseEvent | KeyboardEvent]
    /** Create in the header or the palette's Create action, when Create has no menu. */
    create: [event: MouseEvent | KeyboardEvent]
    /** An entry of the Create menu (`createItems`). */
    'create-select': [event: MouseEvent | KeyboardEvent, value: string]
    /**
     * Any other account menu value (`profile`, `settings`, `personal-tokens`, `docs`, `upgrade`;
     * from the Organization sub-menu `organization:` and the ID, `switch-account`, `manage-resources`, `create-organization`).
     */
    'account-select': [event: MouseEvent | KeyboardEvent, value: string]
    /** Any other palette value (`recent:` or `action:` and an ID) for the app to route. */
    'search-select': [event: MouseEvent | KeyboardEvent, value: string]
    /** New chat in the AI panel: the app opens an empty conversation. */
    'chat-create': [event: MouseEvent]
    /** Upgrade plan in Plan usage: the app opens its plans. */
    upgrade: [event: MouseEvent]
    /** Set up your coding agent copied its prompt. */
    'agent-prompt-copy': [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  const toolsOpen = defineModel<boolean>('toolsOpen', { default: false })

  /** Whether the assistant's panel is open; with `agent-panel`, Agent in the header opens and closes it. */
  const agentOpen = defineModel<boolean>('agentOpen', { default: false })

  /** Whether the sidebar column is open on wide layouts; false leaves the activity bar alone. */
  const navigationOpen = defineModel<boolean>('navigationOpen', { default: true })

  /** The navigation group open beside the activity bar (`ai` for the chats); empty follows the current page. */
  const activityKey = defineModel<string>('activityKey', { default: '' })

  /** The chat open in the AI panel; null starts a new one. */
  const activeChatKey = defineModel<string | null>('activeChatKey', { default: null })

  /** Id of the account in `hierarchy` the console works in; the account menu's Organization row names its organization and it. */
  const workspaceKey = defineModel<string>('workspaceKey', { default: '' })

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
    /** The panel beside the activity bar for a navigation group with no rows (`ai`); left out, the AI chats render. */
    'activity-panel'(props: { id: string; compact: boolean; closeNavigation: () => void }): unknown
    /** Pinned content at the foot of the sidebar, in place of Set up your coding agent and Plan usage; rail is true while the content sits in the activity bar. */
    'sidebar-secondary'(props: { rail: boolean; compact: boolean }): unknown
    /** Flash messages above the page body. */
    notifications(): unknown
    /** The tools region beside the content. */
    tools(): unknown
    /** The docked panels of the app, such as the assistant and Events: they stay while the page changes. */
    'docked-panels'(): unknown
    /** Palette groups of the app, listed before Recents. */
    search(props: { query: string }): unknown
  }>()

  const { mode: theme, resolved: themeOnScreen } = useColorMode()

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const status = computed<ShellConsoleSystemStatus | null>(() =>
    props.systemStatus === undefined
      ? { severity: 'success', label: copy.value.systemsOperational }
      : props.systemStatus
  )

  const accountMenuItems = computed<ShellConsoleAccountItem[]>(
    () =>
      props.accountItems ?? [
        { value: 'profile', label: copy.value.profile, icon: 'az az-user' },
        { value: 'settings', label: copy.value.accountSettings, icon: 'az az-settings' },
        { value: 'personal-tokens', label: copy.value.personalTokens, icon: 'az az-key' }
      ]
  )

  const showFoot = computed(
    () => props.limits.length > 0 || (props.agentPrompt !== '' && agentSetup.value)
  )

  const onSearchSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'action:theme') theme.value = themeOnScreen.value === 'dark' ? 'light' : 'dark'
    else if (value === 'action:create') emit('create', event)
    else emit('search-select', event, String(value))
  }

  const onAccountSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'logout') emit('sign-out', event)
    else emit('account-select', event, String(value))
  }
</script>

<template>
  <ConsoleLayoutRoot
    data-block="shell/shell-console"
    :navigation="navigation"
    :account="account"
    :active-key="activeKey"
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

    <template #activity-panel="{ id, compact, closeNavigation }">
      <slot
        v-if="$slots['activity-panel']"
        name="activity-panel"
        :id="id"
        :compact="compact"
        :close-navigation="closeNavigation"
      />
      <ConversationHistory
        v-else-if="id === 'ai'"
        v-model="activeChatKey"
        :aria-label="copy.aiChats"
        :items="chats"
        :now="now || undefined"
        creatable
        show-time
        @create="(event: MouseEvent) => emit('chat-create', event)"
      />
    </template>

    <template
      v-if="$slots['sidebar-secondary'] || showFoot"
      #sidebar-secondary="{ rail, compact }"
    >
      <slot
        name="sidebar-secondary"
        :rail="rail"
        :compact="compact"
      >
        <ConsoleSidebarFoot
          v-model:agent-setup="agentSetup"
          :rail="rail"
          :compact="compact"
          :navigation-open="navigationOpen"
          :agent-prompt="agentPrompt"
          :limits="limits"
          :usage-href="usageHref"
          :labels="labels"
          @upgrade="(event) => emit('upgrade', event)"
          @agent-prompt-copy="(event, value) => emit('agent-prompt-copy', event, value)"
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
      <ConsoleHeaderActions
        :compact="compact"
        :create-href="createHref"
        v-model:agent-open="agentOpen"
        :agent-href="agentHref"
        :agent-panel="agentPanel"
        :create-items="createItems"
        :labels="labels"
        @create="(event) => emit('create', event)"
        @create-select="(event, value) => emit('create-select', event, value)"
      />
      <slot
        name="actions"
        :compact="compact"
      />
    </template>

    <template #search="{ query }">
      <slot
        name="search"
        :query="query"
      />
      <Command.Group
        v-if="!query"
        :label="copy.recents"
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
      <Command.Group :label="copy.actions">
        <Command.Item value="action:create">
          <template #leading>
            <i
              class="az az-circle-plus"
              aria-hidden="true"
            />
          </template>
          {{ copy.create }}
        </Command.Item>
        <Command.Item value="action:theme">
          <template #leading>
            <i
              class="az az-moon"
              aria-hidden="true"
            />
          </template>
          {{ copy.switchTheme }}
        </Command.Item>
      </Command.Group>
    </template>

    <template
      v-if="account"
      #account-menu
    >
      <ConsoleAccountMenu
        v-model:theme="theme"
        :account="account"
        :items="accountMenuItems"
        :hierarchy="hierarchy"
        :workspace-key="workspaceKey"
        :docs-href="docsHref"
        :system-status="status"
        :labels="labels"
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

    <template
      v-if="$slots['docked-panels']"
      #docked-panels
    >
      <slot name="docked-panels" />
    </template>

    <slot>
      <div class="layout-boundary">
        <div class="layout-column flex flex-col gap-(--layout-group-gap)">
          <PageHeader
            :title="copy.pageTitle"
            :description="copy.pageDescription"
          >
            <template #actions>
              <Button
                :label="copy.documentation"
                :aria-label="copy.documentationNewTab"
                icon="az az-book"
                variant="outline"
                size="medium"
                href="https://www.azion.com/en/documentation/"
                target="_blank"
              />
              <Button
                :label="copy.createApplication"
                icon="az az-plus"
                variant="outline"
                size="medium"
                :href="createHref"
              />
            </template>
          </PageHeader>

          <Card :padded="false">
            <template #default>
              <div
                class="flex min-h-(--container-3xs) items-center justify-center text-body-sm text-(--text-muted)"
              >
                {{ copy.pageBodyPlaceholder }}
              </div>
            </template>
          </Card>
        </div>
      </div>
    </slot>
  </ConsoleLayoutRoot>
</template>
