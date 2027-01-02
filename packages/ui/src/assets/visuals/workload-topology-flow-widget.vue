<script setup lang="ts">
  import { computed } from 'vue'

  import ConsoleMockupShell from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import Tag, { type TagSeverity } from '../../components/content/tag/tag.vue'
  import FlowDiagramRoot from '../../components/data/flow-diagram/flow-diagram.vue'
  import FlowDiagramAnchor from '../../components/data/flow-diagram/flow-diagram-anchor/flow-diagram-anchor.vue'
  import FlowDiagramGroup from '../../components/data/flow-diagram/flow-diagram-group/flow-diagram-group.vue'
  import FlowDiagramNode from '../../components/data/flow-diagram/flow-diagram-node/flow-diagram-node.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadTopologyFlowWidget' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this widget is the one showing. */
    active?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true })

  interface FlowDiagramNodeEntry {
    key: string
    eyebrow: string
    icon: string
    title: string
    label: string
    severity: TagSeverity
  }

  const LEVELS = computed<{ key: string; nodes: FlowDiagramNodeEntry[] }[]>(() => [
    {
      key: 'domains',
      nodes: [
        {
          key: 'domain-shop',
          eyebrow: t('consoleMockup.domain'),
          icon: 'az az-domains',
          title: 'shop.example.com',
          label: t('consoleMockup.public'),
          severity: 'info'
        },
        {
          key: 'domain-api',
          eyebrow: t('consoleMockup.domain'),
          icon: 'az az-domains',
          title: 'api.example.com',
          label: t('consoleMockup.public'),
          severity: 'info'
        }
      ]
    },
    {
      key: 'workload',
      nodes: [
        {
          key: 'workload',
          eyebrow: t('consoleMockup.workload'),
          icon: 'az az-workloads',
          title: 'shop-prod',
          label: t('consoleMockup.live'),
          severity: 'success'
        }
      ]
    },
    {
      key: 'bindings',
      nodes: [
        {
          key: 'application',
          eyebrow: t('consoleMockup.application'),
          icon: 'az az-applications',
          title: 'storefront',
          label: t('consoleMockup.active'),
          severity: 'success'
        },
        {
          key: 'firewall',
          eyebrow: t('consoleMockup.firewall'),
          icon: 'az az-firewall',
          title: 'shop-rules',
          label: t('consoleMockup.active'),
          severity: 'success'
        }
      ]
    }
  ])

  const NODE_CLASS =
    'relative flex w-full min-w-0 flex-col rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface) shadow-(--shadow-xs) ' +
    'data-[active]:border-(--primary) data-[active]:before:pointer-events-none data-[active]:before:absolute data-[active]:before:inset-0 data-[active]:before:rounded-[inherit] ' +
    "data-[active]:before:content-[''] " +
    'data-[active]:before:shadow-[calc(var(--spacing-5)*-1)_0_var(--spacing-11)_calc(var(--spacing-4)*-1)_var(--accent),var(--spacing-5)_0_var(--spacing-11)_calc(var(--spacing-4)*-1)_var(--primary),0_0_var(--spacing-5)_calc(var(--spacing-2)*-1)_var(--primary)]'
</script>

<template>
  <div class="mx-auto aspect-876/184 w-full max-w-(--container-3xl) min-w-0">
    <ConsoleMockupShell
      variant="bare"
      :chrome="false"
      :active="active"
      :width="876"
      :mobile-width="876"
      :animated="false"
    >
      <FlowDiagramRoot
        orientation="horizontal"
        align="center"
        class="w-full [&>div]:w-full"
      >
        <FlowDiagramGroup
          v-for="level in LEVELS"
          :key="level.key"
          class="min-w-[15rem] flex-1"
        >
          <FlowDiagramNode
            v-for="node in level.nodes"
            :key="node.key"
            unstyled
            class="w-full"
          >
            <div
              :data-active="node.key === 'workload' || null"
              :class="NODE_CLASS"
            >
              <FlowDiagramAnchor>
                <div
                  class="flex w-full items-center gap-(--spacing-2xs) px-(--spacing-md) pt-(--spacing-sm) pb-(--spacing-2xs)"
                >
                  <i
                    :class="node.icon"
                    aria-hidden="true"
                    class="shrink-0 text-label-sm leading-none text-(--text-muted)"
                  />
                  <span class="truncate text-label-sm text-(--text-muted)">{{ node.eyebrow }}</span>
                  <Tag
                    class="ms-auto shrink-0"
                    :severity="node.severity"
                    :label="node.label"
                    size="small"
                  />
                </div>
              </FlowDiagramAnchor>
              <span
                class="min-w-0 truncate px-(--spacing-md) pb-(--spacing-sm) text-label-sm text-(--text-default)"
                >{{ node.title }}</span
              >
            </div>
          </FlowDiagramNode>
        </FlowDiagramGroup>
      </FlowDiagramRoot>
    </ConsoleMockupShell>
  </div>
</template>
