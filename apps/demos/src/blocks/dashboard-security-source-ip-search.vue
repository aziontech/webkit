<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import Input from '@aziontech/ui/input'
  import ListState from '@aziontech/ui/list-state'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { ipColumns } from './dashboard-security.security-cards'
  import { SECURITY_COPY, type SecurityCopy } from './dashboard-security.security-copy'
  import type { SecuritySourceIp } from './dashboard-security.vue'

  export interface SourceIpSearchProps {
    /** The Top source IPs rows. */
    rows: SecuritySourceIp[]
    /** Writes a request count. */
    formatCount: (value: number) => string
    /** The period is loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SecurityCopy>
  }

  const props = withDefaults(defineProps<SourceIpSearchProps>(), { labels: () => ({}) })

  const search = defineModel<string>('search', { default: '' })

  const copy = computed<SecurityCopy>(() => ({ ...SECURITY_COPY, ...props.labels }))
  const columns = computed(() => ipColumns(copy.value))
  const matchingRows = computed(() =>
    props.rows.filter((row) =>
      matchesText(
        row,
        search.value,
        columns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
    <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
      <div class="min-w-36 grow basis-(--container-3xs)">
        <Input
          v-model="search"
          size="medium"
          :placeholder="copy.ipSearch"
          :aria-label="copy.ipSearch"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
    </div>
    <DataTable
      :data="matchingRows"
      :columns="columns"
      row-key="id"
      sortable
      density="compact"
      stackable
      bordered
      :loading="loading"
    >
      <template #empty>
        <ListState
          size="medium"
          :count="matchingRows.length"
          :filtered="search.trim() !== ''"
          :no-match="copy.noMatchingRows"
          :no-match-description="copy.changeSearch"
          :empty-title="copy.noBlockedRequests"
          :empty-description="copy.nothingRecorded"
        >
          <template
            v-if="search"
            #no-match-actions
          >
            <Button
              :label="copy.clearSearch"
              variant="secondary"
              size="small"
              @click="search = ''"
            />
          </template>
        </ListState>
      </template>
      <template #cell-requests="{ row }">
        <span class="tabular-nums"><bdi>{{ formatCount(row.requests) }}</bdi></span>
      </template>
      <template #pagination>
        <DataTablePagination
          :page-size="5"
          :page-size-options="[5, 10, 25]"
        />
      </template>
    </DataTable>
  </div>
</template>
