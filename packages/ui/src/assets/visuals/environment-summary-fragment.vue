<script setup lang="ts">
  import { computed } from 'vue'

  import Card from '../../components/content/card/card.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import {
    SAMPLE_ENVIRONMENT,
    SAMPLE_PEOPLE,
    SAMPLE_SERVICE
  } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import KeyValueList from '../../components/content/key-value-list/index'
  import Tag from '../../components/content/tag/tag.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import TableCellLink from '../../components/data/table/table-cell-link/table-cell-link.vue'
  import TableCellTime from '../../components/data/table/table-cell-time/table-cell-time.vue'
  import StatusIndicator from '../../components/feedback/status-indicator/status-indicator.vue'
  import ConfigProvider from '../../components/layout/config-provider/config-provider.vue'
  import Subheader from '../../components/layout/subheader/subheader.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'EnvironmentSummaryFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; a deployment finishes and becomes the version the environment serves while it is, and runs again after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const NOW = Date.UTC(2026, 10, 10, 12)
  const MINUTE = 60_000
  const NEXT_VERSION = 'AZ4K9QPL'
  const SERVED_VERSION = 'AZ4K2MNB'

  interface Frame {
    ready: boolean
    serving: boolean
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { ready: false, serving: false, forward: 0, back: 0 },
    { ready: true, serving: false, forward: 900, back: 260 },
    { ready: true, serving: true, forward: 420, back: 160 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const COLUMNS = computed(() => [
    { accessorKey: 'version', header: t('consoleMockup.version'), principal: true },
    { accessorKey: 'status', header: t('consoleMockup.status'), minWidth: 152 },
    { accessorKey: 'deployedAt', header: t('consoleMockup.deployed'), minWidth: 160 }
  ])

  const DEPLOYMENTS = computed(() => [
    {
      id: NEXT_VERSION,
      status: frame.value.ready ? 'ready' : 'building',
      duration: frame.value.ready ? '1m 52s' : '',
      current: frame.value.serving,
      author: SAMPLE_PEOPLE.sam,
      deployedAt: NOW - 2 * MINUTE
    },
    {
      id: SERVED_VERSION,
      status: 'ready',
      duration: '1m 48s',
      current: !frame.value.serving,
      author: SAMPLE_PEOPLE.priya,
      deployedAt: NOW - 180 * MINUTE
    },
    {
      id: 'AZ4JX7RC',
      status: 'failed',
      duration: '42s',
      current: false,
      author: SAMPLE_PEOPLE.sam,
      deployedAt: NOW - 1500 * MINUTE
    }
  ])

  const servedVersion = computed(() => (frame.value.serving ? NEXT_VERSION : SERVED_VERSION))

  const STATUS = computed(() => ({
    ready: { label: t('consoleMockup.ready'), severity: 'success' as const, loading: false },
    building: { label: t('consoleMockup.building'), severity: 'info' as const, loading: true },
    failed: { label: t('consoleMockup.failed'), severity: 'danger' as const, loading: false }
  }))

  const statusOf = (status: unknown) =>
    status === 'ready' || status === 'building' ? STATUS.value[status] : STATUS.value.failed
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:82%]"
    :active="active"
    :width="560"
    :mobile-width="500"
  >
    <ConfigProvider
      :now="NOW"
      class="flex flex-col gap-(--spacing-md) py-(--spacing-xs)"
    >
      <ConsoleMockupShellItem :order="0">
        <Card :padded="false">
          <div
            class="flex items-center justify-between gap-(--spacing-md) border-b border-(--border-default) p-(--spacing-md)"
          >
            <p class="text-label-lg text-(--text-default)">{{ SAMPLE_ENVIRONMENT }}</p>
            <div class="flex shrink-0 items-center gap-(--spacing-sm)">
              <StatusIndicator
                severity="success"
                :label="t('consoleMockup.servingVersion', { version: servedVersion })"
              />
              <StatusIndicator
                v-if="!frame.serving"
                severity="info"
                loading
                :label="t('consoleMockup.deployingVersion', { version: NEXT_VERSION })"
              />
            </div>
          </div>
          <div class="p-(--spacing-md)">
            <KeyValueList :aria-label="t('consoleMockup.environment')">
              <KeyValueList.Item :label="t('consoleMockup.service')">
                <TableCellLink
                  :label="SAMPLE_SERVICE"
                  icon="az az-server"
                />
              </KeyValueList.Item>
              <KeyValueList.Item :label="t('consoleMockup.deploymentPolicy')">
                {{ t('consoleMockup.versioned') }}
              </KeyValueList.Item>
              <KeyValueList.Item :label="t('consoleMockup.access')">
                {{ t('consoleMockup.ipAllowlistEntries', { count: 2 }) }}
              </KeyValueList.Item>
              <KeyValueList.Item :label="t('consoleMockup.branchTracking')">
                {{ t('consoleMockup.branchIs') }}
                <code class="text-body-code-sm">develop</code>
              </KeyValueList.Item>
            </KeyValueList>
          </div>
        </Card>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <div class="flex flex-col gap-(--spacing-sm)">
          <Subheader :title="t('consoleMockup.deployments')" />
          <Card :padded="false">
            <DataTable
              :data="DEPLOYMENTS"
              :columns="COLUMNS"
              row-key="id"
              :bordered="false"
              :aria-label="t('consoleMockup.deployments')"
            >
              <template #cell-version="{ row }">
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <TableCellLink :label="row.id" />
                  <Tag
                    v-if="row.current"
                    :label="t('consoleMockup.current')"
                    severity="info"
                    size="small"
                  />
                </span>
              </template>
              <template #cell-status="{ row }">
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <StatusIndicator v-bind="statusOf(row.status)" />
                  <bdi
                    v-if="row.duration"
                    class="text-body-sm text-(--text-muted) tabular-nums"
                    >{{ row.duration }}</bdi
                  >
                </span>
              </template>
              <template #cell-deployedAt="{ row }">
                <TableCellTime
                  :value="row.deployedAt"
                  :author="row.author"
                />
              </template>
            </DataTable>
          </Card>
        </div>
      </ConsoleMockupShellItem>
    </ConfigProvider>
  </MockupFragment>
</template>
