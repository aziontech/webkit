<script setup lang="ts">
  import BarList, { type BarListItem } from '@aziontech/ui/bar-list'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import EmptyState from '@aziontech/ui/empty-state'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { ipColumns, securityCards } from './dashboard-security.security-cards'
  import { SECURITY_COPY, type SecurityCopy } from './dashboard-security.security-copy'
  import type {
    SecurityCardId,
    SecurityMatchedRequests,
    SecuritySourceIp
  } from './dashboard-security.vue'
  import MatchedChart from './dashboard-security-matched-chart.vue'

  export interface SecurityDialogProps {
    /** The card shown expanded. */
    cardId: SecurityCardId
    /** The Matched requests chart. */
    matched: SecurityMatchedRequests
    /** Blocked requests by attack category. */
    categories: BarListItem[]
    /** Blocked requests by country. */
    countries: BarListItem[]
    /** The Top source IPs rows. */
    sourceIps: SecuritySourceIp[]
    /** The Line and Bar options of the toggle. */
    forms: ToggleGroupOption[]
    /** Writes a request count. */
    formatCount: (value: number) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SecurityCopy>
  }

  const props = withDefaults(defineProps<SecurityDialogProps>(), { labels: () => ({}) })

  const open = defineModel<boolean>('open', { default: false })
  const form = defineModel<string>('form', { default: 'line' })

  const copy = computed<SecurityCopy>(() => ({ ...SECURITY_COPY, ...props.labels }))
  const cards = computed(() => securityCards(copy.value))
  const columns = computed(() => ipColumns(copy.value))
</script>

<template>
  <Dialog
    v-model:open="open"
    size="large"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{ cards[cardId].label }}</DialogTitle>
          <DialogDescription>{{ cards[cardId].description }}</DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <div class="flex min-w-0 flex-col gap-(--spacing-md)">
          <template v-if="cardId === 'matched'">
            <div>
              <ToggleGroup
                v-model="form"
                :options="forms"
                size="small"
                :aria-label="copy.chartForm(cards[cardId].label)"
              />
            </div>
            <MatchedChart
              :matched="matched"
              :format-value="formatCount"
              :bar="form === 'bar'"
              :height="420"
              :aria-label="cards[cardId].label"
              :labels="labels"
            />
          </template>
          <BarList
            v-else-if="cardId === 'categories' || cardId === 'countries'"
            :items="cardId === 'categories' ? categories : countries"
            :format-value="formatCount"
            :empty-title="copy.noBlockedRequests"
            :aria-label="cards[cardId].label"
          />
          <DataTable
            v-else
            :data="sourceIps"
            :columns="columns"
            row-key="id"
            sortable
            density="compact"
            bordered
          >
            <template #empty>
              <EmptyState
                size="small"
                icon="az az-shield"
                :title="copy.noBlockedRequests"
                :description="copy.nothingRecorded"
              />
            </template>
            <template #cell-requests="{ row }">
              <span class="tabular-nums"><bdi>{{ formatCount(row.requests) }}</bdi></span>
            </template>
            <template #pagination>
              <DataTablePagination :page-size="10" />
            </template>
          </DataTable>
        </div>
      </PanelBody>
    </DialogContent>
  </Dialog>
</template>
