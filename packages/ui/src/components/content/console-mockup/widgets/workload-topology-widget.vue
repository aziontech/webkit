<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import { consoleMockup } from '../../../../locales/console-mockup/en'
  import Button from '../../../action/button/button.vue'
  import Tag, { type TagSeverity } from '../../tag/tag.vue'
  import { SAMPLE_WORKLOAD } from '../lib/sample-values'
  import ConsoleMockupShell, {
    type ConsoleMockupShellFade,
    type ConsoleMockupShellVariant
  } from '../parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../parts/console-mockup-shell-item.vue'

  defineOptions({ name: 'WorkloadTopologyWidget' })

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
  }

  withDefaults(defineProps<Props>(), {
    variant: 'window',
    chrome: true,
    width: 860,
    fade: 'none',
    active: true
  })

  interface TopologyNode {
    key: string
    eyebrow: string
    icon: string
    title: string
    label: string
    severity: TagSeverity
    lead?: boolean
  }

  interface TopologyColumn {
    key: string
    order: number
    line?: boolean
    nodes?: TopologyNode[]
  }

  const COLUMNS: TopologyColumn[] = [
    {
      key: 'domains',
      order: 1,
      nodes: [
        {
          key: 'domain-shop',
          eyebrow: 'Domain',
          icon: 'az az-domains',
          title: 'shop.example.com',
          label: 'Public',
          severity: 'info'
        },
        {
          key: 'domain-generated',
          eyebrow: 'Domain',
          icon: 'az az-domains',
          title: 'storefront.azion.app',
          label: 'Public',
          severity: 'info'
        }
      ]
    },
    { key: 'line-domains', order: 2, line: true },
    {
      key: 'workload',
      order: 2,
      nodes: [
        {
          key: 'workload',
          eyebrow: 'Workload',
          icon: 'az az-workloads',
          title: 'storefront-prod',
          label: 'Live',
          severity: 'success',
          lead: true
        }
      ]
    },
    { key: 'line-bindings', order: 3, line: true },
    {
      key: 'bindings',
      order: 3,
      nodes: [
        {
          key: 'application',
          eyebrow: 'Application',
          icon: 'az az-applications',
          title: 'storefront',
          label: 'Active',
          severity: 'success'
        },
        {
          key: 'firewall',
          eyebrow: 'Firewall',
          icon: 'az az-firewall',
          title: 'edge-rules',
          label: 'Active',
          severity: 'success'
        }
      ]
    }
  ]
</script>

<template>
  <ConsoleMockupShell
    :variant="variant"
    :chrome="chrome"
    :width="width"
    :fade="fade"
    :active="active"
    :title="t('consoleMockup.workloadTitle', { workload: SAMPLE_WORKLOAD })"
  >
    <div class="flex h-full flex-col gap-(--spacing-md) p-(--spacing-lg)">
      <ConsoleMockupShellItem :order="0">
        <div class="flex items-center gap-(--spacing-sm)">
          <h3 class="m-0 truncate text-heading-xs text-(--text-default)">storefront-prod</h3>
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

      <div
        class="grid grid-cols-[1fr_var(--spacing-lg)_1fr_var(--spacing-lg)_1fr] items-center pt-(--spacing-md)"
      >
        <ConsoleMockupShellItem
          v-for="column in COLUMNS"
          :key="column.key"
          :order="column.order"
          class="min-w-0 self-center"
        >
          <span
            v-if="column.line"
            class="block h-px w-full bg-(--border-default)"
          />
          <div
            v-else
            class="flex min-w-0 flex-col gap-(--spacing-sm)"
          >
            <div
              v-for="node in column.nodes"
              :key="node.key"
              :data-lead="node.lead || null"
              class="flex min-w-0 flex-col rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) shadow-(--shadow-xs) data-lead:border-(--primary)"
            >
              <div
                class="flex min-w-0 flex-wrap items-center gap-(--spacing-2xs) px-(--spacing-sm) pt-(--spacing-xs)"
              >
                <i
                  :class="node.icon"
                  class="shrink-0 text-label-sm leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="truncate text-label-sm text-(--text-muted)">{{ node.eyebrow }}</span>
                <Tag
                  class="ms-auto max-w-full shrink-0"
                  :label="node.label"
                  :severity="node.severity"
                  size="small"
                />
              </div>
              <span
                class="truncate px-(--spacing-sm) pb-(--spacing-xs) text-label-sm text-(--text-default)"
                >{{ node.title }}</span
              >
            </div>
          </div>
        </ConsoleMockupShellItem>
      </div>
    </div>
  </ConsoleMockupShell>
</template>
