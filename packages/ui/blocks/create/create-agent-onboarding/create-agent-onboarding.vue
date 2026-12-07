<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import { computed } from 'vue'

  import AgentSteps from './parts/agent-steps.vue'
  import OtherWays from './parts/other-ways.vue'
  import { sampleNow, sampleUserName } from './sample'
  import type {
    CreateAgentOnboardingAgentId,
    CreateAgentOnboardingConnection,
    CreateAgentOnboardingDoor,
    CreateAgentOnboardingToken
  } from './types'

  export type {
    CreateAgentOnboardingAgentId,
    CreateAgentOnboardingConnection,
    CreateAgentOnboardingDoor,
    CreateAgentOnboardingStatus,
    CreateAgentOnboardingToken
  } from './types'

  export interface CreateAgentOnboardingProps {
    /** First name in the greeting. Left out, the sample renders. */
    userName?: string
    /** The account e-mail on the account control. */
    accountEmail?: string
    /** The token created for the agent; null until Create token answers. */
    token?: CreateAgentOnboardingToken | null
    /** Create token is in flight; the button spins. */
    creatingToken?: boolean
    /** Why the token was not created, shown under Create token. */
    tokenError?: string
    /** What the console knows about the agent; left out, the page waits. */
    connection?: CreateAgentOnboardingConnection
  }

  const props = withDefaults(defineProps<CreateAgentOnboardingProps>(), {
    userName: undefined,
    accountEmail: 'name@example.com',
    token: null,
    creatingToken: false,
    tokenError: '',
    connection: () => ({ status: 'waiting' })
  })

  const emit = defineEmits<{
    'create-token': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-command': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    'copy-prompt': [event: MouseEvent, agent: CreateAgentOnboardingAgentId]
    start: [event: MouseEvent, door: CreateAgentOnboardingDoor]
    continue: [event: MouseEvent]
    skip: [event: MouseEvent]
  }>()

  const agent = defineModel<CreateAgentOnboardingAgentId>('agent', { default: 'claude-code' })

  const breadcrumb = [{ label: 'Get started', active: true }]
  const name = computed(() => props.userName ?? sampleUserName)
  const clock = computed(() => (props.userName === undefined ? sampleNow : undefined))
</script>

<template>
  <ConfigProvider :now="clock">
    <div class="flex h-dvh flex-col bg-(--bg-canvas)">
      <AppHeader aria-label="Console">
        <AppHeader.Start>
          <AppHeader.Brand
            href="/"
            aria-label="Azion home"
          >
            <Brand
              variant="default"
              size="small"
            />
          </AppHeader.Brand>
          <Breadcrumb :items="breadcrumb" />
        </AppHeader.Start>
        <AppHeader.Center />
        <AppHeader.End>
          <Button
            label="Skip to Home"
            variant="ghost"
            size="small"
            @click="(event: MouseEvent) => emit('skip', event)"
          />
          <AppHeaderAccount
            :name="accountEmail"
            aria-label="Account settings"
          />
        </AppHeader.End>
      </AppHeader>

      <main
        class="animate-page-enter motion-reduce:animate-none flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto"
      >
        <div
          class="layout-column layout-boundary flex w-full flex-col gap-(--layout-section-gap) py-(--spacing-xl)"
        >
          <header class="flex flex-col items-center gap-(--spacing-xs) text-center">
            <p class="text-body-md text-(--text-muted)">Welcome to Azion, {{ name }}</p>
            <h1 class="text-balance text-heading-md text-(--text-default)">Onboard your agent</h1>
            <p class="max-w-(--container-md) text-pretty text-body-md text-(--text-muted)">
              Connect the coding agent you already use. It builds, deploys and runs your projects on
              Azion from your editor or terminal. About two minutes.
            </p>
          </header>

          <div
            class="grid min-w-0 grid-cols-1 items-start gap-(--layout-section-gap) lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
          >
            <AgentSteps
              v-model:agent="agent"
              :token="token"
              :creating-token="creatingToken"
              :token-error="tokenError"
              :connection="connection"
              @create-token="(event, picked) => emit('create-token', event, picked)"
              @copy-command="(event, picked) => emit('copy-command', event, picked)"
              @copy-prompt="(event, picked) => emit('copy-prompt', event, picked)"
              @continue="(event) => emit('continue', event)"
            />
            <OtherWays @start="(event, door) => emit('start', event, door)" />
          </div>
        </div>
      </main>
    </div>
  </ConfigProvider>
</template>
