<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import type { ConversationHistoryItem } from '@aziontech/ui/conversation-history'
  import DrawerBody from '@aziontech/ui/drawer-body'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerHeader from '@aziontech/ui/drawer-header'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import PopoverContent from '@aziontech/ui/popover-content'
  import Popover from '@aziontech/ui/popover-root'
  import PopoverTrigger from '@aziontech/ui/popover-trigger'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref, watch } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'
  import type { AiChatProject, AiChatThread } from './ai-chat.ai-chat-history'
  import AiChatHistoryList from './ai-chat-history-list.vue'
  import AiChatProjectFilter from './ai-chat-project-filter.vue'

  const props = withDefaults(
    defineProps<{
      panelOpen: boolean
      /** The conversations the history lists. */
      threads: AiChatThread[]
      /** The projects the conversations belong to. */
      projects: AiChatProject[]
      /** Reference time the list groups by; empty uses the current time. */
      now?: string | number | Date
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { now: undefined, labels: () => ({}) }
  )

  const emit = defineEmits<{
    create: [event: MouseEvent]
    snooze: [event: MouseEvent | KeyboardEvent, key: string]
    settle: [event: MouseEvent | KeyboardEvent, key: string]
    discard: [event: MouseEvent | KeyboardEvent, key: string]
    'create-project': [event: MouseEvent, project: AiChatProject]
    'pin-project': [event: MouseEvent, key: string]
  }>()

  const active = defineModel<string | null>({ required: true })
  const drawerOpen = defineModel<boolean>('drawerOpen', { required: true })

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const projectList = ref<AiChatProject[]>([])
  const threadList = ref<AiChatThread[]>([])
  watch(
    () => props.projects,
    (next) => {
      projectList.value = next.map((item) => ({ ...item }))
    },
    { immediate: true }
  )
  watch(
    () => props.threads,
    (next) => {
      threadList.value = next.map((item) => ({ ...item }))
    },
    { immediate: true }
  )
  const search = ref('')
  const selectedProject = ref('')
  const viewMode = ref<'detailed' | 'compact'>('detailed')
  const addProjectOpen = ref(false)
  const settledOpen = ref(false)

  const projectTemplates = computed<Omit<AiChatProject, 'id'>[]>(() => [
    { code: 'WL', title: copy.value.newWorkload, kind: 'workload', icon: 'az az-workloads' },
    { code: 'DN', title: copy.value.newEdgeDns, kind: 'dns', icon: 'az az-edge-dns' },
    { code: 'FW', title: copy.value.newFirewall, kind: 'firewall', icon: 'az az-firewall' },
    {
      code: 'FN',
      title: copy.value.newFunction,
      kind: 'function',
      icon: 'az az-functions',
      inCloud: true
    },
    {
      code: 'OS',
      title: copy.value.newObjectStorage,
      kind: 'storage',
      icon: 'az az-object-storage',
      inCloud: true
    }
  ])

  const projectMap = computed(() => new Map(projectList.value.map((item) => [item.id, item])))
  const threadMap = computed(() => new Map(threadList.value.map((item) => [item.id, item])))

  const matchingThreads = computed(() => {
    const needle = search.value.trim().toLowerCase()
    return threadList.value.filter((item) => {
      if (selectedProject.value && item.projectId !== selectedProject.value) return false
      if (!needle) return true
      const projectTitle = projectMap.value.get(item.projectId)?.title ?? ''
      return (
        item.title.toLowerCase().includes(needle) || projectTitle.toLowerCase().includes(needle)
      )
    })
  })

  const toHistoryItem = (thread: AiChatThread): ConversationHistoryItem => ({
    id: thread.id,
    title: thread.title,
    updatedAt: thread.updatedAt,
    description: viewMode.value === 'detailed' ? thread.environment : undefined
  })

  const activeItems = computed(() =>
    matchingThreads.value.filter((item) => !item.settled && !item.snoozed).map(toHistoryItem)
  )
  const snoozedItems = computed(() =>
    matchingThreads.value.filter((item) => item.snoozed && !item.settled).map(toHistoryItem)
  )
  const settledItems = computed(() =>
    matchingThreads.value.filter((item) => item.settled).map(toHistoryItem)
  )

  watch(active, () => {
    drawerOpen.value = false
  })

  function create(event: MouseEvent) {
    drawerOpen.value = false
    emit('create', event)
  }

  function addProject(event: MouseEvent, template: Omit<AiChatProject, 'id'>) {
    const project = { ...template, id: `${template.kind}-${projectList.value.length + 1}` }
    projectList.value = [...projectList.value, project]
    selectedProject.value = project.id
    addProjectOpen.value = false
    emit('create-project', event, project)
  }

  function togglePinProject(event: MouseEvent, id: string) {
    projectList.value = projectList.value.map((item) =>
      item.id === id ? { ...item, pinned: !item.pinned } : item
    )
    emit('pin-project', event, id)
  }

  function toggleSnooze(event: MouseEvent | KeyboardEvent, id: string) {
    threadList.value = threadList.value.map((item) =>
      item.id === id ? { ...item, snoozed: !item.snoozed } : item
    )
    emit('snooze', event, id)
  }

  function toggleSettle(event: MouseEvent | KeyboardEvent, id: string) {
    threadList.value = threadList.value.map((item) =>
      item.id === id ? { ...item, settled: !item.settled, snoozed: false } : item
    )
    emit('settle', event, id)
  }

  function discardDraft(event: MouseEvent | KeyboardEvent, id: string) {
    const index = threadList.value.findIndex((item) => item.id === id)
    const thread = threadList.value[index]
    if (!thread) return
    const wasActive = active.value === id
    let undone = false
    threadList.value = threadList.value.filter((item) => item.id !== id)
    if (wasActive) active.value = null
    toast(copy.value.draftDiscarded, {
      action: {
        label: copy.value.undo,
        onClick: () => {
          undone = true
          const next = [...threadList.value]
          next.splice(index, 0, thread)
          threadList.value = next
          if (wasActive) active.value = id
        }
      },
      onClose: () => {
        if (!undone) emit('discard', event, id)
      }
    })
  }

  const PANEL_CLASS =
    'w-(--container-2xs) shrink-0 overflow-hidden border-e border-(--border-default) bg-(--bg-surface) max-md:hidden ' +
    'transition-[width] duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=closed]:w-0 data-[state=closed]:border-e-0'

  const PANEL_INNER_CLASS =
    'flex h-full w-(--container-2xs) flex-col gap-(--spacing-sm) overflow-y-auto p-(--spacing-xs) ' +
    '[--ai-chat-history-actions-width:--spacing(24)] pointer-coarse:[--ai-chat-history-actions-width:--spacing(9)]'
</script>

<template>
  <aside
    id="ai-chat-history"
    :aria-label="copy.history"
    :data-state="panelOpen ? 'open' : 'closed'"
    :inert="!panelOpen"
    :class="PANEL_CLASS"
  >
    <div :class="PANEL_INNER_CLASS">
      <div
        class="flex items-center gap-(--spacing-2xs) border-b border-(--border-default) pb-(--spacing-xs)"
      >
        <Input
          v-model="search"
          size="small"
          :placeholder="copy.search"
          :aria-label="copy.searchConversations"
          role="searchbox"
          autocomplete="off"
          class="min-w-0 flex-1"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
        <AiChatProjectFilter
          v-model="selectedProject"
          :projects="projectList"
          :labels="labels"
          @toggle-pin="togglePinProject"
        />
        <Popover
          v-model:open="addProjectOpen"
          side="bottom"
          align="end"
          size="small"
        >
          <PopoverTrigger>
            <IconButton
              icon="az az-folder-plus"
              :aria-label="copy.addProject"
              variant="ghost"
              size="small"
            />
          </PopoverTrigger>
          <PopoverContent>
            <div class="flex flex-col gap-0.5 p-(--spacing-xs)">
              <span class="px-(--spacing-sm) py-(--spacing-2xs) text-label-xs text-(--text-muted)">
                {{ copy.addResource }}
              </span>
              <Button
                v-for="template in projectTemplates"
                :key="template.title"
                :label="template.title"
                :icon="template.icon"
                variant="ghost"
                size="small"
                class="w-full"
                @click="(event: MouseEvent) => addProject(event, template)"
              />
            </div>
          </PopoverContent>
        </Popover>
        <Tooltip :content="copy.newThread">
          <IconButton
            icon="az az-square-pen"
            :aria-label="copy.newThread"
            variant="ghost"
            size="small"
            @click="create"
          />
        </Tooltip>
      </div>

      <div class="flex items-center justify-between px-(--spacing-xs)">
        <span class="text-label-xs text-(--text-muted)">
          {{ selectedProject ? projectMap.get(selectedProject)?.title : copy.threads }}
        </span>
        <Tooltip :content="viewMode === 'detailed' ? copy.singleLineView : copy.detailedView">
          <IconButton
            :icon="viewMode === 'detailed' ? 'az az-list' : 'az az-layout-grid'"
            :aria-label="viewMode === 'detailed' ? copy.singleLineView : copy.detailedView"
            variant="ghost"
            size="small"
            @click="viewMode = viewMode === 'detailed' ? 'compact' : 'detailed'"
          />
        </Tooltip>
      </div>

      <AiChatHistoryList
        v-model="active"
        :items="activeItems"
        :thread-map="threadMap"
        :project-map="projectMap"
        :view-mode="viewMode"
        :now="now"
        :labels="labels"
        @snooze="toggleSnooze"
        @settle="toggleSettle"
        @discard="discardDraft"
      />

      <div
        v-if="snoozedItems.length"
        class="flex flex-col gap-(--spacing-2xs) pt-(--spacing-xs)"
      >
        <span class="px-(--spacing-xs) text-label-xs text-(--text-muted)">
          {{ copy.snoozedCount(snoozedItems.length) }}
        </span>
        <AiChatHistoryList
          v-model="active"
          :items="snoozedItems"
          :aria-label="copy.snoozedConversations"
          :thread-map="threadMap"
          :project-map="projectMap"
          :view-mode="viewMode"
          :now="now"
          :labels="labels"
          @snooze="toggleSnooze"
          @settle="toggleSettle"
          @discard="discardDraft"
        />
      </div>

      <div
        v-if="settledItems.length"
        class="flex flex-col gap-(--spacing-2xs) pt-(--spacing-xs)"
      >
        <Button
          :label="copy.settledCount(settledItems.length)"
          :icon="settledOpen ? 'az az-chevron-down' : 'az az-chevron-right'"
          icon-position="trailing"
          variant="ghost"
          size="small"
          class="w-full"
          @click="settledOpen = !settledOpen"
        />
        <AiChatHistoryList
          v-if="settledOpen"
          v-model="active"
          :items="settledItems"
          :aria-label="copy.settledConversations"
          :thread-map="threadMap"
          :project-map="projectMap"
          :view-mode="viewMode"
          :now="now"
          :labels="labels"
          @snooze="toggleSnooze"
          @settle="toggleSettle"
          @discard="discardDraft"
        />
      </div>
    </div>
  </aside>

  <Drawer
    v-model:open="drawerOpen"
    side="start"
    size="small"
  >
    <DrawerContent>
      <DrawerHeader class="w-full">
        <DrawerTitle>{{ copy.history }}</DrawerTitle>
      </DrawerHeader>
      <div class="flex flex-col gap-(--spacing-xs) px-(--spacing-md) pb-(--spacing-xs)">
        <div class="flex items-center gap-(--spacing-2xs)">
          <Input
            v-model="search"
            size="small"
            :placeholder="copy.search"
            :aria-label="copy.searchConversations"
            role="searchbox"
            autocomplete="off"
            class="min-w-0 flex-1"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
          <AiChatProjectFilter
            v-model="selectedProject"
            :projects="projectList"
            :labels="labels"
            @toggle-pin="togglePinProject"
          />
        </div>
        <Button
          :label="copy.newChat"
          icon="az az-square-pen"
          variant="ghost"
          size="small"
          class="w-full"
          @click="create"
        />
      </div>
      <DrawerBody>
        <div
          class="[--ai-chat-history-actions-width:--spacing(24)] pointer-coarse:[--ai-chat-history-actions-width:--spacing(9)]"
        >
          <AiChatHistoryList
            v-model="active"
            :items="activeItems"
            :thread-map="threadMap"
            :project-map="projectMap"
            :view-mode="viewMode"
            :now="now"
            :labels="labels"
            @snooze="toggleSnooze"
            @settle="toggleSettle"
            @discard="discardDraft"
          />
        </div>
      </DrawerBody>
    </DrawerContent>
  </Drawer>
</template>
