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
  import { ref } from 'vue'

  import type { ShellAiChatAccount } from './shell-ai-chat.sample'
  import { sampleAccount, sampleChats, sampleNow, sampleProjects } from './shell-ai-chat.sample'
  import ShellAiChatWelcome from './shell-ai-chat-welcome.vue'

  export interface ShellAiChatProps {
    /** The reader's conversations, any order. */
    chats?: ConversationHistoryItem[]
    /** Projects listed above the conversations. */
    projects?: ConversationHistoryProject[]
    /** The signed-in account shown at the foot of the rail. */
    account?: ShellAiChatAccount
    /** Reference time for the history groups and ages. */
    now?: string
  }

  withDefaults(defineProps<ShellAiChatProps>(), {
    chats: () => sampleChats,
    projects: () => sampleProjects,
    account: () => sampleAccount,
    now: sampleNow
  })

  const activeKey = defineModel<string | null>('activeKey', { default: null })

  const emit = defineEmits<{
    'new-chat': [event: MouseEvent]
    'search-open': [event: MouseEvent | KeyboardEvent]
    'account-select': [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  defineSlots<{
    default(): unknown
  }>()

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
    data-testid="shell-ai-chat"
    class="h-dvh"
  >
    <AppLayout
      v-model:navigation-open="navigationOpen"
      navigation-aria-label="Chats"
      storage-key="shell-ai-chat"
    >
      <template #navigation="{ drawer, closeNavigation }">
        <Sidebar
          v-model:open="navigationOpen"
          aria-label="Azion AI"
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
                <span class="min-w-0 flex-1 truncate text-label-md text-(--text-default)"
                  >Azion AI</span
                >
                <Tooltip
                  content="New chat"
                  side="bottom"
                >
                  <IconButton
                    icon="az az-square-pen"
                    aria-label="New chat"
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
            aria-label="Chats"
            :items="chats"
            :projects="projects"
            :now="now"
            creatable
            show-toolbar
            show-time
            @create="onNewChat($event, drawer ? closeNavigation : () => {})"
            @search-open="emit('search-open', $event)"
            @update:model-value="drawer && closeNavigation()"
          />

          <template #footer>
            <SidebarFooter>
              <div
                data-testid="shell-ai-chat__account"
                class="flex min-w-0 items-center gap-(--spacing-xs)"
              >
                <Avatar
                  :src="account.avatar"
                  :alt="account.name"
                  :label="account.name"
                  size="small"
                />
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="truncate text-label-sm text-(--text-default)">{{
                    account.name
                  }}</span>
                  <span class="truncate text-body-xs text-(--text-muted)">{{ account.plan }}</span>
                </span>
                <DropdownMenu
                  side="top"
                  align="end"
                  @select="onAccountSelect"
                >
                  <DropdownMenu.Trigger>
                    <IconButton
                      icon="az az-ellipsis-vertical"
                      aria-label="Account menu"
                      variant="outline"
                      size="small"
                    />
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Group :label="account.email">
                    <DropdownMenu.Item
                      value="settings"
                      label="Settings"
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
                      label="Get help"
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
                      label="Log out"
                    >
                      <template #leading>
                        <i
                          class="az az-log-out"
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
          class="flex items-center gap-(--spacing-2xs) px-(--spacing-xs) py-(--spacing-xs)"
        >
          <IconButton
            icon="az az-menu"
            aria-label="Open chats"
            variant="ghost"
            size="medium"
            @click="compact ? openNavigation() : (navigationOpen = true)"
          />
          <IconButton
            icon="az az-square-pen"
            aria-label="New chat"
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
          <ShellAiChatWelcome :name="account.name.split(' ')[0]" />
        </slot>
      </main>
    </AppLayout>
  </div>
</template>
