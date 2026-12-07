<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import { computed } from 'vue'

  import {
    agentHow,
    agentLabel,
    agentOptions,
    connectTabs,
    firstTaskPrompt,
    isAgentId
  } from '../agents'
  import type {
    CreateAgentOnboardingAgentId,
    CreateAgentOnboardingConnection,
    CreateAgentOnboardingToken
  } from '../types'
  import AgentStatus from './agent-status.vue'

  export interface AgentStepsProps {
    /** The token the commands carry; null shows Create token. */
    token: CreateAgentOnboardingToken | null
    /** Create token is in flight. */
    creatingToken: boolean
    /** Why the token was not created, under Create token. */
    tokenError: string
    /** What the console knows about the agent's connection. */
    connection: CreateAgentOnboardingConnection
  }

  const props = defineProps<AgentStepsProps>()

  const emit = defineEmits<{
    'create-token': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-command': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-prompt': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    continue: [event: MouseEvent]
  }>()

  const agent = defineModel<CreateAgentOnboardingAgentId>('agent', { required: true })

  const onPick = (value: string | undefined) => {
    if (value && isAgentId(value)) agent.value = value
  }

  const tabs = computed(() => connectTabs(agent.value, props.token?.value ?? ''))
  const prompt = computed(() => firstTaskPrompt(agent.value))
  const label = computed(() => agentLabel(agent.value))
</script>

<template>
  <Card :padded="false">
    <template #default>
      <ol
        class="m-0 flex list-none flex-col divide-y divide-(--border-muted) p-0"
        aria-label="Onboarding steps"
      >
        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >1</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2
              id="agent-onboarding-pick"
              class="text-title-sm text-(--text-default)"
            >
              Pick your agent
            </h2>
            <RadioGroup
              :model-value="agent"
              variant="card"
              orientation="horizontal"
              name="agent"
              aria-labelledby="agent-onboarding-pick"
              :options="agentOptions"
              @update:model-value="onPick"
            />
          </div>
        </li>

        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >2</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2 class="text-title-sm text-(--text-default)">Create a token for it</h2>
            <p class="text-pretty text-body-sm text-(--text-muted)">
              {{ label }} signs every call with a personal token and can do what you can. Revoke it
              in Personal tokens at any time.
            </p>
            <Alert
              v-if="token"
              severity="success"
              size="small"
              :label="`${token.name} is ready and already in the command below. Copy it now: the token is shown once.`"
            />
            <div
              v-else
              class="flex flex-col items-start gap-(--spacing-sm)"
            >
              <Button
                label="Create token"
                icon="az az-key"
                variant="secondary"
                size="medium"
                :loading="creatingToken"
                @click="(event: MouseEvent) => emit('create-token', event, agent)"
              />
              <Alert
                v-if="tokenError"
                severity="danger"
                size="small"
                :label="tokenError"
              />
            </div>
          </div>
        </li>

        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >3</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2 class="text-title-sm text-(--text-default)">Connect Azion</h2>
            <p class="text-pretty text-body-sm text-(--text-muted)">{{ agentHow(agent) }}</p>
            <CodeBlock
              :key="agent"
              :tabs="tabs"
              :show-line-numbers="false"
              :copy-aria-label="`Copy the ${label} setup`"
              class="w-full"
              @copy="(event: MouseEvent) => emit('copy-command', event, agent)"
            />
          </div>
        </li>

        <li class="flex min-w-0 gap-(--spacing-md) p-(--spacing-lg)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--bg-surface-overlay) text-label-sm text-(--text-default)"
            aria-hidden="true"
            >4</span
          >
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)">
            <h2 class="text-title-sm text-(--text-default)">Give it a first task</h2>
            <p class="text-pretty text-body-sm text-(--text-muted)">
              Paste the prompt in {{ label }} from your project folder. It checks the connection,
              reads the code and asks before it deploys.
            </p>
            <div class="flex">
              <CopyPromptButton
                :value="prompt"
                label="Copy first prompt"
                :agents="[]"
                @copy="(event: MouseEvent) => emit('copy-prompt', event, agent)"
              />
            </div>
            <AgentStatus
              :connection="connection"
              :agent="agent"
              @continue="(event: MouseEvent) => emit('continue', event)"
            />
          </div>
        </li>
      </ol>
    </template>
  </Card>
</template>
