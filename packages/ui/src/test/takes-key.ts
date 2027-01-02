import { nextTick } from 'vue'

export async function takesKey(target: Element, key: string): Promise<boolean> {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  await nextTick()
  return event.defaultPrevented
}
