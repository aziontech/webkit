import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'

import type { AiChatCopy } from './ai-chat.ai-chat-copy'

export const failureText = (error: unknown, copy: AiChatCopy): string => {
  if (!error) return ''
  if (typeof error === 'string') return error
  return copy.connectionInterrupted
}

export const turnTime = (
  turn: Pick<AiChatMessage, 'createdAt'>,
  formatDate: (value: Date | string | number, options?: Intl.DateTimeFormatOptions) => string
): string =>
  turn.createdAt ? formatDate(turn.createdAt, { hour: '2-digit', minute: '2-digit' }) : ''
