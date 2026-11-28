import { getCurrentInstance } from 'vue'

export type UseHasListenerReturn = (event: string) => boolean

export function useHasListener(): UseHasListenerReturn {
  const instance = getCurrentInstance()
  return (event: string): boolean => {
    const name = `on${event.charAt(0).toUpperCase()}${event.slice(1)}`
    const props = instance?.vnode.props as Record<string, unknown> | null | undefined
    return Boolean(props?.[name])
  }
}
