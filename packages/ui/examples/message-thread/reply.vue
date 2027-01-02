<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Ticket 2187 conversation">
    <MessageThread.Item
      type="reply"
      author="Priya Patel"
      from="customer"
      channel="chat"
      timestamp="2026-11-09T14:05:00Z"
    >
      My site returns a 502 error since this morning.
    </MessageThread.Item>
  </MessageThread>
</template>
