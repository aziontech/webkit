<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { onMounted, ref } from 'vue'

  import { listNetworkLists, type NetworkList } from '../api/network-lists'

  const TYPE_LABEL = { ip_cidr: 'IP/CIDR', asn: 'ASN', countries: 'Countries' }

  const lists = ref<NetworkList[]>([])
  const loading = ref(true)
  const failed = ref(false)

  const columns = [
    { accessorKey: 'name', header: 'Name', principal: true },
    { id: 'type', header: 'Type', accessorFn: (row: NetworkList) => TYPE_LABEL[row.type] },
    { id: 'items', header: 'Items', accessorFn: (row: NetworkList) => row.items.length }
  ]

  async function load() {
    loading.value = true
    failed.value = false
    try {
      lists.value = await listNetworkLists()
    } catch {
      failed.value = true
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col gap-(--layout-group-gap)">
      <PageHeader
        title="Network Lists"
        description="Addresses, networks and countries your firewall rules refer to."
      />
      <EmptyState
        v-if="failed"
        title="Could not load the network lists"
        description="Check your connection and try again."
      >
        <template #actions>
          <Button
            label="Try again"
            variant="outline"
            @click="load"
          />
        </template>
      </EmptyState>
      <DataTable
        v-else
        :data="lists"
        :columns="columns"
        :loading="loading"
        row-key="id"
        bordered
        aria-label="Network Lists"
      />
    </div>
  </div>
</template>
