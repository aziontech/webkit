<script setup lang="ts">
  import Command from '@aziontech/ui/command'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleAccount } from '../blocks/shell-ai-chat.sample'
  import ShellAiChat from '../blocks/shell-ai-chat.vue'
  import { sampleAgentHistoryNow } from '../blocks/shell-console.sample'
  import { AUTH_PATHS } from '../lib/auth'
  import { copilotChats, copilotProjects, isMcpAppChat, newChatProject } from '../lib/copilot-chats'
  import { useDemoState } from '../lib/demo-state'
  import { useInAppLinks } from '../lib/in-app-links'
  import { useMockRequest } from '../lib/mock-request'
  import AiChatPage from './ai-chat-page.vue'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest()
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const failed = computed(() => state.value === 'error' && !route.params.chatId)
  const error = computed(() =>
    failed.value && !refreshing.value ? 'The server did not answer.' : ''
  )
  const blank = computed(() => loading.value || failed.value || state.value === 'empty')
  const chats = computed(() =>
    blank.value ? [] : copilotChats.value.filter((chat) => !isMcpAppChat(chat.id))
  )
  const searchOpen = ref(false)

  const activeKey = computed<string | null>({
    get: () => (route.params.chatId as string | undefined) ?? null,
    set: (id) => {
      router.push(id ? `/console/chat/c/${id}` : '/console/chat')
    }
  })

  const ACCOUNT_ROUTES: Record<string, string> = {
    settings: '/console/settings',
    help: '/docs',
    logout: AUTH_PATHS.signIn
  }

  function onAccountSelect(_event: MouseEvent | KeyboardEvent, value: string) {
    const path = ACCOUNT_ROUTES[value]
    if (path) router.push(path)
  }

  const onNewChat = () => {
    newChatProject.value = ''
    router.push('/console/chat')
  }

  const onSearchSelect = (_event: MouseEvent | KeyboardEvent, id: string | number) => {
    searchOpen.value = false
    activeKey.value = String(id)
  }
</script>

<template>
  <ShellAiChat
    v-model:active-key="activeKey"
    :chats="chats"
    :projects="blank ? [] : copilotProjects"
    :account="sampleAccount"
    :now="sampleAgentHistoryNow"
    :loading="loading"
    :error="error"
    class="max-h-(--demo-viewport-height)"
    @new-chat="onNewChat"
    @search-open="searchOpen = true"
    @retry="refresh(clear)"
    @account-select="onAccountSelect"
  >
    <AiChatPage :key="route.path" />
  </ShellAiChat>
  <Command
    v-model:open="searchOpen"
    shortcut=""
    empty-title="No conversations"
    no-match="No conversation matches your search."
    @select="onSearchSelect"
  >
    <Command.Input placeholder="Search chats" />
    <Command.List>
      <Command.Group label="Chats">
        <Command.Item
          v-for="chat in chats"
          :key="chat.id"
          :value="chat.id"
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
      <Command.Empty />
    </Command.List>
  </Command>
</template>
