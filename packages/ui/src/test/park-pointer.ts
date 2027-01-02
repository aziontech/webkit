import { onTestFinished } from 'vitest'
import { userEvent } from 'vitest/browser'

export async function parkPointer(): Promise<() => void> {
  const park = document.createElement('div')
  park.setAttribute('aria-hidden', 'true')
  park.dataset['pointerPark'] = ''
  park.style.cssText = 'position:fixed;right:0;bottom:0;width:4px;height:4px;z-index:2147483647'
  document.body.append(park)
  const unpark = () => park.remove()
  try {
    await userEvent.hover(park)
  } catch (error) {
    unpark()
    throw error
  }
  return unpark
}

export async function parkPointerForTest(): Promise<void> {
  onTestFinished(await parkPointer())
}
