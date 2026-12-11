import type {
  ConversationHistoryItem,
  ConversationHistoryProject
} from '@aziontech/ui/conversation-history'
import { ref } from 'vue'

import { copilotChatSeed, copilotProjectSeed } from './copilot-chats-seed'

export { copilotHistoryNow } from './copilot-chats-seed'

export const copilotChats = ref<ConversationHistoryItem[]>(
  copilotChatSeed.map((item) => ({ ...item }))
)

export const copilotProjects = ref<ConversationHistoryProject[]>(
  copilotProjectSeed.map((project) => ({ ...project }))
)

export const copilotOpenKeys = ref<string[]>(['storefront'])
