import type { Plugin, Rolldown } from 'vite'

const RUNTIME = /docs-bundler-runtime|rolldown[\\/]runtime|preload-helper|plugin-vue:export-helper/
const FRAMEWORK =
  /[\\/]node_modules[\\/](?:\.pnpm[\\/])?(?:@vue|vue|vue-router|@unhead|unhead|hookable)\b/

/** What the grouping reads of a module: its static and its lazy imports. */
export interface ModuleLinks {
  importedIds: readonly string[]
  dynamicallyImportedIds: readonly string[]
}

export function stableStartupModules(
  entry: string,
  links: (id: string) => ModuleLinks | null
): Set<string> {
  const startup = new Set<string>()
  const importers = new Map<string, string[]>()
  const queue = [entry]
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    if (startup.has(id)) continue
    startup.add(id)
    for (const imported of links(id)?.importedIds ?? []) {
      importers.set(imported, [...(importers.get(imported) ?? []), id])
      queue.push(imported)
    }
  }
  const unstable = [...startup].filter((id) => links(id)?.dynamicallyImportedIds.length)
  for (let id = unstable.pop(); id !== undefined; id = unstable.pop()) {
    if (!startup.delete(id)) continue
    unstable.push(...(importers.get(id) ?? []))
  }
  return startup
}

export function chunkGroups(entry: string): {
  plugin: Plugin
  groups: Rolldown.CodeSplittingGroup[]
} {
  let shared = new Set<string>()
  return {
    plugin: {
      name: 'docs-chunk-groups',
      apply: 'build',
      buildEnd() {
        shared = stableStartupModules(entry, (id) => this.getModuleInfo(id))
      }
    },
    groups: [
      { name: 'runtime', test: RUNTIME, priority: 30 },
      { name: 'vue', test: FRAMEWORK, priority: 20 },
      { name: 'core', test: (id: string) => shared.has(id), priority: 10 }
    ]
  }
}
