import type { PromptInputFile } from '@aziontech/ui/prompt-input'
import { type AiChatSendContent, contentOf } from '@aziontech/ui/utils/ai-chat'
import type { Ref } from 'vue'

type SendEvent = MouseEvent | KeyboardEvent

export interface UseChatSendOptions {
  /** The draft in the composer. */
  prompt: Ref<string>
  /** The files attached to the draft. */
  files: Ref<PromptInputFile[]>
  /** Whether a message may be sent now. */
  ready: () => boolean
  /** Sends the content; `typed` says it came from the composer, not from a suggestion. */
  onSend: (event: SendEvent, content: AiChatSendContent, typed: boolean) => void
}

export interface UseChatSendReturn {
  /** Sends the draft with its files and empties the composer. */
  send: (event: SendEvent, text: string) => Promise<void>
  /** Sends the text of a suggestion and leaves the draft as it is. */
  sendSuggestion: (event: SendEvent, text: string) => void
}

export function useChatSend(options: UseChatSendOptions): UseChatSendReturn {
  const { prompt, files } = options

  async function send(event: SendEvent, text: string): Promise<void> {
    const attached = files.value
    const picked = attached.flatMap((item) => (item.file instanceof File ? [item.file] : []))
    if ((!text.trim() && !picked.length) || !options.ready()) return
    prompt.value = ''
    files.value = []
    let content: AiChatSendContent
    try {
      content = await contentOf(text, picked)
    } catch {
      prompt.value = text
      files.value = attached
      return
    }
    options.onSend(event, content, true)
  }

  function sendSuggestion(event: SendEvent, text: string): void {
    if (text.trim() && options.ready()) options.onSend(event, text, false)
  }

  return { send, sendSuggestion }
}
