import { getCurrentInstance } from 'vue'

export type UseHasListenerReturn = (event: string) => boolean

export interface UseHasListenerOptions {
  /** Read the listeners of the parent component, for a private part that renders a root's states. */
  parent?: boolean
}

export function useHasListener(options: UseHasListenerOptions = {}): UseHasListenerReturn {
  const current = getCurrentInstance()
  const instance = options.parent ? current?.parent : current
  return (event: string): boolean => {
    const name = `on${event.charAt(0).toUpperCase()}${event.slice(1)}`
    const props: Record<string, unknown> | null = instance?.vnode?.props ?? null
    return Boolean(props?.[name])
  }
}
