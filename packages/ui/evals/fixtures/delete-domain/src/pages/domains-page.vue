<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { onMounted, ref } from 'vue'

  import { type Domain, listDomains } from '../api/domains'

  const domains = ref<Domain[]>([])
  const loading = ref(true)
  const failed = ref(false)

  const columns = [
    { accessorKey: 'hostname', header: 'Domain', principal: true },
    { accessorKey: 'application', header: 'Application' },
    { accessorKey: 'certificate', header: 'Certificate' }
  ]

  async function load() {
    loading.value = true
    failed.value = false
    try {
      domains.value = await listDomains()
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
        title="Domains"
        description="Hostnames that lead to your applications."
      />
      <EmptyState
        v-if="failed"
        title="Could not load the domains"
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
        :data="domains"
        :columns="columns"
        :loading="loading"
        row-key="id"
        bordered
        aria-label="Domains"
      />
    </div>
  </div>
</template>
