<script setup lang="ts">
  import { useWorkloadTopology } from '../../components/content/console-mockup/composables/use-workload-topology'
  import ConsoleMockupShell, {
    type ConsoleMockupShellFade,
    type ConsoleMockupShellVariant
  } from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import FlowDiagram from '../../components/data/flow-diagram/flow-diagram.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadTopologyChainWidget' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** How the mockup is plated. */
    variant?: ConsoleMockupShellVariant
    /** Draw the console bar over the body. */
    chrome?: boolean
    /** Design width of the frame from `md` up. */
    width?: number
    /** Edge the mockup fades out along. */
    fade?: ConsoleMockupShellFade
    /** Whether this widget is the one showing. */
    active?: boolean
    /** Whether the pointer is over the host; the domains, then the workload, then its bindings light up while it is. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'bare',
    chrome: false,
    width: 600,
    fade: 'none',
    active: true,
    hovered: false
  })

  const DOMAINS = ['shop.example.com', 'www.example.com', 'storefront.azion.app']

  const ROW_WIDTH = 800

  const { topology, lit } = useWorkloadTopology(DOMAINS, {
    active: () => props.active,
    hovered: () => props.hovered
  })
</script>

<template>
  <ConsoleMockupShell
    :variant="variant"
    :chrome="chrome"
    :width="Math.max(width, ROW_WIDTH)"
    :fade="fade"
    :active="active"
  >
    <ConsoleMockupShellItem
      :order="0"
      class="flex h-full min-w-0 items-center"
    >
      <FlowDiagram
        :nodes="topology.nodes"
        :edges="topology.edges"
        :highlighted-keys="lit"
        align="center"
        :aria-label="t('consoleMockup.deploymentTopology')"
      />
    </ConsoleMockupShellItem>
  </ConsoleMockupShell>
</template>
