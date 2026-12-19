<script setup lang="ts">
  import Button from '../../components/action/button/button.vue'
  import { useWorkloadTopology } from '../../components/content/console-mockup/composables/use-workload-topology'
  import { SAMPLE_WORKLOAD } from '../../components/content/console-mockup/lib/sample-values'
  import {
    WINDOW_WIDGET_DEFAULTS,
    type WindowWidgetProps
  } from '../../components/content/console-mockup/lib/window-widget'
  import ConsoleMockupShell from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import FlowDiagram from '../../components/data/flow-diagram/flow-diagram.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadTopologyWidget' })

  const { t } = useTranslate({ consoleMockup })

  interface Props extends WindowWidgetProps {
    /** Whether the pointer is over the host; the domains, then the workload, then its bindings light up while it is. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { ...WINDOW_WIDGET_DEFAULTS, hovered: false })

  const DOMAINS = ['shop.example.com', 'storefront.azion.app']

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
    :title="t('consoleMockup.workloadTitle', { workload: SAMPLE_WORKLOAD })"
  >
    <div class="flex h-full flex-col gap-(--spacing-sm) p-(--spacing-lg)">
      <ConsoleMockupShellItem :order="0">
        <div class="flex items-center gap-(--spacing-sm)">
          <h3 class="m-0 truncate text-heading-xs text-(--text-default)">{{ SAMPLE_WORKLOAD }}</h3>
          <Tag
            :label="t('consoleMockup.live')"
            severity="success"
            size="small"
          />
          <span class="ms-auto inline-flex shrink-0">
            <Button
              :label="t('consoleMockup.deploy')"
              variant="outline"
              size="medium"
              icon="az az-cloud-upload"
            />
          </span>
        </div>
      </ConsoleMockupShellItem>
      <ConsoleMockupShellItem
        :order="1"
        class="-mx-(--spacing-md) min-w-0"
      >
        <FlowDiagram
          :nodes="topology.nodes"
          :edges="topology.edges"
          :highlighted-keys="lit"
          align="center"
          :aria-label="t('consoleMockup.deploymentTopology')"
        />
      </ConsoleMockupShellItem>
    </div>
  </ConsoleMockupShell>
</template>
