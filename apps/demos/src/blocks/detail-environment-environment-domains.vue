<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import { computed } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'
  import { DOMAIN_STATUS, domainStatusLabel } from './detail-environment.environment-vocabulary'
  import type { EnvironmentDomain, EnvironmentDomainStatus } from './detail-environment.vue'

  export interface EnvironmentDomainsProps {
    /** The domains that route to this environment. */
    domains: EnvironmentDomain[]
    /** The environment name, in the copy. */
    environmentName: string
    /** The domains are loading. */
    loading?: boolean
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentDomainsProps>(), {
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'add-domain': [event: MouseEvent]
  }>()

  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const columns = computed<TableColumn[]>(() => [
    { accessorKey: 'name', header: copy.value.columnDomain, principal: true, grow: 2 },
    { accessorKey: 'certificate', header: copy.value.columnCertificate, grow: 2, narrow: false },
    { accessorKey: 'status', header: copy.value.columnStatus, minWidth: 160 }
  ])
  const loadingDomains: EnvironmentDomain[] = Array.from({ length: 3 }, (_, index) => ({
    id: `loading-${index}`,
    name: '',
    certificate: '',
    status: 'pending'
  }))
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      :title="copy.domains"
      :description="copy.domainsDescription(environmentName)"
    >
      <template
        v-if="loading || domains.length"
        #actions
      >
        <Button
          :label="copy.addDomain"
          icon="az az-plus"
          variant="outline"
          size="medium"
          :disabled="loading"
          :disabled-reason="copy.addDomainLoading"
          @click="(event: MouseEvent) => emit('add-domain', event)"
        />
      </template>
    </Subheader>
    <Card
      v-if="!loading && !domains.length"
      key="domains-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          size="medium"
          icon="az az-globe"
          :heading-level="3"
          :title="copy.domainsEmptyTitle(environmentName)"
          :description="copy.domainsEmptyDescription"
        >
          <template #actions>
            <Button
              :label="copy.addDomain"
              icon="az az-plus"
              variant="outline"
              size="medium"
              @click="(event: MouseEvent) => emit('add-domain', event)"
            />
          </template>
        </EmptyState>
      </template>
    </Card>
    <Card
      v-else
      key="domains-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          :data="loading ? loadingDomains : domains"
          :columns="columns"
          row-key="id"
          :loading="loading"
          :bordered="false"
          :aria-label="copy.domains"
        >
          <template #cell-name="{ value }">
            <TableCellLink
              :label="value"
              :href="`https://${value}`"
              copyable
            />
          </template>
          <template #cell-status="{ value }">
            <TableCellStatus
              :label="domainStatusLabel(copy, value as EnvironmentDomainStatus)"
              :severity="DOMAIN_STATUS[value as EnvironmentDomainStatus]"
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
