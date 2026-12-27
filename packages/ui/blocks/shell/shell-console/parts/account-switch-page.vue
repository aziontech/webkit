<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item-root'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, onMounted, onUnmounted, ref, useId, watchEffect } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from '../console-copy'
  import {
    sampleAccountTypes as accountTypes,
    type ShellConsoleSwitchAccount as Account
  } from '../sample'
  import ShellConsole, { type ShellConsoleProps } from '../shell-console.vue'
  import AccountSwitchTable, {
    type ShellConsoleAccountRow as AccountRow
  } from './account-switch-table.vue'

  export interface AccountSwitchProps {
    /** The account tree the switch lists; empty shows that there is no account to switch to. */
    accounts?: Account[]
    /** The console around the switch: the props of the console shell (its navigation, the signed-in account, the limits). */
    shell?: ShellConsoleProps
    /** The account list is loading: the table shows its loading rows. Load it when `open` turns true. */
    loading?: boolean
    /** Why the account list failed to load; set, a danger alert with Try again replaces the table. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ConsoleCopy>
  }

  const props = withDefaults(defineProps<AccountSwitchProps>(), {
    accounts: () => [],
    shell: () => ({}),
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'sign-out': [event: MouseEvent | KeyboardEvent]
    retry: [event: MouseEvent]
    choose: [event: MouseEvent | KeyboardEvent, account: Account]
  }>()

  const switchOpen = defineModel<boolean>('open', { default: false })
  const activeKey = defineModel<string>('activeKey', { default: '' })

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const listed = computed(() => (props.loading || props.error ? [] : props.accounts))
  const childrenOf = (id: string | null) => listed.value.filter((entry) => entry.parentId === id)

  const noAccount: Account = { id: '', clientId: '', name: '', type: 'workspace', parentId: null }

  const currentAccount = ref<Account>(noAccount)
  watchEffect(() => {
    const found = activeKey.value
      ? props.accounts.find((entry) => entry.id === activeKey.value)
      : props.accounts[0]
    if (found) currentAccount.value = found
  })

  const searchId = useId()
  const accountQuery = ref('')
  const collapsed = ref(new Set<string>())
  const shortcut = ref('Ctrl+O')
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const switchLabel = computed(() =>
    shortcutsEnabled.value
      ? copy.value.switchAccountShortcut(shortcut.value)
      : copy.value.switchAccount
  )

  const matchesQuery = (entry: Account, needle: string) =>
    [entry.name, entry.id, entry.clientId].some((value) => value.toLowerCase().includes(needle))

  const subtreeMatches = (entry: Account, needle: string): boolean =>
    matchesQuery(entry, needle) ||
    childrenOf(entry.id).some((child) => subtreeMatches(child, needle))

  const accountRows = computed(() => {
    const needle = accountQuery.value.trim().toLowerCase()
    const rows: AccountRow[] = []
    const walk = (parentId: string | null, depth: number) => {
      for (const entry of childrenOf(parentId)) {
        if (needle && !subtreeMatches(entry, needle)) continue
        const hasChildren = childrenOf(entry.id).length > 0
        const expanded = Boolean(needle) || !collapsed.value.has(entry.id)
        rows.push({
          ...entry,
          depth,
          hasChildren,
          expanded,
          typeLabel: accountTypes[entry.type].label,
          typeIcon: accountTypes[entry.type].icon,
          typeSeverity: accountTypes[entry.type].severity,
          typeVariant: accountTypes[entry.type].variant
        })
        if (hasChildren && expanded) walk(entry.id, depth + 1)
      }
    }
    walk(null, 0)
    return rows
  })

  const toggleAccount = (row: AccountRow) => {
    const next = new Set(collapsed.value)
    if (next.has(row.id)) next.delete(row.id)
    else next.add(row.id)
    collapsed.value = next
  }

  const { focusUnlessTouch } = useEntryFocus()

  const openSwitch = () => {
    accountQuery.value = ''
    switchOpen.value = true
    nextTick(() => focusUnlessTouch(() => document.getElementById(searchId)?.focus()))
  }

  const chooseAccount = (event: MouseEvent | KeyboardEvent, row: Account) => {
    switchOpen.value = false
    if (row.id === currentAccount.value.id) {
      toast.info(copy.value.alreadyOnAccount(row.name))
      return
    }
    const { id, clientId, name, type, parentId, colors } = row
    emit('choose', event, { id, clientId, name, type, parentId, colors })
  }

  const onAccountSelect = (event: MouseEvent | KeyboardEvent, value: string) => {
    if (value === 'switch-account') openSwitch()
    const chosen = props.accounts.find((entry) => `organization:${entry.id}` === value)
    if (chosen) chooseAccount(event, chosen)
  }

  const isMac = () => /mac/i.test(navigator.platform || navigator.userAgent || '')

  const onShortcut = (event: KeyboardEvent) => {
    if (!shortcutsEnabled.value) return
    if (event.key?.toLowerCase() !== 'o' || event.altKey || event.shiftKey) return
    if (!(isMac() ? event.metaKey : event.ctrlKey)) return
    event.preventDefault()
    if (switchOpen.value) switchOpen.value = false
    else openSwitch()
  }

  onMounted(() => {
    if (isMac()) shortcut.value = '⌘O'
    document.addEventListener('keydown', onShortcut)
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', onShortcut)
  })
</script>

<template>
  <div data-block="shell/shell-console">
    <ShellConsole
      v-bind="shell"
      :labels="labels"
      :hierarchy="accounts"
      :workspace-key="currentAccount.id"
      @account-select="onAccountSelect"
      @sign-out="(event) => emit('sign-out', event)"
    >
      <template #sidebar-header="{ compact }">
        <Tooltip
          v-if="!compact"
          :content="switchLabel"
          side="end"
          class="w-full"
        >
          <Item
            clickable
            variant="option"
            aria-haspopup="dialog"
            :aria-keyshortcuts="shortcutsEnabled ? 'Control+O Meta+O' : undefined"
            @click="openSwitch"
          >
            <Avatar
              aria-hidden="true"
              :label="currentAccount.name"
              :pattern="currentAccount.type === 'organization' ? 'marble' : undefined"
              :colors="currentAccount.colors"
              size="small"
              variant="square"
            />
            <span class="sr-only">{{ copy.accountTrigger(currentAccount.name) }}</span>
            <span
              aria-hidden="true"
              class="min-w-0 flex-1 truncate text-start text-label-sm text-(--text-default)"
              >{{ currentAccount.name }}</span
            >
            <i
              class="az az-sort shrink-0 text-body-xs text-(--text-muted)"
              aria-hidden="true"
            />
          </Item>
        </Tooltip>
      </template>

      <template #header-leading="{ compact }">
        <Tooltip
          v-if="compact"
          :content="switchLabel"
          side="bottom"
        >
          <Button
            variant="ghost"
            size="small"
            icon="az az-chevron-down"
            icon-position="trailing"
            :aria-label="copy.accountTrigger(currentAccount.name)"
            aria-haspopup="dialog"
            :aria-keyshortcuts="shortcutsEnabled ? 'Control+O Meta+O' : undefined"
            @click="openSwitch"
          >
            <template #leading>
              <Avatar
                :label="currentAccount.name"
                :pattern="currentAccount.type === 'organization' ? 'marble' : undefined"
                :colors="currentAccount.colors"
                size="small"
                variant="square"
              />
            </template>
          </Button>
        </Tooltip>
      </template>
    </ShellConsole>

    <Dialog
      v-model:open="switchOpen"
      size="large"
    >
      <DialogContent>
        <PanelHeader class="w-full">
          <DialogTitle>{{ copy.switchAccount }}</DialogTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <DialogDescription>{{ copy.switchAccountDescription }}</DialogDescription>
            <Input
              :id="searchId"
              v-model="accountQuery"
              :placeholder="copy.searchAccounts"
              :aria-label="copy.searchAccounts"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>
            <Alert
              v-if="error"
              severity="danger"
              size="medium"
              :label="error"
              :action-label="copy.retry"
              @action="(event: MouseEvent) => emit('retry', event)"
            />
            <AccountSwitchTable
              v-else
              v-model:query="accountQuery"
              :rows="accountRows"
              :loading="loading"
              :current-id="currentAccount.id"
              :labels="labels"
              @toggle="(_event, row) => toggleAccount(row)"
              @choose="chooseAccount"
            />
          </div>
        </PanelBody>
        <PanelFooter>
          <div class="flex w-full min-w-0 flex-wrap items-center gap-(--spacing-sm)">
            <div class="flex min-w-0 flex-1 items-center gap-(--spacing-sm)">
              <Avatar
                :label="currentAccount.name"
                :pattern="currentAccount.type === 'organization' ? 'marble' : undefined"
                :colors="currentAccount.colors"
                size="medium"
                variant="square"
              />
              <div class="flex min-w-0 flex-col">
                <span class="truncate text-label-sm text-(--text-default)">{{
                  currentAccount.name
                }}</span>
                <span class="text-body-xs text-(--text-muted)">{{
                  copy.currentAccountLine(currentAccount.id, currentAccount.clientId)
                }}</span>
              </div>
            </div>
            <Button
              :label="copy.accountSettings"
              variant="outline"
              size="medium"
              href="/settings"
            />
          </div>
        </PanelFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
