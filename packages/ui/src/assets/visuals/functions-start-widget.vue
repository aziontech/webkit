<script setup lang="ts">
  import { ref } from 'vue'

  import ToggleGroup from '../../components/action/toggle-group/toggle-group.vue'
  import { useMockupPause } from '../../components/content/console-mockup/composables/use-mockup-pause'
  import { AGENT_CLIENTS } from '../../components/content/console-mockup/lib/sample-functions-start'
  import CliTerminal from '../../components/content/console-mockup/parts/cli-terminal.vue'
  import ConsoleMockupShell from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import FunctionsAgent from '../../components/content/console-mockup/parts/functions-agent.vue'
  import MockupPauseButton from '../../components/content/console-mockup/parts/mockup-pause-button.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'
  import FunctionCodeFragment from './function-code-fragment.vue'

  defineOptions({ name: 'FunctionsStartWidget' })

  const { t } = useTranslate({ consoleMockup })

  /** Start path the widget draws. */
  export type ConsoleMockupFunctionsStartTab = 'agents' | 'console' | 'cli'

  interface Props {
    /** Start path the widget draws: a coding agent, the Console editor, or the terminal. */
    tab?: ConsoleMockupFunctionsStartTab
    /** Whether this widget is the one showing. */
    active?: boolean
    /** Whether the pointer is over the host. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { tab: 'agents', active: true, hover: false })

  const AGENTS = AGENT_CLIENTS.map(({ mark, label }) => ({ label, value: mark }))

  const client = ref(AGENTS[0].value)

  const { paused, label, toggle } = useMockupPause()
</script>

<template>
  <FunctionCodeFragment
    v-if="tab === 'console'"
    :active="active"
  />
  <div
    v-else-if="tab === 'cli'"
    class="flex h-full w-full min-w-0 flex-col gap-(--spacing-xs)"
  >
    <MockupPauseButton
      class="ms-(--spacing-xs) mt-(--spacing-xs) self-start"
      :paused="paused"
      :label="label"
      @click="toggle"
    />
    <ConsoleMockupShell
      variant="bare"
      fade="bottom"
      class="min-h-0 flex-1 [--console-mockup-fade-start:82%]"
      :chrome="false"
      :active="active"
      :width="520"
      :mobile-width="460"
    >
      <div class="h-full py-(--spacing-xs)">
        <CliTerminal
          :active="active"
          :texture="false"
          flush
          :paused="paused"
        />
      </div>
    </ConsoleMockupShell>
  </div>
  <div
    v-else
    class="flex h-full min-w-0 flex-col gap-(--spacing-sm)"
  >
    <MockupPauseButton
      class="ms-(--spacing-xs) mt-(--spacing-xs) self-start"
      :paused="paused"
      :label="label"
      @click="toggle"
    />
    <span class="flex shrink-0 justify-center px-(--spacing-md)">
      <ToggleGroup
        v-model="client"
        :options="AGENTS"
        size="large"
        :aria-label="t('consoleMockup.codingAgent')"
      />
    </span>
    <div class="min-h-0 flex-1">
      <ConsoleMockupShell
        variant="bare"
        :chrome="false"
        :active="active"
        :width="480"
        :mobile-width="440"
      >
        <FunctionsAgent
          :key="client"
          :active="active"
          :client="client"
          :paused="paused"
        />
      </ConsoleMockupShell>
    </div>
  </div>
</template>
