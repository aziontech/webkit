<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import { agentLabel } from '../agents'
  import type { CreateAgentOnboardingAgentId, CreateAgentOnboardingConnection } from '../types'

  export interface AgentStatusProps {
    /** What the console knows about the agent's connection. */
    connection: CreateAgentOnboardingConnection
    /** The agent picked in step 1, named while the page waits. */
    agent: CreateAgentOnboardingAgentId
  }

  const props = defineProps<AgentStatusProps>()

  const emit = defineEmits<{
    continue: [event: MouseEvent]
  }>()

  const connected = computed(() => props.connection.status === 'connected')
  const caller = computed(() => agentLabel(props.connection.agent ?? props.agent))
  const firstCall = computed(() => props.connection.firstCall || 'the Azion MCP server')
</script>

<template>
  <div
    class="flex min-w-0 flex-col gap-(--spacing-sm) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised) p-(--spacing-md) sm:flex-row sm:items-center sm:justify-between"
    role="status"
    data-testid="create-agent-onboarding__status"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
      <StatusIndicator
        :severity="connected ? 'success' : 'info'"
        :live="!connected"
        :label="connected ? 'Connected' : `Waiting for ${caller}`"
      />
      <p
        v-if="connected"
        class="text-pretty text-body-sm text-(--text-muted)"
      >
        {{ caller }} called
        <code class="text-body-code-sm text-(--text-default)">{{ firstCall }}</code
        >{{ ' '
        }}<Timestamp
          v-if="connection.connectedAt"
          :value="connection.connectedAt"
          format="relative"
        />. Your account is ready for it.
      </p>
      <p
        v-else
        class="text-pretty text-body-sm text-(--text-muted)"
      >
        This changes to Connected on the first call your agent signs with the token. Keep the page
        open.
      </p>
    </div>
    <Button
      v-if="connected"
      label="Go to Home"
      variant="primary"
      size="medium"
      icon-position="trailing"
      icon="az az-arrow-right"
      class="shrink-0"
      @click="(event: MouseEvent) => emit('continue', event)"
    />
  </div>
</template>
