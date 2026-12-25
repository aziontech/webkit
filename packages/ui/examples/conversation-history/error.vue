<script setup>
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import PromptInput from '@aziontech/ui/prompt-input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SuggestionGroup from '@aziontech/ui/suggestion-group'
  import { ref } from 'vue'

  const error = ref('The history service did not answer. Check your connection and try again.')
  const loading = ref(false)
  const prompt = ref('')
  const suggestions = [
    { id: 'purge', label: 'Purge the cache of one URL' },
    { id: 'waf', label: 'Block login attempts with a WAF rule' },
    { id: 'images', label: 'Resize images on the fly' }
  ]

  const onRetry = () => {
    error.value = ''
    loading.value = true
  }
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
            :error="error"
            :loading="loading"
            searchable
            creatable
            @retry="onRetry"
          />
        </div>
      </ScrollArea>
    </div>
    <section
      aria-labelledby="error-new-chat"
      class="hidden min-w-0 flex-1 flex-col items-center justify-center gap-(--spacing-md) p-(--spacing-md) sm:flex"
    >
      <h2
        id="error-new-chat"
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
