<script setup lang="ts">
  import { defineAsyncComponent, h } from 'vue'

  import Input from '../../../input/input/input.vue'
  import { useConversationHistoryContext } from '../composables/use-conversation-history-context'
  import { NEW_CHAT_CLASS } from '../lib/conversation-history-classes'

  defineOptions({
    name: 'ConversationHistoryHeader',
    inheritAttrs: false
  })

  export interface ConversationHistoryHeaderProps {
    /** Shows the top toolbar (Search, New project, New chat as icon buttons). */
    showToolbar?: boolean
    /** Shows New chat: a row, or a toolbar button with `showToolbar`. */
    creatable?: boolean
    /** Shows New project in the toolbar. */
    projectCreatable?: boolean
    /** Shows the search field. */
    searchable?: boolean
  }

  withDefaults(defineProps<ConversationHistoryHeaderProps>(), {
    showToolbar: false,
    creatable: false,
    projectCreatable: false,
    searchable: false
  })

  const emit = defineEmits<{
    'search-open': [event: MouseEvent | KeyboardEvent]
    create: [event: MouseEvent]
    'project-create': [event: MouseEvent]
  }>()

  const query = defineModel<string>('query', { default: '' })

  const ctx = useConversationHistoryContext()

  const ConversationHistoryToolbar = defineAsyncComponent({
    loader: () => import('./conversation-history-toolbar.vue'),
    loadingComponent: {
      inheritAttrs: false,
      render: () => h('div', { class: 'h-(--height-row-md)', 'aria-hidden': 'true' })
    },
    delay: 0
  })
</script>

<template>
  <ConversationHistoryToolbar
    v-if="showToolbar"
    :creatable="creatable"
    :project-creatable="projectCreatable"
    :data-testid="`${ctx.testId.value}__toolbar`"
    @search-open="(event: MouseEvent | KeyboardEvent) => emit('search-open', event)"
    @create="(event: MouseEvent) => emit('create', event)"
    @project-create="(event: MouseEvent) => emit('project-create', event)"
  />
  <div
    v-if="(creatable && !showToolbar) || searchable"
    class="flex flex-col gap-(--spacing-xs)"
  >
    <button
      v-if="creatable && !showToolbar"
      type="button"
      :class="NEW_CHAT_CLASS"
      :data-testid="`${ctx.testId.value}__create`"
      @click="(event: MouseEvent) => emit('create', event)"
    >
      <span
        class="flex size-8 shrink-0 items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <i
          aria-hidden="true"
          class="az az-square-pen size-4 shrink-0 text-[length:inherit] leading-none text-(--text-muted) group-hover:text-(--text-default) group-focus-visible:text-(--text-default)"
        />
      </span>
      <span class="min-w-0 flex-1 truncate">{{ ctx.t('conversationHistory.newChat') }}</span>
    </button>
    <Input
      v-if="searchable"
      v-model="query"
      :aria-label="ctx.t('conversationHistory.search')"
      :placeholder="ctx.t('conversationHistory.search')"
      role="searchbox"
      enterkeyhint="search"
      autocomplete="off"
      :spellcheck="false"
      :data-testid="`${ctx.testId.value}__search`"
    >
      <template #leading>
        <i
          aria-hidden="true"
          class="az az-search"
        />
      </template>
    </Input>
  </div>
</template>
