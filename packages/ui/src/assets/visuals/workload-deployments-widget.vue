<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import { formatSampleAgo } from '../../components/content/console-mockup/lib/sample-time'
  import { SAMPLE_WORKLOAD } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShell, {
    type ConsoleMockupShellFade
  } from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import Tag, { type TagSeverity } from '../../components/content/tag/tag.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadDeploymentsWidget' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Design width of the frame from `md` up. */
    width?: number
    /** Edge the mockup fades out along. */
    fade?: ConsoleMockupShellFade
    /** Whether this widget is the one showing. */
    active?: boolean
  }

  withDefaults(defineProps<Props>(), { width: 860, fade: 'none', active: true })

  interface DeploymentRow {
    version: string
    application: string
    status: string
    severity: TagSeverity
    time: string
    action: string
  }

  const ROWS = computed<DeploymentRow[]>(() => [
    {
      version: 'v42',
      application: 'storefront',
      status: t('consoleMockup.canary'),
      severity: 'info',
      time: formatSampleAgo(locale.value, 4, 'minute'),
      action: t('consoleMockup.promote')
    },
    {
      version: 'v41',
      application: 'storefront',
      status: t('consoleMockup.current'),
      severity: 'success',
      time: formatSampleAgo(locale.value, 2, 'day'),
      action: ''
    },
    {
      version: 'v40',
      application: 'storefront',
      status: t('consoleMockup.previous'),
      severity: 'neutral',
      time: formatSampleAgo(locale.value, 6, 'day'),
      action: t('consoleMockup.rollback')
    }
  ])

  const COLUMNS = computed(() => [
    { accessorKey: 'version', header: t('consoleMockup.version'), resizable: false },
    {
      accessorKey: 'application',
      header: t('consoleMockup.application'),
      principal: true,
      resizable: false
    },
    { accessorKey: 'status', header: t('consoleMockup.status'), resizable: false },
    { accessorKey: 'time', header: t('consoleMockup.deployed'), narrow: false, resizable: false },
    { accessorKey: 'action', align: 'end' as const, narrow: false, resizable: false }
  ])
</script>

<template>
  <ConsoleMockupShell
    :width="width"
    :fade="fade"
    :active="active"
    :title="t('consoleMockup.workloadDeploymentsTitle', { workload: SAMPLE_WORKLOAD })"
  >
    <div class="flex h-full flex-col gap-(--spacing-md) p-(--spacing-lg)">
      <ConsoleMockupShellItem :order="0">
        <div
          class="flex flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-md)"
        >
          <div class="flex items-center gap-(--spacing-sm)">
            <span class="text-label-sm text-(--text-default)">{{
              t('consoleMockup.trafficSplit')
            }}</span>
            <Tag
              class="ms-auto"
              :label="t('consoleMockup.rollingOut')"
              severity="info"
              size="small"
            />
          </div>
          <div class="flex h-2 gap-px overflow-hidden rounded-(--shape-control)">
            <span class="w-[85%] bg-(--primary)" />
            <span class="flex-1 bg-(--bg-selected)" />
          </div>
          <div class="flex items-center justify-between text-label-sm text-(--text-muted)">
            <span>{{ t('consoleMockup.trafficLiveShare', { version: 'v41', share: 85 }) }}</span>
            <span>{{ t('consoleMockup.trafficCanaryShare', { version: 'v42', share: 15 }) }}</span>
          </div>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <DataTable
          :data="ROWS"
          :columns="COLUMNS"
          row-key="version"
          bordered
        >
          <template #header-action>
            <span class="sr-only">{{ t('consoleMockup.actions') }}</span>
          </template>
          <template #cell-application="{ value }">
            <i
              class="az az-applications shrink-0 text-body-md leading-none text-(--text-muted)"
              aria-hidden="true"
            />
            <span class="truncate">{{ value }}</span>
          </template>
          <template #cell-status="{ row }">
            <Tag
              :label="row.status"
              :severity="row.severity"
              size="small"
            />
          </template>
          <template #cell-time="{ value }">
            <span class="truncate text-(--text-muted)">{{ value }}</span>
          </template>
          <template #cell-action="{ value }">
            <Button
              v-if="value"
              :label="String(value)"
              variant="ghost"
              size="small"
            />
          </template>
        </DataTable>
      </ConsoleMockupShellItem>
    </div>
  </ConsoleMockupShell>
</template>
