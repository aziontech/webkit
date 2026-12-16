<script setup>
  import Button from '@aziontech/ui/button'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import SubagentCard from '@aziontech/ui/subagent-card'
  import { ref } from 'vue'

  const open = ref(false)
  const status = ref('running')

  function restart() {
    status.value = 'running'
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-sm)">
    <div class="flex flex-wrap items-center gap-(--spacing-xs)">
      <Button
        :label="open ? 'Hide messages' : 'Show messages'"
        variant="outline"
        size="small"
        @click="open = !open"
      />
      <Button
        v-if="status !== 'running'"
        label="Run again"
        variant="ghost"
        size="small"
        @click="restart"
      />
    </div>
    <SubagentCard
      v-model:open="open"
      name="auditor"
      title="Checking the firewall rules of acme-store"
      :description="
        status === 'running' ? 'Reading rule 4 of 12.' : 'Stopped before it read every rule.'
      "
      :status="status"
      stoppable
      @stop="status = 'canceled'"
    >
      <StreamingResponse
        content="Rules 1 to 3 block known bad bots and rate-limit the **/login** path."
      />
    </SubagentCard>
  </div>
</template>
