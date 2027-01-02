<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTableSkeleton from '@aziontech/ui/data-table-skeleton'
  import Field from '@aziontech/ui/field'
  import ListState from '@aziontech/ui/list-state'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Switch from '@aziontech/ui/switch'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { phaseNoun, type RuleListPhaseOption } from './view-rule-list.rule-list'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import type { UseRuleListPositionReturn } from './view-rule-list.use-rule-list-position'
  import type { UseRuleListReorderReturn } from './view-rule-list.use-rule-list-reorder'
  import type { RuleListRule } from './view-rule-list.vue'
  import RuleMoveCell from './view-rule-list-rule-move-cell.vue'

  /** One phase as the list shows it. */
  export interface RulePhaseGroup extends RuleListPhaseOption {
    /** How many rules the phase has. */
    total: number
    /** The rules the filter keeps. */
    items: RuleListRule[]
  }

  export interface RulePhaseTableProps {
    /** The phase and its rules. */
    group: RulePhaseGroup
    /** The table columns for the layout. */
    columns: TableColumn[]
    /** The rules are loading. */
    loading: boolean
    /** The save is in flight. */
    saving: boolean
    /** The narrow layout. */
    narrow: boolean
    /** A filter narrows the list. */
    filtered: boolean
    /** The rules cannot change: names read as text and status as a status dot. */
    readonly?: boolean
    /** Moving rules within their phase. */
    reorder: UseRuleListReorderReturn
    /** The typed position and the Move menu. */
    positioning: UseRuleListPositionReturn
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RulePhaseTableProps>(), {
    readonly: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    edit: [event: MouseEvent, rule: RuleListRule]
    'set-active': [rule: RuleListRule, value: boolean]
    'clear-filters': []
  }>()

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))

  const { pinned, canMove, lockReason, position, step, reorderRows, reorderable } = props.reorder
  const { positionValue, onPositionInput, commitPosition, cancelPosition, onMoveSelect } =
    props.positioning
</script>

<template>
  <DataTable
    :data="loading ? [] : group.items"
    :columns="columns"
    row-key="id"
    :bordered="false"
    :loading="loading"
    :reorderable="!narrow && !readonly"
    :row-reorderable="reorderable(group.value)"
    :aria-label="copy.tableAriaLabel(group.label)"
    @update:data="(next: RuleListRule[]) => reorderRows(group.value, next)"
  >
    <template #loading>
      <DataTableSkeleton :rows="group.total || 3" />
    </template>
    <template #cell-move="{ row }">
      <RuleMoveCell
        :row="row"
        :phase-label="group.label"
        :total="group.total"
        :narrow="narrow"
        :lock-reason="lockReason(group.value, row)"
        :position="position(group.value, row)"
        :pinned="pinned(group.value)"
        :labels="labels"
        :can-move-up="canMove(group.value, position(group.value, row), -1)"
        :can-move-down="canMove(group.value, position(group.value, row), 1)"
        :position-value="positionValue(group.value, row)"
        @menu-select="(value) => onMoveSelect(group.value, row, value)"
        @step="
          (direction, control) => step(group.value, position(group.value, row), direction, control)
        "
        @position-input="(value) => onPositionInput(row, value)"
        @commit="(refocus) => commitPosition(group.value, row, refocus)"
        @cancel="cancelPosition"
      />
    </template>
    <template #cell-position="{ row }">
      <span class="text-body-sm tabular-nums"><bdi>{{ position(group.value, row) + 1 }}</bdi></span>
    </template>
    <template #cell-name="{ row }">
      <div class="flex min-w-0 items-center gap-(--spacing-2xs)">
        <span
          v-if="readonly"
          dir="auto"
          class="min-w-0 truncate text-label-md text-(--text-default)"
          data-rule-name
          >{{ row.name }}</span
        >
        <TableCellLink
          v-else
          :label="row.name"
          clickable
          data-rule-name
          class="min-w-0 max-w-fit"
          @click="(event: MouseEvent) => emit('edit', event, row)"
        />
        <Tag
          v-if="row.locked"
          :label="copy.defaultTag"
          severity="neutral"
          size="small"
        />
      </div>
    </template>
    <template #cell-description="{ row }">
      <span
        dir="auto"
        class="min-w-0 truncate text-(--text-muted)"
        >{{ row.description }}</span
      >
    </template>
    <template #cell-status="{ row }">
      <div class="flex min-h-(--height-control-lg) min-w-0 items-center">
        <StatusIndicator
          v-if="readonly"
          :severity="row.active ? 'success' : 'neutral'"
          :label="row.active ? copy.active : copy.inactive"
        />
        <Field
          v-else
          orientation="horizontal"
        >
          <Switch
            :model-value="row.active"
            :disabled="row.locked || saving"
            :aria-label="copy.runRuleAriaLabel(row.name)"
            @update:model-value="(value: boolean) => emit('set-active', row, value)"
          />
          <Field.Label>
            <span
              class="text-body-sm max-md:sr-only"
              aria-hidden="true"
              >{{ row.active ? copy.active : copy.inactive }}</span
            >
          </Field.Label>
        </Field>
      </div>
    </template>
    <template #cell-modified="{ row }">
      <TableCellTime
        :value="row.modified"
        :author="row.author"
      />
    </template>
    <template #empty>
      <ListState
        size="medium"
        :heading-level="3"
        :count="group.items.length"
        :filtered="filtered"
        :no-match="copy.noMatchTitle(phaseNoun(group.value, copy))"
        :no-match-description="copy.noMatchDescription"
      >
        <template #no-match-actions>
          <Button
            :label="copy.clearFilters"
            variant="secondary"
            size="small"
            @click="emit('clear-filters')"
          />
        </template>
      </ListState>
    </template>
  </DataTable>
</template>
