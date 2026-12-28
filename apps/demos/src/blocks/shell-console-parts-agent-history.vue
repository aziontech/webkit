<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConversationHistory, {
    type ConversationHistoryItem,
    type ConversationHistoryProject,
    type ConversationHistoryProjectSort
  } from '@aziontech/ui/conversation-history'
  import { useConsoleLayout } from '@aziontech/ui/use-console-layout'
  import { computed, ref, watch } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'

  const props = withDefaults(
    defineProps<{
      /** The instant the history's relative times count from, as an ISO 8601 string. Empty uses the nearest ConfigProvider now, then the current time. */
      now?: string
      /** The delete request is in flight: the dialog stays open and its confirm button spins; when it ends with no `deleteError`, the dialog closes. */
      deleting?: boolean
      /** Why the delete was refused, shown in the dialog, which stays open for another try. */
      deleteError?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { now: '', deleting: false, deleteError: '', labels: () => ({}) }
  )

  const emit = defineEmits<{
    create: [event: MouseEvent, project?: ConversationHistoryProject]
    'project-create': [event: MouseEvent]
    /** Delete was confirmed for a chat; it stays listed until the app removes it from `items`. */
    remove: [event: MouseEvent, item: ConversationHistoryItem]
    /** Delete project was confirmed; it stays listed until the app removes it from `projects`. */
    'project-remove': [event: MouseEvent, project: ConversationHistoryProject]
    'item-share': [event: MouseEvent | KeyboardEvent, item: ConversationHistoryItem]
    'project-settings-open': [
      event: MouseEvent | KeyboardEvent,
      project: ConversationHistoryProject
    ]
  }>()

  const selected = defineModel<string | null>({ default: null })
  const items = defineModel<ConversationHistoryItem[]>('items', { default: () => [] })
  const projects = defineModel<ConversationHistoryProject[]>('projects', { default: () => [] })
  const openKeys = defineModel<string[]>('openKeys', { default: () => [] })
  const openSectionKeys = defineModel<string[]>('openSectionKeys', {
    default: () => ['recents', 'working']
  })
  const projectSort = defineModel<ConversationHistoryProjectSort>('projectSort', {
    default: 'recent'
  })

  const layout = useConsoleLayout({ optional: true })

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const update = (id: string, patch: Partial<ConversationHistoryItem>) => {
    items.value = items.value.map((item) => (item.id === id ? { ...item, ...patch } : item))
  }

  const pinProject = (id: string) => {
    projects.value = projects.value.map((entry) =>
      entry.id === id ? { ...entry, pinned: !entry.pinned } : entry
    )
  }

  const removal = ref<{ type: 'chat' | 'project'; id: string; title: string }>({
    type: 'chat',
    id: '',
    title: ''
  })
  const removalOpen = ref(false)
  const removalFailure = ref('')
  const removalListed = computed(() => {
    const list = removal.value.type === 'project' ? projects.value : items.value
    return list.some((entry) => entry.id === removal.value.id)
  })
  watch([() => props.deleting, () => props.deleteError], ([busy, message], [wasBusy]) => {
    removalFailure.value = busy || !removalOpen.value ? '' : message
    if (wasBusy && !busy && !message) removalOpen.value = false
  })
  watch(removalListed, (listed) => {
    if (!listed) removalOpen.value = false
  })

  const askRemoval = (type: 'chat' | 'project', id: string, title: string) => {
    removal.value = { type, id, title }
    removalFailure.value = ''
    removalOpen.value = true
  }

  const askChatRemoval = (id: string) =>
    askRemoval('chat', id, items.value.find((item) => item.id === id)?.title ?? '')

  const removalCopy = computed(() =>
    removal.value.type === 'project'
      ? {
          title: copy.value.removeProjectTitle(removal.value.title),
          description: copy.value.removeProjectDescription,
          confirm: copy.value.removeProject
        }
      : {
          title: copy.value.deleteChatTitle(removal.value.title),
          description: copy.value.deleteChatDescription,
          confirm: copy.value.deleteChat
        }
  )

  const confirmRemoval = (event: MouseEvent) => {
    if (props.deleting) return
    const { type, id } = removal.value
    if (type === 'project') {
      const project = projects.value.find((entry) => entry.id === id)
      if (project) emit('project-remove', event, project)
      return
    }
    const item = items.value.find((entry) => entry.id === id)
    if (item) emit('remove', event, item)
  }
</script>

<template>
  <ConversationHistory
    v-model="selected"
    v-model:open-keys="openKeys"
    v-model:open-section-keys="openSectionKeys"
    v-model:project-sort="projectSort"
    :aria-label="copy.agentChats"
    :items="items"
    :now="now"
    :projects="projects"
    :item-actions="['pin', 'rename', 'share', 'lock', 'move', 'archive']"
    :project-actions="['pin', 'settings', 'remove', 'chat-create']"
    group-by="status"
    creatable
    project-creatable
    removable
    show-toolbar
    show-time
    @create="(event) => emit('create', event)"
    @search-open="layout?.openSearch()"
    @item-pin="(_event, item) => update(item.id, { pinned: !item.pinned })"
    @item-lock="(_event, item) => update(item.id, { locked: !item.locked })"
    @item-archive="(_event, item) => update(item.id, { archived: !item.archived })"
    @item-rename="(_event, { item, title }) => update(item.id, { title })"
    @item-move="(_event, { item, project }) => update(item.id, { projectId: project.id })"
    @remove="(_event, id) => askChatRemoval(id)"
    @project-pin="(_event, project) => pinProject(project.id)"
    @project-remove="(_event, project) => askRemoval('project', project.id, project.title)"
    @project-chat-create="(event, project) => emit('create', event, project)"
    @project-create="(event) => emit('project-create', event)"
    @item-share="(event, item) => emit('item-share', event, item)"
    @project-settings-open="(event, project) => emit('project-settings-open', event, project)"
  />
  <ConfirmDialog
    v-model:open="removalOpen"
    :title="removalCopy.title"
    :description="removalCopy.description"
    :confirm-label="removalCopy.confirm"
    :loading="deleting"
    @confirm="confirmRemoval"
  >
    <template
      v-if="removalFailure"
      #default
    >
      <Alert
        severity="danger"
        :label="removalFailure"
      />
    </template>
  </ConfirmDialog>
</template>
