<script setup>
  import ChatMessage from '@aziontech/ui/chat-message'
  import ResponseBranches from '@aziontech/ui/response-branches'
  import { ref } from 'vue'

  const prompts = [
    'How do I purge the cache of one URL?',
    'How do I purge the cache of a whole folder?'
  ]
  const active = ref(1)
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col">
    <ChatMessage
      from="user"
      timestamp="10:41"
    >
      {{ prompts[active] }}
      <template #actions>
        <ChatMessage.Actions copyable>
          <template #leading>
            <ResponseBranches
              v-model="active"
              :count="prompts.length"
              aria-label="Prompt versions"
            />
          </template>
        </ChatMessage.Actions>
      </template>
    </ChatMessage>
  </div>
</template>
