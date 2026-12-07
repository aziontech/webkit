<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Avatar from '../../components/content/avatar/avatar.vue'
  import Card from '../../components/content/card/card.vue'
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
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadsListWidget' })

  const { t } = useTranslate({ consoleMockup })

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

  const ROWS: WorkloadRow[] = [
    {
      name: 'storefront-prod',
      domain: 'shop.example.com',
      status: 'Live',
      severity: 'success',
      loading: false,
      owner: 'Jane Doe',
      time: '2 minutes ago'
    },
    {
      name: 'api-gateway',
      domain: 'api.example.com',
      status: 'Live',
      severity: 'success',
      loading: false,
      owner: 'John Smith',
      time: '1 hour ago'
    },
    {
      name: 'checkout-service',
      domain: 'checkout.example.com',
      status: 'Building',
      severity: 'info',
      loading: true,
      owner: 'Alex Morgan',
      time: 'Just now'
    },
    {
      name: 'assets-cdn',
      domain: 'cdn.example.com',
      status: 'Live',
      severity: 'success',
      loading: false,
      owner: 'Alex Morgan',
      time: 'Yesterday'
    },
    {
      name: 'checkout-canary',
      domain: 'canary.example.com',
      status: 'Queued',
      severity: 'neutral',
      loading: false,
      owner: 'Jane Doe',
      time: 'Just now'
    },
    {
      name: 'search-api',
      domain: 'search.example.com',
      status: 'Building',
      severity: 'info',
      loading: true,
      owner: 'Jane Doe',
      time: '12 minutes ago'
    },
    {
      name: 'auth-edge',
      domain: 'auth.example.com',
      status: 'Live',
      severity: 'success',
      loading: false,
      owner: 'John Smith',
      time: 'Yesterday'
    },
    {
      name: 'docs-site',
      domain: 'docs.example.com',
      status: 'Live',
      severity: 'success',
      loading: false,
      owner: 'Priya Patel',
      time: '2 days ago'
    }
  ]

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
                <span class="truncate text-(--text-muted)">{{ value }}</span>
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
