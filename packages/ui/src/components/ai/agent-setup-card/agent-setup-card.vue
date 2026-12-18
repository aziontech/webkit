<script setup lang="ts">
  import { computed, ref, useAttrs, useId } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import CopyPromptButton from '../../action/copy-prompt-button/copy-prompt-button.vue'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import CodeBlock from '../../code/code-block/code-block.vue'
  import StatusIndicator from '../../feedback/status-indicator/status-indicator.vue'
  import RadioGroup from '../../input/radio-group/radio-group.vue'
  import Link from '../../navigation/link/link.vue'
  import Tooltip from '../../overlay/tooltip/tooltip.vue'
  import { useContentHeight } from './composables/use-content-height'
  import {
    AGENT_SETUP_AGENTS,
    AGENT_SETUP_IDS,
    AGENT_SETUP_MCP_URL,
    AGENT_SETUP_TOKEN_PLACEHOLDER,
    AGENT_SETUP_TOKEN_URL,
    type AgentSetupCardAgentId,
    agentSetupPrompt,
    isAgentSetupId
  } from './lib/agents'

  defineOptions({ name: 'AgentSetupCard', inheritAttrs: false })

  export type { AgentSetupCardAgentId } from './lib/agents'

  /** Whether the platform has seen the agent's first call yet. */
  export type AgentSetupCardStatus = 'pending' | 'success'

  /** What the app knows about the agent's connection. */
  export interface AgentSetupCardConnection {
    /** `pending` until the agent's first call reaches the account, then `success`. */
    status: AgentSetupCardStatus
    /** The agent that made the call, when the app can tell; the picked agent otherwise. */
    agent?: AgentSetupCardAgentId
  }

  export interface AgentSetupCardProps {
    /** Card heading (an `h2`); empty uses the catalog's `Set up your coding agent`. */
    title?: string
    /** One sentence under the heading; empty uses the catalog's. */
    description?: string
    /** The Azion MCP server the setup snippets point at; the read-only docs server by default. */
    mcpUrl?: string
    /** The personal token written into the snippet; empty shows `[TOKEN VALUE]`, as the Azion docs do. */
    token?: string
    /** Where the person creates a personal token (Azion Console › Personal Tokens). */
    tokenHref?: string
    /** The first-task prompt; empty builds the default for the picked agent from the Azion Agent Setup guides. It never carries the token. */
    prompt?: string
    /** The connection row under the prompt; unset hides it. */
    connection?: AgentSetupCardConnection
    /** Shows the Dismiss button in the top corner. */
    closable?: boolean
  }

  const props = withDefaults(defineProps<AgentSetupCardProps>(), {
    title: '',
    description: '',
    mcpUrl: AGENT_SETUP_MCP_URL,
    token: '',
    tokenHref: AGENT_SETUP_TOKEN_URL,
    prompt: '',
    connection: undefined,
    closable: true
  })

  const emit = defineEmits<{
    'copy-command': [event: MouseEvent, agent: AgentSetupCardAgentId]
    'copy-prompt': [event: MouseEvent, agent: AgentSetupCardAgentId]
    close: [event: MouseEvent]
  }>()

  /** Whether the card is shown (v-model:open). Dismiss sets it to false; persist it (the `ui.onboarding` preference) so the card stays gone. */
  const open = defineModel<boolean>('open', { default: true })

  /** The picked agent (v-model:agent); changing it rewrites the snippet and the prompt. */
  const agent = defineModel<AgentSetupCardAgentId>('agent', { default: 'claude-code' })

  const attrs = useAttrs()
  const { t } = useTranslate({ agentSetupCard: en.agentSetupCard })
  const id = useId()
  const titleId = `${id}-title`
  const pickId = `${id}-pick`
  const boxEl = ref<HTMLElement | null>(null)
  const contentEl = ref<HTMLElement | null>(null)

  useContentHeight(boxEl, contentEl)

  const testId = computed(() => {
    const value = attrs['data-testid']
    return typeof value === 'string' ? value : 'agent-setup-card'
  })
  const rootAttrs = computed(() => {
    const rest = { ...attrs }
    delete rest['data-testid']
    return rest
  })

  const options = AGENT_SETUP_IDS.map((value) => ({
    value,
    label: AGENT_SETUP_AGENTS[value].label,
    icon: AGENT_SETUP_AGENTS[value].icon
  }))

  const HOW = {
    'claude-code': 'agentSetupCard.howClaudeCode',
    cursor: 'agentSetupCard.howCursor',
    codex: 'agentSetupCard.howCodex',
    'github-copilot': 'agentSetupCard.howGithubCopilot',
    'gemini-cli': 'agentSetupCard.howGeminiCli',
    'devin-desktop': 'agentSetupCard.howDevinDesktop',
    opencode: 'agentSetupCard.howOpencode'
  } as const satisfies Record<AgentSetupCardAgentId, string>

  const label = computed(() => AGENT_SETUP_AGENTS[agent.value].label)
  const tabs = computed(() =>
    AGENT_SETUP_AGENTS[agent.value].snippet(
      props.mcpUrl,
      props.token || AGENT_SETUP_TOKEN_PLACEHOLDER
    )
  )
  const promptText = computed(() => props.prompt || agentSetupPrompt(agent.value, props.mcpUrl))
  const connected = computed(() => props.connection?.status === 'success')
  const caller = computed(() => AGENT_SETUP_AGENTS[props.connection?.agent ?? agent.value].label)

  const onPick = (value: unknown) => {
    if (isAgentSetupId(value)) agent.value = value
  }

  const onDismiss = (event: MouseEvent) => {
    open.value = false
    emit('close', event)
  }
