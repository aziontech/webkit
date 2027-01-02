<script setup lang="ts">
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { onMounted } from 'vue'

  import SessionHeader from '../parts/session-header.vue'
  import SessionWire from '../parts/session-wire.vue'

  const { announce } = useAnnouncer()
  onMounted(() => announce('Session expired. Signing you out.'))
</script>

<template>
  <div
    data-block="state/state-page-skeleton"
    aria-busy="true"
    class="flex h-screen flex-col overflow-hidden bg-(--bg-canvas) animate-fade-in motion-reduce:animate-none"
  >
    <span class="sr-only">Session expired. Signing you out.</span>

    <SessionHeader />

    <SessionWire page="detail" />
  </div>
</template>
