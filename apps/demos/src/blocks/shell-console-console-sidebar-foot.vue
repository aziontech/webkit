<script setup lang="ts">
  import { nextTick, ref } from 'vue'

  import type { ConsoleCopy } from './shell-console.console-copy'
  import type { ShellConsoleLimit } from './shell-console.vue'
  import SidebarAgentSetup from './shell-console-sidebar-agent-setup.vue'
  import SidebarLimits from './shell-console-sidebar-limits.vue'

  withDefaults(
    defineProps<{
      /** The sidebar is collapsed and the foot sits in the icon bar. */
      rail: boolean
      /** The layout is compact (the sidebar is a drawer). */
      compact: boolean
      /** The sidebar column is open beside the activity bar. */
      navigationOpen: boolean
      /** The prompt Set up your coding agent copies; empty hides the button. */
      agentPrompt: string
      /** The plan's metered resources; empty hides Plan usage. */
      limits: ShellConsoleLimit[]
      /** Where Plan usage leads. */
      usageHref: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    upgrade: [event: MouseEvent]
    'agent-prompt-copy': [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  /** Whether Set up your coding agent shows; Dismiss sets it to false. */
  const agentSetup = defineModel<boolean>('agentSetup', { required: true })

  const footEl = ref<HTMLElement | null>(null)

  const onAgentSetupClose = async (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target : null
    const layout = target?.closest('[data-slot="console-layout"]')
    agentSetup.value = false
    await nextTick()
    const foot = footEl.value ?? layout?.querySelector<HTMLElement>('[data-sidebar-foot]')
    foot?.querySelector<HTMLElement>('button, a[href]')?.focus()
  }
</script>

<template>
  <div
    v-if="!compact && rail"
    ref="footEl"
    data-sidebar-foot
    class="flex flex-col items-center gap-(--spacing-xs)"
  >
    <SidebarAgentSetup
      v-if="agentPrompt && agentSetup && !navigationOpen"
      :prompt="agentPrompt"
      :labels="labels"
      rail
      @copy="(event, value) => emit('agent-prompt-copy', event, value)"
      @close="onAgentSetupClose"
    />
    <SidebarLimits
      v-if="limits.length"
      :limits="limits"
      :href="usageHref"
      :labels="labels"
      @upgrade="(event) => emit('upgrade', event)"
    />
  </div>
  <SidebarAgentSetup
    v-else-if="!compact && agentPrompt && agentSetup"
    :prompt="agentPrompt"
    :labels="labels"
    @copy="(event, value) => emit('agent-prompt-copy', event, value)"
    @close="onAgentSetupClose"
  />
</template>
