<script setup lang="ts">
  import claudeMark from '@aziontech/ui/assets/claude-symbol-color.svg'
  import codexMark from '@aziontech/ui/assets/codex-symbol-mono.svg'
  import cursorMark from '@aziontech/ui/assets/cursor-symbol-mono.svg'
  import geminiMark from '@aziontech/ui/assets/gemini-symbol-color.svg'
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import IconButton from '@aziontech/ui/icon-button'
  import ThirdPartyLogo from '@aziontech/ui/third-party-logo'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, onBeforeUnmount, ref } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'

  const props = withDefaults(
    defineProps<{
      /** The prompt copied to the clipboard; it sets a coding agent up to build on Azion. */
      prompt: string
      /** Renders the one-button form of the icon rail. */
      rail?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { rail: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** The prompt reached the clipboard. */
    copy: [event: MouseEvent | KeyboardEvent, value: string]
    /** Dismiss: the person removed the button from the sidebar. */
    close: [event: MouseEvent]
  }>()

  type CopyState = 'idle' | 'copied' | 'failed'

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const stateLabels = computed<Record<CopyState, string>>(() => ({
    idle: copy.value.setUpAgent,
    copied: copy.value.promptCopied,
    failed: copy.value.promptCopyFailed
  }))

  const ICONS: Record<CopyState, string> = {
    idle: 'az az-terminal',
    copied: 'az az-check',
    failed: 'az az-triangle-alert'
  }

  const STATES: CopyState[] = ['idle', 'copied', 'failed']

  const agentMarks = [
    { name: 'Claude', src: claudeMark, mono: false },
    { name: 'Codex', src: codexMark, mono: true },
    { name: 'Gemini', src: geminiMark, mono: false },
    { name: 'Cursor', src: cursorMark, mono: true }
  ]

  const AGENT_MARK_CLASS =
    'flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border-(length:--border-width-default) ' +
    'border-(--border-muted) bg-(--bg-surface-raised) text-(--text-default) not-first:-ms-(--spacing-xs)'
  const RESET_AFTER = 2000

  const PRESS_CLASS =
    'grid min-w-0 flex-1 group-hover/agent-setup:me-6 group-focus-within/agent-setup:me-6 pointer-coarse:me-6 ' +
    'transition-[scale] duration-fast-02 ease-productive-entrance motion-reduce:transition-none [button:active_&]:scale-97'

  const CLOSE_CLASS =
    'absolute inset-y-0 end-0.5 flex items-center opacity-0 transition-opacity duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none group-hover/agent-setup:opacity-100 group-focus-within/agent-setup:opacity-100 pointer-coarse:opacity-100'

  const LABEL_CLASS =
    'group/label invisible inline-flex min-w-0 items-center justify-center gap-(--spacing-2xs) opacity-0 blur-xs transition-[opacity,translate,filter,visibility] ' +
    'duration-moderate-01 ease-productive-exit [grid-area:1/1] motion-reduce:transition-none ' +
    'not-data-[active]:data-[rest=above]:-translate-y-1 not-data-[active]:data-[rest=below]:translate-y-1 ' +
    'data-[active]:visible data-[active]:opacity-100 data-[active]:blur-none data-[active]:duration-moderate-02 data-[active]:ease-productive-entrance'

  const ICON_CLASS =
    'scale-50 transition-[scale] duration-moderate-02 ease-expressive-entrance motion-reduce:transition-none group-data-[active]/label:scale-100'

  const { announce } = useAnnouncer()
  const state = ref<CopyState>('idle')
  let resetTimer: ReturnType<typeof setTimeout> | null = null

  const onClick = async (event: MouseEvent | KeyboardEvent) => {
    const copied = await copyText(props.prompt)
    state.value = copied ? 'copied' : 'failed'
    announce(stateLabels.value[state.value])
    if (copied) emit('copy', event, props.prompt)
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      state.value = 'idle'
      resetTimer = null
    }, RESET_AFTER)
  }

  onBeforeUnmount(() => {
    if (resetTimer) clearTimeout(resetTimer)
  })
</script>

<template>
  <div
    v-if="rail"
    class="flex justify-center"
    data-testid="sidebar-agent-setup__rail"
  >
    <CopyButton
      :value="prompt"
      icon="az az-terminal"
      :aria-label="copy.copyAgentPrompt"
      :copied-label="copy.promptCopied"
      variant="ghost"
      size="medium"
      @copy="(event, value) => emit('copy', event, value)"
    />
  </div>

  <div
    v-else
    class="group/agent-setup relative"
  >
    <Tooltip
      :content="copy.copySetupPrompt"
      side="top"
    >
      <Button
        variant="outline"
        size="medium"
        :data-state="state"
        data-testid="sidebar-agent-setup"
        class="w-full"
        @click="onClick"
      >
        <span :class="PRESS_CLASS">
          <span
            v-for="(name, index) in STATES"
            :key="name"
            :data-active="state === name || null"
            :data-rest="index < STATES.indexOf(state) ? 'above' : 'below'"
            :aria-hidden="state !== name || undefined"
            :class="LABEL_CLASS"
          >
            <span
              v-if="name === 'idle'"
              data-testid="sidebar-agent-setup__agents"
              class="flex shrink-0 items-center"
              aria-hidden="true"
            >
              <span
                v-for="agent in agentMarks"
                :key="agent.name"
                :class="AGENT_MARK_CLASS"
              >
                <ThirdPartyLogo
                  :name="agent.name"
                  :src="agent.src"
                  :variant="agent.mono ? 'current' : 'color'"
                  decorative
                  size="small"
                />
              </span>
            </span>
            <i
              v-else
              :class="[ICONS[name], ICON_CLASS]"
              aria-hidden="true"
            />
            <span class="truncate">{{ stateLabels[name] }}</span>
          </span>
        </span>
      </Button>
    </Tooltip>
    <div :class="CLOSE_CLASS">
      <Tooltip
        :content="copy.dismiss"
        side="top"
      >
        <IconButton
          icon="az az-x"
          variant="ghost"
          size="small"
          :aria-label="copy.dismissAgentSetup"
          data-testid="sidebar-agent-setup__close"
          @click="(event: MouseEvent) => emit('close', event)"
        />
      </Tooltip>
    </div>
  </div>
</template>
