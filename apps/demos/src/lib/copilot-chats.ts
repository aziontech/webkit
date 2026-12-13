import type {
  ConversationHistoryItem,
  ConversationHistoryProject
} from '@aziontech/ui/conversation-history'
import type { AiChatMessage, AiChatSendContent } from '@aziontech/ui/utils/ai-chat'
import { ref } from 'vue'

import { sampleLongThread } from '../blocks/ai-chat.sample'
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

export function saveChatThread(id: string, messages: readonly AiChatMessage[]) {
  threads.set(id, [...messages])
}

export interface FirstSend {
  content: AiChatSendContent
  modelKey: string
  toolKeys: string[]
}

const firstSends = new Map<string, FirstSend>()

export function holdFirstSend(id: string, send: FirstSend) {
  firstSends.set(id, send)
}

export function takeFirstSend(id: string): FirstSend | undefined {
  const send = firstSends.get(id)
  firstSends.delete(id)
  return send
}

let chatCount = 0

export function startChat(title: string): string {
  chatCount += 1
  const id = `c${chatCount}`
  copilotChats.value = [
    { id, title: title.slice(0, 80), updatedAt: new Date().toISOString() },
    ...copilotChats.value
  ]
  return id
}
