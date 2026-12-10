import { type MaybeRefOrGetter, toValue, watchPostEffect } from 'vue'

import type { PanelStyle } from '../lib/panel-style'

const cssName = (key: string): string =>
  key.startsWith('--') ? key : key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

export function usePanelStyleWriter(
  panelRef: MaybeRefOrGetter<globalThis.HTMLElement | null>,
  panelStyle: MaybeRefOrGetter<PanelStyle>
): void {
  let writtenEl: globalThis.HTMLElement | null = null
  let written: PanelStyle = {}
  watchPostEffect(() => {
    const panel = toValue(panelRef)
    const style = toValue(panelStyle)
    if (!panel) return
    const previous = panel === writtenEl ? written : {}
    for (const key in previous) if (!(key in style)) panel.style.removeProperty(cssName(key))
    for (const key in style) panel.style.setProperty(cssName(key), style[key] ?? '')
    writtenEl = panel
    written = style
  })
}
