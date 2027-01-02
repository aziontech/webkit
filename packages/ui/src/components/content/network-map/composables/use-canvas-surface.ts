import { onMounted, onScopeDispose, type ShallowRef } from 'vue'

import type { NetworkMapSurface } from '../lib/paint'

export interface UseCanvasSurfaceReturn {
  current: () => NetworkMapSurface | null
}

export function useCanvasSurface(
  boxEl: Readonly<ShallowRef<HTMLElement | null>>,
  canvasEl: Readonly<ShallowRef<HTMLCanvasElement | null>>,
  onChange: (surface: NetworkMapSurface) => void
): UseCanvasSurfaceReturn {
  let surface: NetworkMapSurface | null = null
  const observers: { disconnect: () => void }[] = []

  function resize() {
    const box = boxEl.value
    const canvas = canvasEl.value
    const context = canvas?.getContext('2d')
    if (!box || !canvas || !context) return
    const ratio = window.devicePixelRatio || 1
    surface = { box, canvas, context, width: box.clientWidth, height: box.clientHeight }
    canvas.width = Math.round(surface.width * ratio)
    canvas.height = Math.round(surface.height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    onChange(surface)
  }

  onMounted(() => {
    const box = boxEl.value
    if (!box) return
    const sizes = new ResizeObserver(resize)
    sizes.observe(box)
    const theme = new MutationObserver(() => surface && onChange(surface))
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class']
    })
    observers.push(sizes, theme)
    resize()
  })

  onScopeDispose(() => observers.forEach((observer) => observer.disconnect()))

  return { current: () => surface }
}
