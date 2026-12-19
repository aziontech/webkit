<script setup>
  import ChatMessage from '@aziontech/ui/chat-message'
  import ResponseBranches from '@aziontech/ui/response-branches'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import { onBeforeUnmount, ref } from 'vue'

  const turns = ref([
    {
      prompt: 'How do I purge the cache of one URL?',
      answer: 'Open **Real-Time Purge**, choose *URL* as the purge type and paste the address.',
      status: 'success'
    }
  ])
  const version = ref(0)
  const editing = ref(false)
  let timer

  function edit(event, text) {
    turns.value = [...turns.value, { prompt: text, answer: '', status: 'pending' }]
    version.value = turns.value.length - 1
    const turn = turns.value[version.value]
    clearTimeout(timer)
    timer = setTimeout(() => {
      turn.answer =
        'Open **Real-Time Purge** and paste the address. It reaches every data center in a few seconds.'
      turn.status = 'success'
    }, 1200)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-lg)">
    <ChatMessage
      v-model:editing="editing"
      from="user"
      timestamp="10:41"
      @edit="edit"
    >
      {{ turns[version].prompt }}
      <template #actions>
        <ChatMessage.Actions
          copyable
          editable
        >
          <template
            v-if="turns.length > 1"
            #leading
          >
            <ResponseBranches
              v-model="version"
              :count="turns.length"
              aria-label="Prompt versions"
            />
          </template>
        </ChatMessage.Actions>
      </template>
    </ChatMessage>
    <ChatMessage
      :status="turns[version].status"
      loading-label="Generating a new response"
    >
      <StreamingResponse :content="turns[version].answer" />
    </ChatMessage>
  </div>
</template>
