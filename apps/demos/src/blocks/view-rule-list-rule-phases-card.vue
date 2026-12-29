<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { phaseCount } from './view-rule-list.rule-list'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import type { UseRuleListPositionReturn } from './view-rule-list.use-rule-list-position'
  import type { UseRuleListReorderReturn } from './view-rule-list.use-rule-list-reorder'
  import type { RuleListPhase, RuleListRule, RuleListSubject } from './view-rule-list.vue'
  import RulePhaseBody from './view-rule-list-rule-phase-body.vue'
  import type { RulePhaseGroup } from './view-rule-list-rule-phase-table.vue'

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
  const bodyProps = computed(() => ({
    subject: props.subject,
    columns: props.columns,
    loading: props.loading,
    saving: props.saving,
    narrow: props.narrow,
    searching: props.searching,
    readonly: props.readonly,
    reorder: props.reorder,
    positioning: props.positioning,
    labels: props.labels
  }))
  const bodyEvents = {
    edit: (event: MouseEvent, rule: RuleListRule) => emit('edit', event, rule),
    create: (event: MouseEvent, phase: RuleListPhase) => emit('create', event, phase),
    'set-active': (rule: RuleListRule, value: boolean) => emit('set-active', rule, value),
    'clear-filters': () => emit('clear-filters')
  }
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
        <template v-if="subject === 'firewall'">
          <RulePhaseBody
            v-for="group in groups"
            :key="group.value"
            v-bind="bodyProps"
            :group="group"
            v-on="bodyEvents"
          />
        </template>
        <Accordion
          v-else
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
                  <bdi class="in-data-[loading]:sr-only">{{
                    phaseCount(group.items.length, group.total, searching, copy, loading)
                  }}</bdi>
                </span>
              </span>
            </Accordion.Trigger>
            <Accordion.Content
              v-if="loading || group.total"
              key="phase-table"
              :padded="false"
            >
              <RulePhaseBody
                v-bind="bodyProps"
                :group="group"
                v-on="bodyEvents"
              />
            </Accordion.Content>
            <Accordion.Content
              v-else
              key="phase-empty"
              :padded="false"
              class="flex-1"
            >
              <RulePhaseBody
                v-bind="bodyProps"
                :group="group"
                v-on="bodyEvents"
              />
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>
      </template>
    </Card>
  </section>
</template>