</script>

<template>
  <section
    v-if="open"
    data-slot="agent-setup-card"
    v-bind="rootAttrs"
    :data-testid="testId"
    :data-agent="agent"
    :aria-labelledby="titleId"
    class="relative w-full min-w-0 rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-lg)"
  >
    <div
      ref="boxEl"
      :data-testid="`${testId}__body`"
      class="grid transition-[grid-template-rows] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none data-[resizing]:overflow-hidden"
    >
      <div class="min-h-0 min-w-0">
        <div
          ref="contentEl"
          class="flex min-w-0 flex-col gap-(--spacing-lg)"
        >
          <header class="flex min-w-0 flex-col gap-(--spacing-2xs) pe-(--spacing-xl)">
            <h2
              :id="titleId"
              class="m-0 text-heading-xs text-(--text-default) md:text-heading-sm"
            >
              {{ title || t('agentSetupCard.title') }}
            </h2>
            <p
              class="m-0 max-w-(--container-2xl) text-pretty text-body-sm text-(--text-muted) md:text-body-md"
            >
              {{ description || t('agentSetupCard.description') }}
            </p>
          </header>

          <div
            v-if="closable"
            class="absolute end-(--spacing-sm) top-(--spacing-sm)"
          >
            <Tooltip
              :content="t('agentSetupCard.dismissTooltip')"
              side="top"
            >
              <IconButton
                icon="az az-x"
                variant="ghost"
                size="small"
                :aria-label="t('agentSetupCard.dismiss')"
                :data-testid="`${testId}__dismiss`"
                @click="onDismiss"
              />
            </Tooltip>
          </div>

          <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
            <h3
              :id="pickId"
              class="m-0 text-title-sm text-(--text-default)"
            >
              {{ t('agentSetupCard.pickAgent') }}
            </h3>
            <RadioGroup
              :model-value="agent"
              variant="card"
              orientation="horizontal"
              :aria-labelledby="pickId"
              :options="options"
              :data-testid="`${testId}__agents`"
              @update:model-value="onPick"
            />
          </div>

          <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
            <h3 class="m-0 text-title-sm text-(--text-default)">{{ t('agentSetupCard.token') }}</h3>
            <p class="m-0 text-pretty text-body-sm text-(--text-muted)">
              {{ token ? t('agentSetupCard.tokenReady') : t('agentSetupCard.tokenHint') }}
            </p>
            <div
              v-if="!token"
              class="flex"
            >
              <Link
                :href="tokenHref"
                target="_blank"
                :label="t('agentSetupCard.createToken')"
                :data-testid="`${testId}__token`"
              />
            </div>
          </div>

          <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
            <h3 class="m-0 text-title-sm text-(--text-default)">
              {{ t('agentSetupCard.connect') }}
            </h3>
            <p class="m-0 text-pretty text-body-sm text-(--text-muted)">{{ t(HOW[agent]) }}</p>
            <CodeBlock
              :key="agent"
              :tabs="tabs"
              :show-line-numbers="false"
              :copy-aria-label="t('agentSetupCard.copyCommand', { agent: label })"
              :data-testid="`${testId}__command`"
              class="w-full"
              @copy="(event: MouseEvent) => emit('copy-command', event, agent)"
            />
          </div>

          <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
            <h3 class="m-0 text-title-sm text-(--text-default)">
              {{ t('agentSetupCard.firstTask') }}
            </h3>
            <p class="m-0 text-pretty text-body-sm text-(--text-muted)">
              {{ t('agentSetupCard.firstTaskHint', { agent: label }) }}
            </p>
            <div class="flex">
              <CopyPromptButton
                :value="promptText"
                :label="t('agentSetupCard.copyPrompt')"
                :agents="[]"
                size="medium"
                :data-testid="`${testId}__prompt`"
                @copy="(event: MouseEvent) => emit('copy-prompt', event, agent)"
              />
            </div>
            <div
              v-if="connection"
              role="status"
              :data-testid="`${testId}__status`"
              class="flex min-w-0 flex-col gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised) p-(--spacing-md)"
            >
              <StatusIndicator
                :severity="connected ? 'success' : 'info'"
                :live="!connected"
                :label="
                  connected
                    ? t('agentSetupCard.connected')
                    : t('agentSetupCard.waiting', { agent: caller })
                "
              />
              <p class="m-0 text-pretty text-body-sm text-(--text-muted)">
                {{
                  connected
                    ? t('agentSetupCard.connectedHint', { agent: caller })
                    : t('agentSetupCard.waitingHint', { agent: caller })
                }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
