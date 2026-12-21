<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { toast } from '@aziontech/ui/toast'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import type { AiChatCopy } from '../blocks/ai-chat.ai-chat-copy'
  import type { AiChatThread } from '../blocks/ai-chat.ai-chat-history'
  import StateErrorPage from '../blocks/state-error-page.vue'
  import { branchChat, chatPath, findChat, removeChat, updateChat } from '../lib/copilot-chats'
  import AiChatNameDialog from './ai-chat-name-dialog.vue'

  const props = defineProps<{
    chatId: string
    home: string
  }>()

  defineSlots<{
    default(props: {
      actions: typeof actions
      threads: AiChatThread[]
      labels: Partial<AiChatCopy>
    }): unknown
  }>()

  const router = useRouter()
  const chat = computed(() => findChat(props.chatId))
  const threads = computed<AiChatThread[]>(() =>
    chat.value
      ? [
          {
            id: chat.value.id,
            title: chat.value.title,
            projectId: chat.value.projectId ?? '',
            updatedAt: new Date(chat.value.updatedAt).toISOString(),
            age: '',
            environment: '',
            modelLabel: '',
            providerIcon: '',
            products: []
          }
        ]
      : []
  )
  const labels = computed<Partial<AiChatCopy>>(() => ({
    heading: 'Agent',
    conversation: 'Conversation with the Agent',
    disclaimer: 'The Agent can make mistakes. Check important information before you act on it.',
    archive: chat.value?.archived ? 'Unarchive' : 'Archive'
  }))
  const renameOpen = ref(false)

  const share = async () => {
    const { href } = router.resolve(chatPath(props.chatId, props.home))
    if (await copyText(new URL(href, globalThis.location.origin).href))
      toast.success('Link copied.', { closable: true })
    else toast.error('The link could not be copied.', { closable: true })
  }

  const rename = (title: string) => updateChat(props.chatId, { title })

  const toggleArchived = async () => {
    const id = props.chatId
    if (chat.value?.archived) {
      updateChat(id, { archived: false })
      toast.success('Conversation unarchived.', { closable: true })
      return
    }
    await router.push(props.home)
    updateChat(id, { archived: true })
    toast.success('Conversation archived.', {
      closable: true,
      action: { label: 'Undo', onClick: () => updateChat(id, { archived: false }) }
    })
  }

  const remove = async () => {
    const id = props.chatId
    await router.push(props.home)
    removeChat(id)
    toast.success('Conversation deleted.', { closable: true })
  }

  const branch = (messages: readonly AiChatMessage[], message: AiChatMessage) =>
    router.push(chatPath(branchChat(props.chatId, messages, message.id), props.home))

  const actions = {
    share,
    rename: () => {
      renameOpen.value = true
    },
    archive: toggleArchived,
    remove,
    branch
  }
</script>

<template>
  <slot
    v-if="!chatId || chat"
    :actions="actions"
    :threads="threads"
    :labels="labels"
  />
  <StateErrorPage
    v-else
    :code="404"
    error-code="CONVERSATION_NOT_FOUND"
    :labels="{ heading: () => 'Conversation not found' }"
    title="No conversation matches this link"
    description="It may have been deleted, or the link may be out of date."
  >
    <template #actions>
      <Button
        label="Start a new chat"
        variant="secondary"
        size="medium"
        icon="az az-plus"
        :href="home"
      />
    </template>
  </StateErrorPage>
  <AiChatNameDialog
    v-model:open="renameOpen"
    title="Rename conversation"
    label="Name"
    confirm-label="Rename"
    :value="chat?.title ?? ''"
    @save="rename"
  />
</template>
