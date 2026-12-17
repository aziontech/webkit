import { nextTick, type Ref } from 'vue'

export interface UseSidebarMenuExpandedReturn {
  isExpanded: (id: string) => boolean
  setExpanded: (id: string, open: boolean) => void
  registerExpandable: (id: string, defaultOpen: boolean) => void
}

export function useSidebarMenuExpanded(openKeys: Ref<string[]>): UseSidebarMenuExpandedReturn {
  const seededExpandable = new Set<string>()
  let pendingKeys: string[] | null = null

  const setExpanded = (id: string, open: boolean) => {
    const current = pendingKeys ?? openKeys.value
    if (open === current.includes(id)) return
    if (!pendingKeys) void nextTick(() => (pendingKeys = null))
    pendingKeys = open ? [...current, id] : current.filter((entry) => entry !== id)
    openKeys.value = pendingKeys
  }

  return {
    isExpanded: (id) => openKeys.value.includes(id),
    setExpanded,
    registerExpandable: (id, defaultOpen) => {
      if (seededExpandable.has(id)) return
      seededExpandable.add(id)
      if (defaultOpen) setExpanded(id, true)
    }
  }
}
