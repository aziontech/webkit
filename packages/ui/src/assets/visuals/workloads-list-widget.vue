<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Avatar from '../../components/content/avatar/avatar.vue'
  import Card from '../../components/content/card/card.vue'
  import { formatSampleAgo } from '../../components/content/console-mockup/lib/sample-time'
  import { SAMPLE_PEOPLE } from '../../components/content/console-mockup/lib/sample-values'
  import {
    WINDOW_WIDGET_DEFAULTS,
    type WindowWidgetProps
  } from '../../components/content/console-mockup/lib/window-widget'
  import ConsoleMockupShell from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import StatusIndicator, {
    type StatusIndicatorSeverity
  } from '../../components/feedback/status-indicator/status-indicator.vue'
  import Input from '../../components/input/input/input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import type { MessageKey } from '../../i18n/types'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadsListWidget' })

  const { t, locale } = useTranslate({ consoleMockup })

  withDefaults(defineProps<WindowWidgetProps>(), WINDOW_WIDGET_DEFAULTS)

  interface WorkloadRow {
    name: string
    domain: string
    status: string
    severity: StatusIndicatorSeverity
    loading: boolean
    owner: string
    time: string
  }

  type WorkloadState = 'live' | 'building' | 'queued'
  type WorkloadTime = MessageKey | [number, Intl.RelativeTimeFormatUnit]

  const STATES: Record<
    WorkloadState,
    { status: MessageKey; severity: StatusIndicatorSeverity; loading: boolean }
  > = {
    live: { status: 'consoleMockup.live', severity: 'success', loading: false },
    building: { status: 'consoleMockup.building', severity: 'info', loading: true },
    queued: { status: 'consoleMockup.queued', severity: 'neutral', loading: false }
  }

  const SAMPLE_ROWS: [string, string, WorkloadState, string, WorkloadTime][] = [
    ['storefront-prod', 'shop.example.com', 'live', SAMPLE_PEOPLE.jane, [2, 'minute']],
    ['api-gateway', 'api.example.com', 'live', SAMPLE_PEOPLE.john, [1, 'hour']],
    [
      'checkout-service',
      'checkout.example.com',
      'building',
      SAMPLE_PEOPLE.alex,
      'consoleMockup.justNow'
    ],
    ['assets-cdn', 'cdn.example.com', 'live', SAMPLE_PEOPLE.alex, 'consoleMockup.yesterday'],
    [
      'checkout-canary',
      'canary.example.com',
      'queued',
      SAMPLE_PEOPLE.jane,
      'consoleMockup.justNow'
    ],
    ['search-api', 'search.example.com', 'building', SAMPLE_PEOPLE.jane, [12, 'minute']],
    ['auth-edge', 'auth.example.com', 'live', SAMPLE_PEOPLE.john, 'consoleMockup.yesterday'],
    ['docs-site', 'docs.example.com', 'live', SAMPLE_PEOPLE.priya, [2, 'day']]
  ]

  const ROWS = computed<WorkloadRow[]>(() =>
    SAMPLE_ROWS.map(([name, domain, state, owner, time]) => ({
      name,
      domain,
      ...STATES[state],
      status: t(STATES[state].status),
      owner,
      time: Array.isArray(time) ? formatSampleAgo(locale.value, ...time) : t(time)
    }))
  )

  const COLUMNS = computed(() => [
    { accessorKey: 'name', header: t('consoleMockup.name'), principal: true, resizable: false },
    { accessorKey: 'domain', header: t('consoleMockup.domains'), narrow: false, resizable: false },
    { accessorKey: 'status', header: t('consoleMockup.status'), resizable: false },
    {
      accessorKey: 'time',
      header: t('consoleMockup.lastModified'),
      narrow: false,
      resizable: false
    }
  ])
</script>

<template>
  <ConsoleMockupShell
    :variant="variant"
    :chrome="chrome"
    :width="width"
    :fade="fade"
    :active="active"
    :title="t('consoleMockup.workloads')"
  >
    <div class="flex h-full flex-col gap-(--spacing-md) p-(--spacing-lg)">
      <ConsoleMockupShellItem :order="0">
        <div class="flex items-center gap-(--spacing-sm)">
          <Input
            model-value=""
            size="medium"
            :placeholder="t('consoleMockup.searchWorkloads')"
            :aria-label="t('consoleMockup.searchWorkloads')"
            class="w-60 max-md:flex-1"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
          <span class="ms-auto inline-flex shrink-0">
            <Button
              :label="t('consoleMockup.createWorkload')"
              variant="outline"
              size="medium"
              icon="az az-plus"
            />
          </span>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem
        :order="1"
        class="min-h-0 flex-1"
      >
        <Card
          :padded="false"
          class="h-full overflow-hidden"
        >
          <template #default>
            <DataTable
              :data="ROWS"
              :columns="COLUMNS"
              row-key="name"
            >
              <template #cell-name="{ value }">
                <i
                  class="az az-workloads shrink-0 text-body-md leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="truncate">{{ value }}</span>
              </template>
              <template #cell-domain="{ value }">
                <i
                  class="az az-domains shrink-0 text-body-md leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
                <span
                  class="truncate text-(--text-muted)"
                  dir="ltr"
                  >{{ value }}</span
                >
              </template>
              <template #cell-status="{ row }">
                <StatusIndicator
                  :label="row.status"
                  :severity="row.severity"
                  :loading="row.loading"
                />
              </template>
              <template #cell-time="{ row }">
                <Avatar
                  :label="row.owner"
                  size="small"
                />
                <span class="truncate text-(--text-muted)">{{ row.time }}</span>
              </template>
            </DataTable>
          </template>
        </Card>
      </ConsoleMockupShellItem>
    </div>
  </ConsoleMockupShell>
</template>
