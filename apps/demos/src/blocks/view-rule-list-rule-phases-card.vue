<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { phaseCount, phaseNoun, subjectNameOf } from './view-rule-list.rule-list'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import type { UseRuleListPositionReturn } from './view-rule-list.use-rule-list-position'
  import type { UseRuleListReorderReturn } from './view-rule-list.use-rule-list-reorder'
  import type { RuleListPhase, RuleListRule, RuleListSubject } from './view-rule-list.vue'
  import RulePhaseTable, { type RulePhaseGroup } from './view-rule-list-rule-phase-table.vue'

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
    /** A filter narrows the list. */
    searching: boolean
    /** No phase has a rule: the card grows to fill the page. */
    empty?: boolean
    /** The rules cannot change: no order controls, no switches, no edit or add. */
    readonly: boolean
    /** Moving rules within their phase. */
    reorder: UseRuleListReorderReturn
    /** The typed position and the Move menu. */
    positioning: UseRuleListPositionReturn
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RulePhasesCardProps>(), {
    empty: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    edit: [event: MouseEvent, rule: RuleListRule]
    create: [event: MouseEvent, phase: RuleListPhase]
    'set-active': [rule: RuleListRule, value: boolean]
    'clear-filters': []
  }>()

  /** The phases that are open, by value. */
  const openPhases = defineModel<string[]>('open', { required: true })

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
  const subjectName = computed(() => subjectNameOf(props.subject, copy.value))
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="flex min-h-0 flex-col data-[empty]:flex-1"
  >
    <Card
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <Accordion
          v-model="openPhases"
          type="multiple"
          size="large"
          icon-position="leading"
          class="flex-1"
        >
          <Accordion.Item
            v-for="group in groups"
            :key="group.value"
            :value="group.value"
            class="flex-1"
          >
            <Accordion.Trigger :heading-level="2">
              <span class="flex min-w-0 items-center gap-(--spacing-sm)">
                <span class="truncate">{{ copy.phaseTitle(group.label) }}</span>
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
                    phaseCount(group.items.length, group.total, searching, copy, loading)
                  }}</span>
                </span>
              </span>
            </Accordion.Trigger>
            <Accordion.Content
              key="phase-table"
              v-if="loading || group.total"
              :padded="false"
            >
              <div>
                <RulePhaseTable
                  :group="group"
                  :columns="columns"
                  :loading="loading"
                  :saving="saving"
                  :narrow="narrow"
                  :filtered="searching"
                  :readonly="readonly"
                  :reorder="reorder"
                  :positioning="positioning"
                  :labels="labels"
                  @edit="(event, rule) => emit('edit', event, rule)"
                  @set-active="(rule, value) => emit('set-active', rule, value)"
                  @clear-filters="emit('clear-filters')"
                />
              </div>
            </Accordion.Content>
            <Accordion.Content
              key="phase-empty"
              v-else
              :padded="false"
              class="flex-1"
            >
              <div class="flex h-full flex-col justify-center">
                <EmptyState
                  :heading-level="3"
                  size="small"
                  :title="
                    readonly
                      ? copy.phaseEmptyReadonlyTitle(phaseNoun(group.value, copy))
                      : copy.phaseEmptyTitle(phaseNoun(group.value, copy))
                  "
                  :description="
                    readonly
                      ? copy.phaseEmptyReadonlyDescription(phaseNoun(group.value, copy))
                      : copy.phaseEmptyDescription(phaseNoun(group.value, copy), subjectName)
                  "
                >
                  <template
                    v-if="!readonly"
                    #actions
                  >
                    <Button
                      :label="copy.addRule"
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
  </section>
</template>
