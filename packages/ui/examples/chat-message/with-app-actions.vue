<script setup>
  import ChatMessage from '@aziontech/ui/chat-message'
  import IconButton from '@aziontech/ui/icon-button'
  import Sources from '@aziontech/ui/sources'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import { onBeforeUnmount, ref } from 'vue'

  const sources = [
    { title: 'Real-Time Purge', href: 'https://www.azion.com/en/documentation/' },
    {
      title: 'aziontech/azion',
      href: 'https://github.com/aziontech/azion',
      icon: 'az az-github'
    }
  ]
  const answer =
    'Run `azion purge urls` with the address of the object [1]. The purge reaches every data center in a few seconds [2].'
  const feedback = ref(null)
  const sending = ref(false)
  const saved = ref(false)
  let timer

  function rate(value) {
    feedback.value = value
    sending.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (sending.value = false), 1200)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ChatMessage timestamp="10:44">
      <StreamingResponse
        :content="answer"
        :sources="sources"
      />
      <template #actions>
        <ChatMessage.Actions
          aria-label="Response actions"
          copyable
          show-read-aloud
          read-aloud-text="Run azion purge urls with the address of the object. The purge reaches every data center in a few seconds."
        >
          <ChatMessage.Feedback
            :model-value="feedback"
            :loading="sending"
            @update:model-value="rate"
          />
          <IconButton
            :icon="saved ? 'az az-bookmark-fill' : 'az az-bookmark'"
            aria-label="Save answer"
            :aria-pressed="saved"
            variant="ghost"
            size="medium"
            @click="saved = !saved"
          />
          <template #trailing>
            <Sources :items="sources" />
          </template>
        </ChatMessage.Actions>
      </template>
    </ChatMessage>
  </div>
</template>
