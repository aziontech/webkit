<script setup>
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import PromptInput from '@aziontech/ui/prompt-input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SuggestionGroup from '@aziontech/ui/suggestion-group'
  import { ref } from 'vue'

  const prompt = ref('')
  const suggestions = [
    { id: 'purge', label: 'Purge the cache of one URL' },
    { id: 'waf', label: 'Block login attempts with a WAF rule' },
    { id: 'images', label: 'Resize images on the fly' }
  ]
</script>

<template>
  <div
    class="flex h-112 w-full overflow-hidden rounded-(--shape-card) border border-(--border-default)"
  >
    <div
      class="w-full shrink-0 bg-(--bg-surface) sm:w-(--container-3xs) sm:border-e sm:border-(--border-default)"
    >
      <ScrollArea
        fade
        class="h-full w-full"
      >
        <div class="p-(--spacing-xs)">
          <ConversationHistory
            loading
            searchable
            creatable
            aria-label="Conversation history, loading"
          />
        </div>
      </ScrollArea>
    </div>
    <section
      aria-labelledby="loading-new-chat"
      class="hidden min-w-0 flex-1 flex-col items-center justify-center gap-(--spacing-md) p-(--spacing-md) sm:flex"
    >
      <h2
        id="loading-new-chat"
        class="m-0 text-heading-sm text-(--text-default)"
      >
        What can I help with?
      </h2>
      <PromptInput
        v-model="prompt"
        class="w-full max-w-(--container-xl)"
        @submit="prompt = ''"
      >
        <template #actions>
          <PromptInput.AttachButton />
        </template>
      </PromptInput>
      <SuggestionGroup
        :items="suggestions"
        aria-label="Suggested prompts"
        @select="(event, item) => (prompt = item.label)"
      />
    </section>
  </div>
</template>
