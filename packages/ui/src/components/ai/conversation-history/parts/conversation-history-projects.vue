<script setup lang="ts">
  import { defineAsyncComponent, h, ref } from 'vue'

  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { useConversationHistoryContext } from '../composables/use-conversation-history-context'
  import type { ConversationHistoryProjectRow as ProjectRow } from '../composables/use-conversation-history-projects'
  import { toggleIn } from '../lib/toggle-key'
  import type { ConversationHistoryProjectSort } from '../lib/types'
  import ConversationHistoryProjectRow from './conversation-history-project-row.vue'
  import ConversationHistorySection from './conversation-history-section.vue'

  defineOptions({
    name: 'ConversationHistoryProjects',
    inheritAttrs: false
  })

  export interface ConversationHistoryProjectsProps {
    /** The projects and their chats, in display order. */
    rows: ProjectRow[]
    /** Whether the Projects section is expanded. */
    open?: boolean
    /** Opens every project, as a search does. */
    expandAll?: boolean
    /** Shows the sort menu. */
    sortable?: boolean
    /** Shows New project in the section header. */
    projectCreatable?: boolean
  }

  const props = withDefaults(defineProps<ConversationHistoryProjectsProps>(), {
    open: true,
    expandAll: false,
    sortable: false,
    projectCreatable: false
  })

  const emit = defineEmits<{
    toggle: [event: MouseEvent]
    'project-create': [event: MouseEvent]
  }>()

  const openKeys = defineModel<string[]>('openKeys', { default: () => [] })
  const projectSort = defineModel<ConversationHistoryProjectSort>('projectSort', {
    default: 'recent'
  })

  const ctx = useConversationHistoryContext()
  const ConversationHistoryTip = defineAsyncComponent(
    () => import('./conversation-history-tip.vue')
  )

  const ProjectSortMenu = defineAsyncComponent({
    loader: () => import('./conversation-history-project-sort.vue'),
    loadingComponent: {
      inheritAttrs: false,
      render: () =>
        h(IconButton, {
          icon: 'az az-filter',
          ariaLabel: ctx.t('conversationHistory.organizeProjects'),
          variant: 'ghost',
          size: 'small',
          disabled: true
        })
    },
    delay: 0
  })

  const isProjectOpen = (id: string): boolean => props.expandAll || openKeys.value.includes(id)
  const toggleProject = (id: string): void => {
    if (!props.expandAll) openKeys.value = toggleIn(openKeys.value, id)
  }

  const actionsEl = ref<HTMLElement | null>(null)
  const engaged = ref(false)
  const control = (part: string) => (): HTMLElement | null =>
    actionsEl.value?.querySelector<HTMLElement>(`[data-testid="${ctx.testId.value}__${part}"]`) ??
    null
</script>

<template>
  <ConversationHistorySection
    :label="ctx.t('conversationHistory.projects')"
    :open="open"
    eager
    :data-testid="`${ctx.testId.value}__projects`"
    @toggle="(event: MouseEvent) => emit('toggle', event)"
  >
    <template #actions>
      <span
        v-if="sortable || projectCreatable"
        ref="actionsEl"
        class="flex shrink-0 items-center pe-(--spacing-2xs)"
        @pointerenter="engaged = true"
        @focusin.capture="engaged = true"
      >
        <ProjectSortMenu
          v-if="sortable"
          v-model="projectSort"
          :data-testid="`${ctx.testId.value}__sort`"
        />
        <IconButton
          v-if="projectCreatable"
          icon="az az-plus"
          :aria-label="ctx.t('conversationHistory.newProject')"
          variant="ghost"
          size="small"
          :data-testid="`${ctx.testId.value}__project-create`"
          @click="(event: MouseEvent) => emit('project-create', event)"
        />
      </span>
      <template v-if="engaged">
        <ConversationHistoryTip
          v-if="sortable"
          :trigger="control('sort')"
          :content="ctx.t('conversationHistory.organizeProjects')"
          :test-id="`${ctx.testId.value}__sort-tooltip`"
        />
        <ConversationHistoryTip
          key="project-create"
          v-if="projectCreatable"
          :trigger="control('project-create')"
          :content="ctx.t('conversationHistory.newProject')"
          :test-id="`${ctx.testId.value}__project-create-tooltip`"
        />
      </template>
    </template>
    <template #default="{ labelId }">
      <ul
        :aria-labelledby="labelId"
        class="m-0 flex list-none flex-col p-0"
      >
        <ConversationHistoryProjectRow
          v-for="row in rows"
          :key="row.project.id"
          :row="row"
          :open="isProjectOpen(row.project.id)"
          :data-testid="`${ctx.testId.value}__project`"
          @toggle="toggleProject(row.project.id)"
        />
      </ul>
    </template>
  </ConversationHistorySection>
</template>
