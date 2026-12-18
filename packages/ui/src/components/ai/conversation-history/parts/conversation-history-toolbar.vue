<script setup lang="ts">
  import { computed, defineAsyncComponent, ref, useAttrs } from 'vue'

  import IconButton from '../../../action/icon-button/icon-button.vue'
  import SearchTrigger from '../../../action/search-trigger/search-trigger.vue'
  import { useConversationHistoryContext } from '../composables/use-conversation-history-context'

  defineOptions({
    name: 'ConversationHistoryToolbar',
    inheritAttrs: false
  })

  export interface ConversationHistoryToolbarProps {
    /** Shows the New chat button. */
    creatable?: boolean
    /** Shows the New project button. */
    projectCreatable?: boolean
  }

  withDefaults(defineProps<ConversationHistoryToolbarProps>(), {
    creatable: false,
    projectCreatable: false
  })

  const emit = defineEmits<{
    'search-open': [event: MouseEvent | KeyboardEvent]
    create: [event: MouseEvent]
    'project-create': [event: MouseEvent]
  }>()

  const attrs = useAttrs()
  const ctx = useConversationHistoryContext()
  const ConversationHistoryTip = defineAsyncComponent(
    () => import('./conversation-history-tip.vue')
  )

  const testId = computed<string>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'conversation-history-toolbar'
  })

  const barEl = ref<HTMLElement | null>(null)
  const control = (part: string) => (): HTMLElement | null =>
    barEl.value?.querySelector<HTMLElement>(`[data-testid="${testId.value}__${part}"]`) ?? null
</script>

<template>
  <div
    ref="barEl"
    v-bind="$attrs"
    class="flex min-w-0 items-center gap-(--spacing-2xs)"
    :data-testid="testId"
  >
    <SearchTrigger
      :label="ctx.t('conversationHistory.searchChats')"
      class="min-w-0 flex-1 [&_kbd]:hidden"
      :data-testid="`${testId}__search`"
      @open="(event: MouseEvent | KeyboardEvent) => emit('search-open', event)"
    />
    <IconButton
      v-if="projectCreatable"
      icon="az az-folder-plus"
      :aria-label="ctx.t('conversationHistory.newProject')"
      variant="ghost"
      size="medium"
      :data-testid="`${testId}__project-create`"
      @click="(event: MouseEvent) => emit('project-create', event)"
    />
    <IconButton
      key="create"
      v-if="creatable"
      icon="az az-square-pen"
      :aria-label="ctx.t('conversationHistory.newChat')"
      variant="ghost"
      size="medium"
      :data-testid="`${testId}__create`"
      @click="(event: MouseEvent) => emit('create', event)"
    />
    <ConversationHistoryTip
      v-if="projectCreatable"
      :trigger="control('project-create')"
      :content="ctx.t('conversationHistory.newProject')"
      :test-id="`${testId}__project-create-tooltip`"
    />
    <ConversationHistoryTip
      key="create"
      v-if="creatable"
      :trigger="control('create')"
      :content="ctx.t('conversationHistory.newChat')"
      :test-id="`${testId}__create-tooltip`"
    />
  </div>
</template>
