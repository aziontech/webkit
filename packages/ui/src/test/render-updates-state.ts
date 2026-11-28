import type { InjectionKey } from 'vue'

export interface RenderUpdatesState {
  selectedKey: string
  selectedKeys: string[]
  activeIndex: number | null
  open: boolean
  value: string
}

export const RenderUpdatesStateKey: InjectionKey<RenderUpdatesState> = Symbol('RenderUpdatesState')
