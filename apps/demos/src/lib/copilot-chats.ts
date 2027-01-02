import type {
  ConversationHistoryItem,
  ConversationHistoryProject
} from '@aziontech/ui/conversation-history'
import type { AiChatMessage, AiChatSendContent } from '@aziontech/ui/utils/ai-chat'
import { reactive, ref } from 'vue'

import {
  sampleAccessModes,
  sampleContexts,
  sampleLongThread,
  sampleLongThreadFollowUps,
  sampleModels,
  sampleModes,
  sampleProviders,
  sampleSpeeds,
  sampleToggles,
  sampleTools
} from '../blocks/ai-chat.sample'
import {
  sampleAgentChats,
  sampleAgentOpenKeys,
  sampleAgentProjects
} from '../blocks/shell-console.sample'
import type { Answer } from './assistant'

export const copilotChats = ref<ConversationHistoryItem[]>(
  sampleAgentChats.map((item) => ({ ...item }))
)

export const copilotProjects = ref<ConversationHistoryProject[]>(
  sampleAgentProjects.map((project) => ({ ...project }))
)

export const copilotOpenKeys = ref<string[]>([...sampleAgentOpenKeys])

export const copilotOpenSections = ref<string[]>(['recents', 'working'])

const LONG_THREAD_CHAT = 'h1'

const ANSWERS: Record<string, string> = {
  h2: 'Add a purge step after the deploy: `azion purge --urls "https://shop.example.com/*"` clears the cached pages, so the new build serves at once.',
  h3: 'Create a rate limit on `/login`: 10 requests a minute per IP address, then block for 10 minutes. Run it in log mode for a day first to check for false positives.',
  h4: '```sql\nSELECT customer_id, SUM(total) AS spent\nFROM orders\nGROUP BY customer_id\nORDER BY spent DESC\nLIMIT 10;\n```',
  h5: 'Export the zone file from your current provider, import it into Edge DNS, then point the domain at the Azion nameservers. Keep the old records until the change propagates.',
  h6: 'Turn on Image Processor for `/images/*` on docs-site and serve WebP where the browser accepts it. A width parameter lets each page ask for the size it shows.',
  h7: 'Add the domain to the workload, then create a CNAME record at your DNS provider that points to the workload address. The certificate is issued once the record resolves.',
  h8: 'Deploy acme-store to a preview environment on the new runtime first, compare its error rate and response time for a day, then promote it to production.',
  h9: 'Test that a second request to the same URL is a cache hit, that a query string in the allowlist makes a new key, and that a purge empties the entry.',
  h10: 'Group the docs-site pages under Get started, Guides and Reference, keep two levels at most, and keep the search in the header.'
}

const threads = new Map<string, AiChatMessage[]>()

const message = (
  id: string,
  role: 'user' | 'assistant',
  content: string,
  createdAt: Date
): AiChatMessage => ({ id, role, parts: [{ type: 'text', content }], createdAt })

export function chatThread(id: string): AiChatMessage[] {
  const saved = threads.get(id)
  if (saved) return saved
  if (id === LONG_THREAD_CHAT) return sampleLongThread
  const chat = copilotChats.value.find((item) => item.id === id)
  const answer = ANSWERS[id]
  if (!chat || !answer) return []
  const at = new Date(chat.updatedAt)
  return [message(`${id}-q`, 'user', chat.title, at), message(`${id}-a`, 'assistant', answer, at)]
}

export function savedAnswer(messageId: string): Pick<Answer, 'sources' | 'followUps'> | undefined {
  const long = sampleLongThread.find((entry) => entry.id === messageId)
  if (long) {
    const last = long === sampleLongThread.at(-1)
    return {
      sources: long.metadata?.sources ?? [],
      followUps: last ? sampleLongThreadFollowUps : []
    }
  }
  return Object.keys(ANSWERS).some((id) => messageId === `${id}-a`)
    ? { sources: [], followUps: [] }
    : undefined
}

