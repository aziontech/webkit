import type { TreeItem } from '@aziontech/ui/tree'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  readonly,
  type Ref,
  ref,
  toValue
} from 'vue'

import {
  childrenOf,
  countOf,
  diffStats,
  lineCount,
  sizeOf,
  statsLabel
} from './detail-source.source-files'
import type { DetailSourceFile, DetailSourceView } from './detail-source.vue'
import type { SourceFolderEntry } from './detail-source-source-folder-list.vue'

export interface UseSourceFolderReturn {
  folder: Readonly<Ref<string | null>>
  shown: ComputedRef<boolean>
  entries: ComputedRef<SourceFolderEntry[]>
  summary: ComputedRef<string>
  openFolder: (path: string) => void
  closeFolder: () => void
}

export function useSourceFolder(
  items: MaybeRefOrGetter<TreeItem[]>,
  files: MaybeRefOrGetter<DetailSourceFile[]>,
  view: MaybeRefOrGetter<DetailSourceView>
): UseSourceFolderReturn {
  const folder = ref<string | null>(null)
  const children = computed(() =>
    folder.value === null ? undefined : childrenOf(toValue(items), folder.value)
  )
  const byPath = computed(() => new Map(toValue(files).map((file) => [file.path, file])))

  const describe = (file: DetailSourceFile) =>
    toValue(view) === 'diff' ? statsLabel(diffStats(file)) : countOf(lineCount(file.code), 'line')

  const entries = computed<SourceFolderEntry[]>(() =>
    (children.value ?? []).map((item) => {
      const file = byPath.value.get(item.id)
      return file
        ? {
            path: item.id,
            name: item.label,
            icon: item.icon ?? 'az az-file',
            folder: false,
            detail: describe(file),
            size: sizeOf(file.code)
          }
        : {
            path: item.id,
            name: item.label,
            icon: 'az az-folder',
            folder: true,
            detail: '',
            size: countOf(item.children?.length ?? 0, 'item')
          }
    })
  )

  const summary = computed(() => {
    const folders = entries.value.filter((entry) => entry.folder).length
    const fileCount = entries.value.length - folders
    return [folders ? countOf(folders, 'folder') : '', fileCount ? countOf(fileCount, 'file') : '']
      .filter(Boolean)
      .join(', ')
  })

  return {
    folder: readonly(folder),
    shown: computed(() => children.value !== undefined),
    entries,
    summary,
    openFolder: (path: string) => {
      folder.value = path
    },
    closeFolder: () => {
      folder.value = null
    }
  }
}
