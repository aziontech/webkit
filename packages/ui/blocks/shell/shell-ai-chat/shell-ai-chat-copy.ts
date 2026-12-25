export const SHELL_AI_CHAT_COPY = {
  brand: 'Azion AI',
  newChat: 'New chat',
  chats: 'Chats',
  openChats: 'Open chats',
  accountMenu: 'Account menu',
  settings: 'Settings',
  getHelp: 'Get help',
  logOut: 'Log out',
  greeting: (name: string) => (name ? `What can I help with, ${name}?` : 'What can I help with?'),
  messageAssistant: 'Message the assistant',
  askAnything: 'Ask anything',
  effort: 'Effort',
  effortDescription:
    'More effort gives more complete answers, but takes longer and uses your limits faster.',
  ultracode: 'Ultracode',
  ultracodeDescription: 'Plans and checks longer code changes.',
  disclaimer: 'The AI assistant can make mistakes. Check important information.'
}

export type ShellAiChatCopy = typeof SHELL_AI_CHAT_COPY
