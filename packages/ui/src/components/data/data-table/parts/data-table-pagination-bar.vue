<script setup lang="ts">
  import Skeleton from '../../../feedback/skeleton/skeleton.vue'
  import Pagination from '../../pagination/pagination.vue'
  import TableFooter from '../../table/table-footer/table-footer.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'

  defineOptions({ name: 'DataTablePaginationBar' })

  defineProps<{
    /** Page-size options shown in the selector. */
    pageSizeOptions: number[]
    /** Test id of the band. */
    testId: string
  }>()

  const { paging, loading } = useDataTableContext()
</script>

<template>
  <TableFooter
    v-if="loading || paging.total.value > 0"
    data-slot="data-table-pagination"
    :data-testid="testId"
  >
    <div class="flex items-center px-(--spacing-sm) py-(--spacing-xs)">
      <Skeleton
        v-if="loading && paging.total.value === 0"
        width="12rem"
        height="1rem"
        :data-testid="`${testId}__loading`"
      />
      <Pagination
        v-else
        class="w-full"
        :page="paging.page.value"
        :total="paging.total.value"
        :page-size="paging.pageSize.value"
        :page-size-options="pageSizeOptions"
        @update:page="paging.setPage"
        @update:page-size="paging.setPageSize"
      >
        <template
          v-if="loading"
          #info
        >
          <Skeleton
            width="12rem"
            height="1rem"
            :data-testid="`${testId}__loading`"
          />
        </template>
      </Pagination>
    </div>
  </TableFooter>
</template>
