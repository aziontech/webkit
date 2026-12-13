<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Command from '@aziontech/ui/command'
  import ConsoleLayoutRoot, {
    type BreadcrumbItemData,
    type ConsoleLayoutAccount,
    type ConsoleLayoutNavGroup
  } from '@aziontech/ui/console-layout-root'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { useColorMode } from '@aziontech/ui/use-color-mode'
  import { computed } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'
  import { sampleAccount, sampleNavigation, sampleRecents } from './shell-console.sample'
  import ConsoleAccountMenu from './shell-console-console-account-menu.vue'
  import ConsoleHeaderActions from './shell-console-console-header-actions.vue'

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

  export type ShellConsoleLabels = Partial<ConsoleCopy>

  export interface ShellConsoleProps {
    /** Accessible name of the tools region the tools slot fills. */
    toolsLabel?: string
    /** The rail's navigation tree. Left out, the sample console tree renders. */
    navigation?: ConsoleLayoutNavGroup[]
    /** Id of the current navigation row. Empty matches the current route against each row's href. */
    activeKey?: string
    /** The header trail; the last crumb is the current page and has no href. */
    breadcrumbs?: BreadcrumbItemData[]
    /** Where Create links when it has no menu. */
    createHref?: string
    /** Where Agent links; empty leaves Agent out, for a console with no assistant. */
    agentHref?: string
    /** Entries of the Create menu; empty keeps Create a single link to createHref. */
    createItems?: ShellConsoleCreateItem[]
    /** The account menu's first group. Left out, Account settings and Personal tokens render. */
    accountItems?: ShellConsoleAccountItem[]
    /** Where the account menu's Docs item links; empty keeps it a plain item. */
    docsHref?: string
    /** The signed-in account at the rail's foot. Left out, the sample account renders. */
    account?: ConsoleLayoutAccount
    /** The pages the search palette lists under Recents. Left out, the sample renders. */
    recents?: ShellConsoleRecent[]
    /** The system status at the account menu's foot. Left out, All systems operational renders; null leaves the foot out. */
    systemStatus?: ShellConsoleSystemStatus | null
    /** Copy that replaces the English defaults, key by key. */
    labels?: ShellConsoleLabels
  }

  const props = withDefaults(defineProps<ShellConsoleProps>(), {
    toolsLabel: '',
    navigation: () => sampleNavigation,
    activeKey: '',
    breadcrumbs: () => [],
    createHref: '/create',
    agentHref: '/assistant',
    createItems: () => [],
    accountItems: undefined,
    docsHref: '',
    account: () => sampleAccount,
    recents: () => sampleRecents,
    systemStatus: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'sign-out': [event: MouseEvent | KeyboardEvent]
    'create-select': [event: MouseEvent | KeyboardEvent, value: string | number]
    'account-select': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    'search-select': [event: MouseEvent | KeyboardEvent, value: string | number]
  }>()

  const toolsOpen = defineModel<boolean>('toolsOpen', { default: false })

  defineSlots<{
    /** The page body; a stand-in list page when empty. */
    default(): unknown
    /** Header actions after Create and Agent. */
    actions(props: { compact: boolean }): unknown
    /** Content before the breadcrumbs in the header. */
    'header-leading'(props: { compact: boolean }): unknown
    /** Content under the wordmark in the rail. */
    'sidebar-header'(props: { compact: boolean }): unknown
    /** Flash messages above the page body. */
    notifications(): unknown
    /** The tools region beside the content. */
    tools(): unknown
    /** Palette groups of the app, listed before Recents. */
    search(props: { query: string }): unknown
  }>()

  const { mode: theme } = useColorMode()

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const currentId = computed(
    () => props.activeKey || (props.navigation === sampleNavigation ? 'applications' : '')
  )

  const status = computed<ShellConsoleSystemStatus | null>(() =>
    props.systemStatus === undefined
      ? { severity: 'success', label: copy.value.systemsOperational }
      : props.systemStatus
  )

  const accountMenuItems = computed<ShellConsoleAccountItem[]>(
    () =>
      props.accountItems ?? [
        { value: 'settings', label: copy.value.accountSettings, icon: 'az az-settings' },
        { value: 'personal-tokens', label: copy.value.personalTokens, icon: 'az az-key' }
      ]
  )

  const onSearchSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    if (value === 'action:theme') theme.value = theme.value === 'dark' ? 'light' : 'dark'
    else emit('search-select', event, value)
  }

  const onAccountSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'logout') emit('sign-out', event)
    else if (value === 'theme:system' || value === 'theme:dark' || value === 'theme:light')
      theme.value = value.slice('theme:'.length) as typeof theme.value
    else emit('account-select', event, value)
  }
</script>

<template>
  <ConsoleLayoutRoot
    data-block="shell/shell-console"
    :navigation="navigation"
    :account="account"
    :active-key="currentId"
    :breadcrumbs="breadcrumbs"
    v-model:tools-open="toolsOpen"
    :tools-label="toolsLabel"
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
        :agent-href="agentHref"
        :create-items="createItems"
        :labels="labels"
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
          {{ copy.createApplication }}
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

    <template #account-menu>
      <ConsoleAccountMenu
        :account="account"
        :items="accountMenuItems"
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
