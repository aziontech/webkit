<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConversationHistory, {
    type ConversationHistoryItem,
    type ConversationHistoryProject,
    type ConversationHistoryProjectSort
  } from '@aziontech/ui/conversation-history'
  import { useConsoleLayout } from '@aziontech/ui/use-console-layout'
  import { computed, ref } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'
  import {
    sampleAgentChats,
    sampleAgentHistoryNow,
    sampleAgentOpenKeys,
    sampleAgentProjects
  } from './shell-console.sample'

  const props = withDefaults(
    defineProps<{
      /** The instant the history's relative times count from, as an ISO 8601 string. */
      now?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { now: sampleAgentHistoryNow, labels: () => ({}) }
  )

  const emit = defineEmits<{
    create: [event: MouseEvent, project?: ConversationHistoryProject]
    'project-create': [event: MouseEvent]
    'item-share': [event: MouseEvent | KeyboardEvent, item: ConversationHistoryItem]
    'project-settings-open': [
      event: MouseEvent | KeyboardEvent,
      project: ConversationHistoryProject
    ]
  }>()

  const selected = defineModel<string | null>({ default: null })
  const items = defineModel<ConversationHistoryItem[]>('items', {
    default: () => sampleAgentChats.map((item) => ({ ...item }))
  })
  const projects = defineModel<ConversationHistoryProject[]>('projects', {
    default: () => sampleAgentProjects.map((project) => ({ ...project }))
  })
  const openKeys = defineModel<string[]>('openKeys', { default: () => [...sampleAgentOpenKeys] })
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

  const removeChat = (id: string) => {
    items.value = items.value.filter((item) => item.id !== id)
  }

  const pinProject = (id: string) => {
    projects.value = projects.value.map((entry) =>
      entry.id === id ? { ...entry, pinned: !entry.pinned } : entry
    )
  }

  const removeProject = (id: string) => {
    projects.value = projects.value.filter((entry) => entry.id !== id)
  }

  const removal = ref<{ type: 'chat' | 'project'; id: string; title: string }>({
    type: 'chat',
    id: '',
    title: ''
  })
  const removalOpen = ref(false)

  const askRemoval = (type: 'chat' | 'project', id: string, title: string) => {
    removal.value = { type, id, title }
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

  const confirmRemoval = () => {
    removalOpen.value = false
    if (removal.value.type === 'project') removeProject(removal.value.id)
    else removeChat(removal.value.id)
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
    @confirm="confirmRemoval"
  />
</template>
