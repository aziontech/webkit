import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
import type {
  ConversationHistoryItem,
  ConversationHistoryProject
} from '@aziontech/ui/conversation-history'
import type { PromptInputMenuOption } from '@aziontech/ui/prompt-input'

import type { ShellAiChatAccount, ShellAiChatPickers } from './shell-ai-chat.vue'

export const sampleNow = '2026-12-03T12:00:00Z'

export const sampleAccount: ShellAiChatAccount = {
  name: 'Jane Doe',
  email: 'jane.doe@example.com',
  plan: 'Pro plan',
  avatar: janeDoeAvatar
}

export const sampleProjects: ConversationHistoryProject[] = [
  { id: 'acme-store', title: 'acme-store' },
  { id: 'docs-site', title: 'docs-site' }
]

export const sampleChats: ConversationHistoryItem[] = [
  {
    id: 'c1',
    title: 'Why does acme-store return 502 errors?',
    updatedAt: '2026-12-03T11:10:00Z',
    projectId: 'acme-store'
  },
  { id: 'c2', title: 'Purge the cache after a deploy', updatedAt: '2026-12-03T09:40:00Z' },
  {
    id: 'c3',
    title: 'A Firewall rule for login attempts',
    updatedAt: '2026-12-02T17:15:00Z'
  },
  {
    id: 'c4',
    title: 'Move docs-site redirects to Functions',
    updatedAt: '2026-11-30T10:20:00Z',
    projectId: 'docs-site'
  },
  { id: 'c5', title: 'Compare Object Storage pricing', updatedAt: '2026-11-21T15:05:00Z' }
]

const sampleProviders: PromptInputMenuOption[] = [
  { value: 'google', label: 'Google', icon: 'az-color az-gemini' },
  { value: 'anthropic', label: 'Anthropic', icon: 'az-color az-claude' },
  { value: 'openai', label: 'OpenAI', icon: 'az-color az-openai' }
]

const sampleModels: PromptInputMenuOption[] = [
  { value: 'gemini-4', label: 'Gemini 4 Neon', provider: 'google' },
  { value: 'gemini-flash', label: 'Gemini 3.8 Flash', provider: 'google' },
  { value: 'claude-opus', label: 'Claude Opus 4.5', provider: 'anthropic' },
  { value: 'claude-sonnet', label: 'Claude Sonnet 4', provider: 'anthropic' },
  { value: 'gpt', label: 'GPT-5.2', provider: 'openai' }
]

const sampleModes: PromptInputMenuOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium', description: 'Recommended', severity: 'success' },
  { value: 'high', label: 'High' }
]

export const samplePickers: ShellAiChatPickers = {
  providers: sampleProviders,
  models: sampleModels,
  modes: sampleModes,
  model: 'gemini-4',
  mode: 'medium',
  favorites: ['gemini-4', 'claude-opus']
}
