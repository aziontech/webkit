<script setup>
  import ChatMessage from '@aziontech/ui/chat-message'
  import ResponseBranches from '@aziontech/ui/response-branches'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import { onBeforeUnmount, ref } from 'vue'

  const versions = ref([
    'Open **Real-Time Purge**, choose *URL*, paste the paths and select Purge.',
    'Use a **wildcard purge** (`/assets/*`) when many files changed at once; it clears every match in one request.',
    'If the files change on every deploy, add a **version to the file name** instead of purging: the new name is a new cache entry.'
  ])
  const active = ref(2)
  const regenerating = ref(false)
  let timer

  function regenerate() {
    if (regenerating.value) return
    regenerating.value = true
    timer = setTimeout(() => {
      versions.value = [
        ...versions.value,
        'Purge by **cache key** from the Azion CLI to automate it in your deploy pipeline.'
      ]
      active.value = versions.value.length - 1
      regenerating.value = false
    }, 800)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ChatMessage timestamp="10:44">
      <ResponseBranches
        v-model="active"
        :count="versions.length"
        :disabled="regenerating"
      >
        <template #default="{ index }">
          <StreamingResponse :content="versions[index]" />
        </template>
      </ResponseBranches>
      <template #actions>
        <ChatMessage.Actions
          copyable
          :copy-text="versions[active]"
          retryable
          :disabled="regenerating"
          @retry="regenerate"
        />
      </template>
    </ChatMessage>
  </div>
</template>
