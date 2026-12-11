<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ShellAiChat from '../blocks/shell-ai-chat.vue'
  import { copilotChats, copilotHistoryNow, copilotProjects } from '../lib/copilot-chats'
  import AiChatPage from './ai-chat-page.vue'

  const route = useRoute()
  const router = useRouter()

  const activeKey = computed<string | null>({
    get: () => (route.params.chatId as string | undefined) ?? null,
    set: (id) => {
      router.push(id ? `/app/chat/c/${id}` : '/app/chat')
    }
  })

  const ACCOUNT_ROUTES: Record<string, string> = {
    settings: '/app/settings',
    logout: '/app/onboarding'
  }

  function onAccountSelect(_event: MouseEvent | KeyboardEvent, value: string) {
    const path = ACCOUNT_ROUTES[value]
    if (path) router.push(path)
  }
</script>

<template>
  <ShellAiChat
    v-model:active-key="activeKey"
    :chats="copilotChats"
    :projects="copilotProjects"
    :now="copilotHistoryNow"
    class="max-h-(--demo-viewport-height)"
    @new-chat="router.push('/app/chat')"
    @account-select="onAccountSelect"
  >
    <AiChatPage />
  </ShellAiChat>
</template>
