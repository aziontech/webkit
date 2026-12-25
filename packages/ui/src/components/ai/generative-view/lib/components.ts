import { type Component, markRaw } from 'vue'

import { generativeViewLoader } from './loaders'

const resolved = new Map<string, Component>()

const loading = new Map<string, Promise<Component>>()

export function resolvedGenerativeComponent(name: string): Component | null {
  return resolved.get(name) ?? null
}

export function loadGenerativeComponent(name: string): Promise<Component> {
  const cached = loading.get(name)
  if (cached) return cached
  const loader = generativeViewLoader(name)
  if (!loader) return Promise.reject(new Error(`no loader for ${name}`))
  const pending = loader().then(
    (module) => {
      const component = markRaw(module.default)
      resolved.set(name, component)
      return component
    },
    (error: unknown) => {
      loading.delete(name)
      throw error
    }
  )
  loading.set(name, pending)
  return pending
}
