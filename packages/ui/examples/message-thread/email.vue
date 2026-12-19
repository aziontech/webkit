<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Ticket 1042 conversation">
    <MessageThread.Item
      author="Alex Morgan"
      channel="email"
      timestamp="2026-11-07T08:00:00Z"
      :to="['support@example.com']"
    >
      Sent by email.
    </MessageThread.Item>
  </MessageThread>
</template>
