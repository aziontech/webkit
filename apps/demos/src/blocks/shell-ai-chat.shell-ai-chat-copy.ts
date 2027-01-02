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
  thinkingLevel: 'Thinking Level',
  ultracode: 'Ultracode',
  disclaimer: 'The AI assistant can make mistakes. Check important information.'
}

export type ShellAiChatCopy = typeof SHELL_AI_CHAT_COPY
