import type { AiChatProduct } from './ai-chat.ai-chat-history'

export const AI_CHAT_PRODUCTS: Record<string, AiChatProduct> = {
  applications: { label: 'Applications', icon: 'az az-applications' },
  firewall: { label: 'Firewall', icon: 'az az-firewall' },
  functions: { label: 'Functions', icon: 'az az-functions' },
  waf: { label: 'WAF', icon: 'az az-waf' },
  'real-time-purge': { label: 'Real-Time Purge', icon: 'az az-real-time-purge' },
  'sql-database': { label: 'SQL Database', icon: 'az az-sql-database' },
  'edge-dns': { label: 'Edge DNS', icon: 'az az-edge-dns' },
  'object-storage': { label: 'Object Storage', icon: 'az az-object-storage' },
  'image-processor': { label: 'Image Processor', icon: 'az az-image-processor' }
}
