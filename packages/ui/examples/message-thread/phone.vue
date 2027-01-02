<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Ticket 1042 conversation">
    <MessageThread.Item
      author="Jane Doe"
      from="agent"
      channel="phone"
      timestamp="2026-11-07T10:00:00Z"
    >
      Call summary: the customer confirmed the new billing address.
    </MessageThread.Item>
  </MessageThread>
</template>