export function saveChatThread(id: string, messages: readonly AiChatMessage[]) {
  threads.set(id, [...messages])
}

export const chatOptions = {
  providers: sampleProviders,
  models: sampleModels,
  modes: sampleModes,
  contexts: sampleContexts,
  speeds: sampleSpeeds,
  toggles: sampleToggles,
  accessModes: sampleAccessModes,
  toolOptions: sampleTools
}

export const chatComposer = reactive({
  modelKey: 'auto',
  toolKeys: [] as string[],
  modeKey: 'medium',
  contextKey: '',
  accessKey: 'full',
  speedKey: 'standard',
  toggleKeys: [] as string[],
  favoriteKeys: ['gemini-4-neon', 'claude-opus-4-5']
})

const firstSends = new Map<string, AiChatSendContent>()

export function holdFirstSend(id: string, content: AiChatSendContent) {
  firstSends.set(id, content)
}

export function takeFirstSend(id: string): AiChatSendContent | undefined {
  const content = firstSends.get(id)
  firstSends.delete(id)
  return content
}

const MCP_APP_PREFIX = 'm'

export const isMcpAppChat = (id: string) => id.startsWith(MCP_APP_PREFIX)

export const chatPath = (id: string, home = '/console/assistant') =>
  isMcpAppChat(id) ? `/console/assistant/mcp-app?chat=${id}` : `${home}/c/${id}`

export function findChat(id: string): ConversationHistoryItem | undefined {
  return copilotChats.value.find((chat) => chat.id === id)
}

export const chatTitleOf = (content: AiChatSendContent) =>
  (typeof content === 'string'
    ? content
    : content.content.map((part) => (part.type === 'text' ? part.content : '')).join('')
  ).trim() || 'New chat'

export const newChatProject = ref('')

let chatCount = 0

function addChat(title: string, projectId: string | undefined, mcpApp: boolean): string {
  chatCount += 1
  const id = `${mcpApp ? MCP_APP_PREFIX : 'c'}${chatCount}`
  copilotChats.value = [
    {
      id,
      title: title.slice(0, 80),
      updatedAt: new Date().toISOString(),
      ...(projectId ? { projectId } : {})
    },
    ...copilotChats.value
  ]
  if (!projectId && !copilotOpenSections.value.includes('settled'))
    copilotOpenSections.value = [...copilotOpenSections.value, 'settled']
  if (projectId && !copilotOpenKeys.value.includes(projectId))
    copilotOpenKeys.value = [...copilotOpenKeys.value, projectId]
  return id
}

export function startChat(title: string, mcpApp = false): string {
  const project = copilotProjects.value.find((entry) => entry.id === newChatProject.value)
  newChatProject.value = ''
  return addChat(title, project?.id, mcpApp)
}

export function branchChat(
  id: string,
  messages: readonly AiChatMessage[],
  messageId: string
): string {
  const source = findChat(id)
  const at = messages.findIndex((entry) => entry.id === messageId)
  const branch = addChat(
    `Branch of ${source?.title ?? 'a conversation'}`,
    source?.projectId,
    isMcpAppChat(id)
  )
  saveChatThread(branch, messages.slice(0, at + 1))
  return branch
}

export function updateChat(id: string, patch: Partial<ConversationHistoryItem>) {
  copilotChats.value = copilotChats.value.map((chat) =>
    chat.id === id ? { ...chat, ...patch } : chat
  )
}

export function removeChat(id: string) {
  copilotChats.value = copilotChats.value.filter((chat) => chat.id !== id)
  threads.delete(id)
}

let projectCount = 0

export function createProject(title: string) {
  projectCount += 1
  copilotProjects.value = [{ id: `p${projectCount}`, title }, ...copilotProjects.value]
}

export function renameProject(id: string, title: string) {
  copilotProjects.value = copilotProjects.value.map((project) =>
    project.id === id ? { ...project, title } : project
  )
}
