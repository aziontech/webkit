import type { TreeItem } from '@aziontech/ui/tree'
import { useLocale } from '@aziontech/ui/use-locale'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  readonly,
  type Ref,
  ref,
  toValue
} from 'vue'

import type { SourceCopy } from './detail-source.source-copy'
import { childrenOf, diffStats, lineCount, sizeOf, statsLabel } from './detail-source.source-files'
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
  view: MaybeRefOrGetter<DetailSourceView>,
  copy: MaybeRefOrGetter<SourceCopy>
): UseSourceFolderReturn {
  const { formatFileSize } = useLocale()
  const folder = ref<string | null>(null)
  const children = computed(() =>
    folder.value === null ? undefined : childrenOf(toValue(items), folder.value)
  )
  const byPath = computed(() => new Map(toValue(files).map((file) => [file.path, file])))

  const describe = (file: DetailSourceFile) =>
    toValue(view) === 'diff'
      ? statsLabel(diffStats(file))
      : toValue(copy).lines(lineCount(file.code))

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
            size: formatFileSize(sizeOf(file.code))
          }
        : {
            path: item.id,
            name: item.label,
            icon: 'az az-folder',
            folder: true,
            detail: '',
            size: toValue(copy).items(item.children?.length ?? 0)
          }
    })
  )

  const summary = computed(() => {
    const folders = entries.value.filter((entry) => entry.folder).length
    const fileCount = entries.value.length - folders
    const text = toValue(copy)
    return [folders ? text.folders(folders) : '', fileCount ? text.files(fileCount) : '']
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
