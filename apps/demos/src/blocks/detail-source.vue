<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'
  import CodeEditor from '@aziontech/ui/code-editor'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import ListState from '@aziontech/ui/list-state'
  import ResizableHandle from '@aziontech/ui/resizable-handle'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import ResizableRoot from '@aziontech/ui/resizable-root'
  import Skeleton from '@aziontech/ui/skeleton'
  import type { TreeItem } from '@aziontech/ui/tree'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { SOURCE_COPY, type SourceCopy } from './detail-source.source-copy'
  import {
    ancestorsOf,
    buildTree,
    diffStats,
    editorLineCount,
    fileName,
    languageOf,
    lineCount,
    loadMonaco,
    parentOf,
    sizeOf,
    statsLabel,
    statusOf
  } from './detail-source.source-files'
  import { useFilesPane } from './detail-source.use-files-pane'
  import { useSourceFolder } from './detail-source.use-source-folder'
  import SourceFileBar from './detail-source-source-file-bar.vue'
  import SourceFilesPane from './detail-source-source-files-pane.vue'
  import SourceFolderList, { type SourceFolderEntry } from './detail-source-source-folder-list.vue'

  /** One file of the source. */
  export interface DetailSourceFile {
    /** Path from the root, folders split by a slash (src/index.js). */
    path: string
    /** Contents of the file in this version. */
    code: string
    /** Contents in the version compared against: empty for a file this version adds; left out for a file the diff does not touch. */
    original?: string
  }

  /** A file the person changed in the editor, as Save changes sends it. */
  export interface DetailSourceChange {
    /** Path of the changed file. */
    path: string
    /** Its new contents. */
    code: string
  }

  /** How the open file reads: read-only, editable, or as a diff against the earlier version. */
  export type DetailSourceView = 'read' | 'edit' | 'diff'

  /** Layout of the diff: one column or side by side. */
  export type DetailSourceDiffView = 'unified' | 'split'

  /** Copy that replaces the English defaults, key by key. */
  export type DetailSourceLabels = Partial<SourceCopy>

  export interface DetailSourceProps {
    /** The files. Left out or empty, the tree and the file pane show their empty states. */
    files?: DetailSourceFile[]
    /** Name of the source root, first in the path and heading the files pane. */
    name?: string
    /** The files are loading. */
    loading?: boolean
    /** Why the files failed to load. */
    error?: string
    /** Save changes is in flight. */
    saving?: boolean
    /** The source cannot be changed (a deployed or archived version): the files read and compare, with no Edit. */
    readonly?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: DetailSourceLabels
  }

  const props = withDefaults(defineProps<DetailSourceProps>(), {
    files: () => [],
    name: '',
    loading: false,
    error: '',
    saving: false,
    readonly: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    save: [event: MouseEvent, changes: DetailSourceChange[]]
  }>()

  const view = defineModel<DetailSourceView>('view', { default: 'read' })
  const diffView = defineModel<DetailSourceDiffView>('diffView', { default: 'unified' })
  const selectedKey = defineModel<string>('selectedKey', { default: '' })

  const { formatFileSize } = useLocale()
  const copy = computed<SourceCopy>(() => ({ ...SOURCE_COPY, ...props.labels }))

  const rootName = computed(() => props.name || copy.value.rootFallback)
  const comparable = computed(() => props.files.some((file) => statusOf(file) !== 'unchanged'))
  const listedFiles = computed(() =>
    view.value === 'diff'
      ? props.files.filter((file) => statusOf(file) !== 'unchanged')
      : props.files
  )

  const drafts = ref<Record<string, string>>({})
  const changes = computed<DetailSourceChange[]>(() =>
    props.files.flatMap((file) => {
      const draft = drafts.value[file.path]
      return draft !== undefined && draft !== file.code ? [{ path: file.path, code: draft }] : []
    })
  )
  const edited = computed(() => new Set(changes.value.map((change) => change.path)))

  const describe = (file: DetailSourceFile) => {
    if (view.value === 'diff') return statsLabel(diffStats(file))
    return edited.value.has(file.path) ? copy.value.edited : ''
  }
  const items = computed<TreeItem[]>(() => buildTree(listedFiles.value, describe))

  const file = computed(
    () =>
      listedFiles.value.find((entry) => entry.path === selectedKey.value) ?? listedFiles.value[0]
  )
  const folder = useSourceFolder(items, listedFiles, view, copy)

  const openKeys = ref<string[]>([])
  const reveal = (paths: string[]) => {
    openKeys.value = [...new Set([...openKeys.value, ...paths])]
  }
  watch(
    () => file.value?.path,
    (path) => {
      if (path) reveal(ancestorsOf(path))
    },
    { immediate: true }
  )

  const openFile = (path: string) => {
    folder.closeFolder()
    selectedKey.value = path
  }
  const openFolder = (path: string) => {
    folder.openFolder(path)
    if (path) reveal([...ancestorsOf(path), path])
  }

  const activeKey = computed({
    get: () => (folder.shown.value ? (folder.folder.value ?? '') : (file.value?.path ?? '')),
    set: (key: string) => {
      if (listedFiles.value.some((entry) => entry.path === key)) openFile(key)
      else if (key) openFolder(key)
    }
  })

  const { open: filesOpen, compact, onFilePick } = useFilesPane()
  const filesOnly = computed(() => compact.value && filesOpen.value)
  const noFiles = computed(() => compact.value && props.files.length === 0)

  const editorValue = computed({
    get: () => (file.value ? (drafts.value[file.value.path] ?? file.value.code) : ''),
    set: (code: string) => {
      if (file.value) drafts.value = { ...drafts.value, [file.value.path]: code }
    }
  })

  const location = computed(() =>
    folder.shown.value ? (folder.folder.value ?? '') : (file.value?.path ?? '')
  )
  const crumbs = computed(() => {
    const segments = location.value ? location.value.split('/') : []
    return [
      { label: rootName.value, href: '#/' },
      ...segments.map((label, index) => ({
        label,
        href: `#${segments.slice(0, index + 1).join('/')}`
      }))
    ]
  })
  const onNavigate = (event: MouseEvent, href: string) => {
    event.preventDefault()
    openFolder(href.replace(/^#\/?/, ''))
  }
  const onEntryOpen = (_event: MouseEvent, entry: SourceFolderEntry) =>
    entry.folder ? openFolder(entry.path) : openFile(entry.path)

  const meta = computed(() => {
    if (folder.shown.value) return folder.summary.value
    if (!file.value) return ''
    if (view.value === 'diff') {
      const stats = diffStats(file.value)
      const text = copy.value
      return text.changeSummary(
        statusOf(file.value) === 'added' ? text.added : text.modified,
        text.additions(stats.added),
        text.deletions(stats.removed)
      )
    }
    const editing = view.value === 'edit'
    const code = editing ? editorValue.value : file.value.code
    const count = editing ? editorLineCount(code) : lineCount(code)
    return copy.value.fileSummary(copy.value.lines(count), formatFileSize(sizeOf(code)))
  })

  const tabs = computed(() =>
    file.value
      ? [
          {
            label: fileName(file.value.path),
            value: file.value.path,
            code: file.value.code,
            language: languageOf(file.value.path),
            ...(view.value === 'diff' ? { original: file.value.original ?? '' } : {})
          }
        ]
      : []
  )

  const cancel = () => {
    drafts.value = {}
    view.value = 'read'
  }
  const save = (event: MouseEvent) => emit('save', event, changes.value)

  watch(
    [() => props.readonly, view],
    ([locked, shown]) => {
      if (locked && shown === 'edit') cancel()
    },
    { immediate: true }
  )
</script>

<template>
  <div
    data-block="detail/detail-source"
    data-layout-fill
    class="flex h-dvh min-h-0 w-full flex-col"
  >
    <h1 class="sr-only">{{ copy.heading(rootName) }}</h1>
    <ResizableRoot
      class="min-h-0 w-full flex-1"
      :aria-label="copy.source"
    >
      <ResizablePane
        v-model:open="filesOpen"
        :basis="compact ? undefined : 288"
        :min="200"
        :max="480"
        collapsible
        :aria-label="copy.filesPane"
      >
        <SourceFilesPane
          v-model:selected-key="activeKey"
          v-model:open-keys="openKeys"
          :items="items"
          :title="view === 'diff' ? copy.changedFiles : rootName"
          :labels="labels"
          :loading="loading"
          :error="error"
          @retry="(event: MouseEvent) => emit('retry', event)"
          @item-click="(_event, item) => onFilePick(Boolean(item.children))"
        >
          <template
            v-if="filesOnly"
            #actions
          >
            <IconButton
              icon="az az-x"
              variant="ghost"
              size="small"
              :aria-label="copy.hideFiles"
              @click="filesOpen = false"
            />
          </template>
        </SourceFilesPane>
      </ResizablePane>
      <ResizableHandle
        v-if="!compact"
        :aria-label="copy.resizeFiles"
      />
      <ResizablePane
        v-if="!filesOnly"
        :aria-label="copy.filePane"
      >
        <div class="flex min-h-0 min-w-0 flex-1 flex-col">
          <SourceFileBar
            v-model:files-open="filesOpen"
            v-model:diff-view="diffView"
            :crumbs="crumbs"
            :meta="meta"
            :code="folder.shown.value ? '' : (file?.code ?? '')"
            :view="view"
            :changed="changes.length > 0"
            :saving="saving"
            :readonly="readonly"
            :comparable="comparable"
            :labels="labels"
            @show-changes="view = 'diff'"
            @show-files="view = 'read'"
            @edit="view = 'edit'"
            @cancel="cancel"
            @save="save"
            @navigate="onNavigate"
          />
          <div
            v-if="loading"
            role="status"
            :aria-label="copy.loadingFile"
            class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)"
          >
            <Skeleton
              v-for="width in ['40%', '72%', '64%', '30%', '80%', '56%']"
              :key="width"
              :width="width"
            />
          </div>
          <SourceFolderList
            v-else-if="folder.shown.value"
            :entries="folder.entries.value"
            :title="location || rootName"
            :detail-label="view === 'diff' ? copy.changesColumn : copy.linesColumn"
            :labels="labels"
            :nested="location !== ''"
            @open="onEntryOpen"
            @go-up="openFolder(parentOf(location))"
          />
          <div
            v-else-if="noFiles"
            class="flex min-h-0 flex-1 flex-col justify-center"
          >
            <ListState
              :error="error"
              :empty-title="copy.noFilesTitle"
              :empty-description="copy.noFilesDescription"
              data-testid="detail-source__no-files"
              @retry="(event: MouseEvent) => emit('retry', event)"
            />
          </div>
          <div
            v-else-if="!file"
            class="flex min-h-0 flex-1 flex-col p-(--spacing-md)"
          >
            <EmptyState
              class="flex-1"
              icon="az az-file"
              :title="view === 'diff' ? copy.noChangesTitle : copy.noFileTitle"
              :description="view === 'diff' ? copy.noChangesDescription : copy.noFileDescription"
            />
          </div>
          <div
            v-else-if="view === 'edit'"
            class="flex min-h-0 flex-1 flex-col"
          >
            <CodeEditor
              :key="file.path"
              v-model="editorValue"
              :language="languageOf(file.path)"
              :path="file.path"
              :readonly="saving"
              :loader="loadMonaco"
              :bordered="false"
              :aria-label="copy.editFile(file.path)"
              pad-line-numbers
              fill
            />
          </div>
          <div
            v-else
            class="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <CodeBlock
              :key="`${view}-${file.path}`"
              :tabs="tabs"
              :diff-view="diffView"
              :bordered="false"
              :copyable="false"
              show-line-numbers
              fill
              class="min-h-0 flex-1"
            />
          </div>
        </div>
      </ResizablePane>
    </ResizableRoot>
  </div>
</template>
