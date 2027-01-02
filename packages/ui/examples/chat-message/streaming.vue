<script setup>
  import ChatMessageRoot from '@aziontech/ui/chat-message-root'
  import StreamingResponse from '@aziontech/ui/streaming-response'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ChatMessageRoot status="streaming">
      <StreamingResponse
        content="The 502 responses started at 14:05, when the **origin certificate**"
        streaming
      />
    </ChatMessageRoot>
  </div>
</template>
