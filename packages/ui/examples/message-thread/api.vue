<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Ticket 1042 conversation">
    <MessageThread.Item
      author="Acme Monitoring"
      channel="api"
      timestamp="2026-11-07T12:00:00Z"
    >
      Created through the API by the monitoring integration.
    </MessageThread.Item>
  </MessageThread>
</template>
