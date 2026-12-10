<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import Skeleton from '@aziontech/ui/skeleton'

  import type { UseRuleListPositionReturn } from '../composables/use-rule-list-position'
  import type { UseRuleListReorderReturn } from '../composables/use-rule-list-reorder'
  import { PHASE_NOUNS, phaseCount } from '../lib/rule-list'
  import type { RuleListPhase, RuleListRule, RuleListSubject } from '../view-rule-list.vue'
  import RulePhaseTable, { type RulePhaseGroup } from './rule-phase-table.vue'

  export interface RulePhasesCardProps {
    /** The phases and their rules. */
    groups: RulePhaseGroup[]
    /** What runs the rules. */
    subject: RuleListSubject
    /** The table columns for the layout. */
    columns: TableColumn[]
    /** The rules are loading. */
    loading: boolean
    /** The save is in flight. */
    saving: boolean
    /** The narrow layout. */
    narrow: boolean
    /** The search text. */
    search: string
    /** A search narrows the list. */
    searching: boolean
    /** The rules cannot change: no order controls, no switches, no edit or add. */
    readonly: boolean
    /** Moving rules within their phase. */
    reorder: UseRuleListReorderReturn
    /** The typed position and the Move menu. */
    positioning: UseRuleListPositionReturn
  }

  defineProps<RulePhasesCardProps>()

  const emit = defineEmits<{
    edit: [event: MouseEvent, rule: RuleListRule]
    create: [event: MouseEvent, phase: RuleListPhase]
    'set-active': [rule: RuleListRule, value: boolean]
    'clear-search': []
  }>()

  /** The phases that are open, by value. */
  const openPhases = defineModel<string[]>('open', { required: true })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <Accordion
        v-model="openPhases"
        type="multiple"
        size="large"
        icon-position="leading"
      >
        <Accordion.Item
          v-for="group in groups"
          :key="group.value"
          :value="group.value"
        >
          <Accordion.Trigger :heading-level="2">
            <span class="flex min-w-0 items-center gap-(--spacing-sm)">
              <span class="truncate">{{ group.label }} phase</span>
              <span
                class="flex shrink-0 items-center text-body-xs tabular-nums text-(--text-muted)"
                :data-loading="loading || null"
                :data-testid="`rule-list__count-${group.value}`"
              >
                <Skeleton
                  v-if="loading"
                  width="var(--size-12)"
                  height="var(--size-3)"
                />
                <span class="in-data-[loading]:sr-only">{{
                  loading ? 'Loading' : phaseCount(group.items.length, group.total, searching)
                }}</span>
              </span>
            </span>
          </Accordion.Trigger>
          <Accordion.Content :padded="false">
            <div>
              <RulePhaseTable
                v-if="loading || group.total"
                :group="group"
                :columns="columns"
                :loading="loading"
                :saving="saving"
                :narrow="narrow"
                :search="search"
                :readonly="readonly"
                :reorder="reorder"
                :positioning="positioning"
                @edit="(event, rule) => emit('edit', event, rule)"
                @set-active="(rule, value) => emit('set-active', rule, value)"
                @clear-search="emit('clear-search')"
              />
              <EmptyState
                v-else
                :heading-level="3"
                size="small"
                :title="`No ${PHASE_NOUNS[group.value]} rules ${readonly ? 'in this version' : 'yet'}`"
                :description="
                  readonly
                    ? `This version runs no rule on a ${PHASE_NOUNS[group.value]}, and it can't change.`
                    : `Add a rule to act on every ${PHASE_NOUNS[group.value]} this ${subject} handles.`
                "
              >
                <template
                  v-if="!readonly"
                  #actions
                >
                  <Button
                    label="Add rule"
                    icon="az az-plus"
                    variant="outline"
                    size="medium"
                    @click="(event: MouseEvent) => emit('create', event, group.value)"
                  />
                </template>
              </EmptyState>
            </div>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </template>
  </Card>
</template>
