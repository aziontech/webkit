<script setup lang="ts">
  import AppLayout from '@aziontech/ui/app-layout'
  import Avatar from '@aziontech/ui/avatar'
  import type {
    ConversationHistoryItem,
    ConversationHistoryProject
  } from '@aziontech/ui/conversation-history'
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import SidebarFooter from '@aziontech/ui/sidebar-footer'
  import SidebarHeader from '@aziontech/ui/sidebar-header'
  import Sidebar from '@aziontech/ui/sidebar-root'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref } from 'vue'

  import type { ShellAiChatAccount } from './shell-ai-chat.sample'
  import { sampleAccount, sampleChats, sampleNow, sampleProjects } from './shell-ai-chat.sample'
  import { SHELL_AI_CHAT_COPY, type ShellAiChatCopy } from './shell-ai-chat.shell-ai-chat-copy'
  import ShellAiChatWelcome from './shell-ai-chat-welcome.vue'

  /** The shell's copy (rail, account menu, welcome); any key replaces the English default. */
  export type ShellAiChatLabels = Partial<ShellAiChatCopy>

  export interface ShellAiChatProps {
    /** The reader's conversations, any order. Left out, the sample chats. */
    chats?: ConversationHistoryItem[]
    /** Projects listed above the conversations. Left out, the sample projects. */
    projects?: ConversationHistoryProject[]
    /** The signed-in account shown at the foot of the rail. Left out, the sample account. */
    account?: ShellAiChatAccount
    /** Reference time for the history groups and ages. Left out, the current time, or the sample clock while the sample chats show. */
    now?: string
    /** The history is loading; the rail holds placeholder rows. */
    loading?: boolean
    /** Why the history could not load; the rail shows it in place of the chats. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ShellAiChatLabels
  }

  const props = withDefaults(defineProps<ShellAiChatProps>(), {
    chats: undefined,
    projects: undefined,
    account: undefined,
    now: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const activeKey = defineModel<string | null>('activeKey', { default: null })

  const emit = defineEmits<{
    'new-chat': [event: MouseEvent]
    'search-open': [event: MouseEvent | KeyboardEvent]
    'account-select': [event: MouseEvent | KeyboardEvent, value: string]
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    default(): unknown
  }>()

  const copy = computed<ShellAiChatCopy>(() => ({ ...SHELL_AI_CHAT_COPY, ...props.labels }))
  const blank = computed(() => props.loading || props.error !== '')
  const chatList = computed(() => props.chats ?? (blank.value ? [] : sampleChats))
  const projectList = computed(() => props.projects ?? (blank.value ? [] : sampleProjects))
  const clock = computed(() => props.now ?? (props.chats ? undefined : sampleNow))
  const person = computed(() => props.account ?? sampleAccount)
  const firstName = computed(() => person.value.name.split(' ')[0] ?? '')

  const navigationOpen = ref(true)

  function onNewChat(event: MouseEvent, close: () => void) {
    activeKey.value = null
    emit('new-chat', event)
    close()
  }

  function onAccountSelect(event: MouseEvent | KeyboardEvent, value: string | number) {
    emit('account-select', event, String(value))
  }
</script>

<template>
  <div
    data-block="shell/shell-ai-chat"
    data-testid="shell-ai-chat"
    class="h-dvh"
  >
    <AppLayout
      v-model:navigation-open="navigationOpen"
      :navigation-aria-label="copy.chats"
      storage-key="shell-ai-chat"
    >
      <template #navigation="{ drawer, closeNavigation }">
        <Sidebar
          v-model:open="navigationOpen"
          :aria-label="copy.brand"
          :resizable="!drawer"
          :collapsible="!drawer"
          shortcut
          class="h-full"
        >
          <template #header>
            <SidebarHeader>
              <div class="flex items-center gap-(--spacing-xs)">
                <i
                  class="az az-azion text-heading-xs text-(--primary)"
                  aria-hidden="true"
                />
                <span class="min-w-0 flex-1 truncate text-label-md text-(--text-default)">{{
                  copy.brand
                }}</span>
                <Tooltip
                  :content="copy.newChat"
                  side="bottom"
                >
                  <IconButton
                    icon="az az-square-pen"
                    :aria-label="copy.newChat"
                    variant="ghost"
                    size="medium"
                    data-testid="shell-ai-chat__new-chat"
                    @click="onNewChat($event, drawer ? closeNavigation : () => {})"
                  />
                </Tooltip>
              </div>
            </SidebarHeader>
          </template>

          <ConversationHistory
            v-model="activeKey"
            :aria-label="copy.chats"
            :items="chatList"
            :projects="projectList"
            :now="clock"
            :loading="loading"
            :error="error"
            show-toolbar
            show-time
            @search-open="emit('search-open', $event)"
            @retry="emit('retry', $event)"
            @update:model-value="drawer && closeNavigation()"
          />

          <template #footer>
            <SidebarFooter>
              <div
                data-testid="shell-ai-chat__account"
                class="flex min-w-0 items-center gap-(--spacing-xs)"
              >
                <Avatar
                  :src="person.avatar"
                  :alt="person.name"
                  :label="person.name"
                  size="small"
                />
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="truncate text-label-sm text-(--text-default)">{{
                    person.name
                  }}</span>
                  <span class="truncate text-body-xs text-(--text-muted)">{{ person.plan }}</span>
                </span>
                <DropdownMenu
                  side="top"
                  align="end"
                  @select="onAccountSelect"
                >
                  <DropdownMenu.Trigger>
                    <IconButton
                      icon="az az-ellipsis-vertical"
                      :aria-label="copy.accountMenu"
                      variant="ghost"
                      size="small"
                    />
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Group :label="person.email">
                    <DropdownMenu.Item
                      value="settings"
                      :label="copy.settings"
                    >
                      <template #leading>
                        <i
                          class="az az-settings"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      value="help"
                      :label="copy.getHelp"
                    >
                      <template #leading>
                        <i
                          class="az az-circle-help"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>
                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="logout"
                      :label="copy.logOut"
                    >
                      <template #leading>
                        <i
                          class="az az-log-out rtl:-scale-x-100"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>
                </DropdownMenu>
              </div>
            </SidebarFooter>
          </template>
        </Sidebar>
      </template>

      <template #header="{ compact, openNavigation }">
        <div
          v-if="compact || !navigationOpen"
          data-testid="shell-ai-chat__bar"
          class="flex items-center gap-(--spacing-2xs) px-(--spacing-xs) py-(--spacing-xs) pointer-coarse:gap-(--spacing-sm)"
        >
          <IconButton
            icon="az az-menu"
            :aria-label="copy.openChats"
            variant="ghost"
            size="medium"
            @click="compact ? openNavigation() : (navigationOpen = true)"
          />
          <IconButton
            icon="az az-square-pen"
            :aria-label="copy.newChat"
            variant="ghost"
            size="medium"
            @click="onNewChat($event, () => {})"
          />
        </div>
      </template>

      <main
        data-layout-fill
        class="flex h-full min-h-0 flex-col"
      >
        <slot>
          <ShellAiChatWelcome
            :name="firstName"
            :labels="labels"
          />
        </slot>
      </main>
    </AppLayout>
  </div>
</template>
