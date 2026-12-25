import type { Component } from 'vue'

import type { BlockDoc, Highlighted } from '../types'

export type BlockFiles = {
  components: Record<string, () => Promise<Component>>
  sources: () => Promise<Record<string, Highlighted>>
  doc: () => Promise<BlockDoc>
}

declare const loaders: Record<string, () => Promise<BlockFiles>>
export default loaders
