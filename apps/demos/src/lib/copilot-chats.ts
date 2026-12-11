import type {
  ConversationHistoryItem,
  ConversationHistoryProject
} from '@aziontech/ui/conversation-history'
import { ref } from 'vue'

import {
  sampleAgentChats,
  sampleAgentOpenKeys,
  sampleAgentProjects
} from '../blocks/shell-console.sample'

export const copilotChats = ref<ConversationHistoryItem[]>(
  sampleAgentChats.map((item) => ({ ...item }))
)

export const copilotProjects = ref<ConversationHistoryProject[]>(
  sampleAgentProjects.map((project) => ({ ...project }))
)

export const copilotOpenKeys = ref<string[]>([...sampleAgentOpenKeys])
