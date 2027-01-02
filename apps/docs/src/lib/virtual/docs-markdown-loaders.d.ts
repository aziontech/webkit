import type { MarkdownDoc } from '../types'

declare const loaders: Record<string, () => Promise<MarkdownDoc>>
export default loaders
