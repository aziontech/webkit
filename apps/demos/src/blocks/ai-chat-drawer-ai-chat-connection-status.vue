<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { AiChatConnection } from '@aziontech/ui/utils/ai-chat'
  import { computed, ref, watch } from 'vue'

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'

  const props = withDefaults(
    defineProps<{
      connection: AiChatConnection
      resuming: boolean
      sessionGenerating: boolean
      loading: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
    }>(),
    { labels: () => ({}) }
  )

  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))

  const wasConnected = ref(props.connection === 'connected')
  watch(
    () => props.connection,
    (value) => {
      if (value === 'connected') wasConnected.value = true
    }
  )
  const reconnecting = computed(
    () => (wasConnected.value && props.connection === 'connecting') || props.resuming
  )
  const offline = computed(
    () =>
      !reconnecting.value &&
      (props.connection === 'error' || (wasConnected.value && props.connection === 'disconnected'))
  )
</script>

<template>
  <StatusIndicator
    v-if="reconnecting"
    key="reconnecting"
    severity="warning"
    :label="copy.reconnecting"
    loading
  />
  <Alert
    v-else-if="offline"
    key="offline"
    severity="danger"
    size="small"
    :title="copy.connectionLost"
  >
    {{ copy.connectionLostDescription }}
  </Alert>
  <StatusIndicator
    v-else-if="sessionGenerating && !loading"
    key="elsewhere"
    severity="info"
    :label="copy.respondingElsewhere"
    loading
  />
</template>
