import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'

export const turnTime = (
  turn: Pick<AiChatMessage, 'createdAt'>,
  formatDate: (value: Date | string | number, options?: Intl.DateTimeFormatOptions) => string
): string =>
  turn.createdAt ? formatDate(turn.createdAt, { hour: '2-digit', minute: '2-digit' }) : ''
