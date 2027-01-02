import type { InjectionKey } from 'vue'

export interface RenderUpdatesState {
  selectedKey: string
  selectedKeys: string[]
  activeIndex: number | null
  open: boolean
  value: string
}

export const RenderUpdatesStateKey: InjectionKey<RenderUpdatesState> = Symbol('RenderUpdatesState')

export interface UpdateCase {
  view: string
  lists?: boolean
  state?: Partial<RenderUpdatesState>
  open?: (state: RenderUpdatesState) => Promise<void> | void
  change: (state: RenderUpdatesState) => void
  changed?: () => boolean
}
