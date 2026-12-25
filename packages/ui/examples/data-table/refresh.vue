<script setup>
  import ConfigProvider from '@aziontech/ui/config-provider'
  import DataTable from '@aziontech/ui/data-table'
  import Switch from '@aziontech/ui/switch'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import TableRefreshButton from '@aziontech/ui/table-refresh-button'
  import { onBeforeUnmount, ref, watch } from 'vue'

  const AUTO_REFRESH_MS = 30_000
  const NOW = Date.UTC(2026, 10, 10, 12)
  const STATES = ['Active', 'Pending', 'Active', 'Failed']

  const deploymentsAt = (round) =>
    ['storefront', 'image-optimizer', 'docs-portal', 'checkout-api'].map((name, index) => ({
      id: String(index + 1),
      name,
      status: STATES[(index + round) % STATES.length]
    }))

  const severityOf = (status) =>
    ({ Active: 'success', Failed: 'danger', Pending: 'warning' })[status] ?? 'neutral'

  const columns = [
    { accessorKey: 'name', header: 'Deployment', principal: true },
    { accessorKey: 'status', header: 'Status', minWidth: 96 }
  ]

  const rows = ref(deploymentsAt(0))
  const now = ref(NOW)
  const updatedAt = ref(new Date(NOW))
  const refreshing = ref(false)
  const autoRefresh = ref(false)
  let round = 0
  let timer

  const refresh = async () => {
    if (refreshing.value) return
    refreshing.value = true
    await new Promise((resolve) => setTimeout(resolve, 600))
    round += 1
    rows.value = deploymentsAt(round)
    now.value = Date.now()
    updatedAt.value = new Date(now.value)
    refreshing.value = false
  }

  const stopTimer = () => {
    clearInterval(timer)
    timer = undefined
  }

  watch(autoRefresh, (on) => {
    stopTimer()
    if (!on) return
    timer = setInterval(() => {
      if (document.visibilityState === 'visible') refresh()
    }, AUTO_REFRESH_MS)
  })

  onBeforeUnmount(stopTimer)
</script>

<template>
  <ConfigProvider :now="now">
    <DataTable
      :data="rows"
      :columns="columns"
      row-key="id"
      aria-label="Deployments"
      @refresh="refresh"
    >
      <template #title>Deployments</template>
      <template #toolbar>
        <div class="flex min-w-0 items-center gap-(--spacing-md)">
          <div
            class="flex min-w-0 items-center gap-(--spacing-2xs) text-body-sm text-(--text-muted)"
          >
            <span class="shrink-0">Updated</span>
            <TableCellTime :value="updatedAt" />
          </div>
          <label
            for="deployments-auto-refresh"
            class="flex shrink-0 cursor-pointer items-center gap-(--spacing-xs) text-body-sm text-(--text-default)"
          >
            <Switch
              id="deployments-auto-refresh"
              v-model="autoRefresh"
              aria-label="Auto-refresh every 30 seconds"
            />
            <span>Auto-refresh</span>
          </label>
        </div>
        <TableRefreshButton :loading="refreshing" />
      </template>
      <template #cell-status="{ value }">
        <TableCellStatus
          :label="value"
          :severity="severityOf(value)"
        />
      </template>
    </DataTable>
  </ConfigProvider>
</template>
