<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Ticket 1042 conversation">
    <MessageThread.Item
      author="Sam Lee"
      channel="chat"
      timestamp="2026-11-07T09:00:00Z"
    >
      Sent from the chat on example.com.
    </MessageThread.Item>
  </MessageThread>
</template>
