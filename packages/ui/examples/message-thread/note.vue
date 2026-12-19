<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Ticket 2187 conversation">
    <MessageThread.Item
      type="note"
      author="John Smith"
      from="agent"
      timestamp="2026-11-09T14:09:00Z"
    >
      The origin for acme-store is timing out. Escalating to the networking team.
    </MessageThread.Item>
  </MessageThread>
</template>
