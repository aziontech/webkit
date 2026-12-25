import type { FunctionalComponent, VNodeChild } from 'vue'

import type { DataTablePagingContext } from '../injection-key'

export interface DataTablePaginationOutletProps {
  paging: DataTablePagingContext
}

const DataTablePaginationOutlet: FunctionalComponent<DataTablePaginationOutletProps> = (
  props
): VNodeChild => props.paging.options.value?.bar() ?? null

export default DataTablePaginationOutlet
