<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { phaseNoun, subjectNameOf } from './view-rule-list.rule-list'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import type { RuleListPhase, RuleListRule } from './view-rule-list.vue'
  import RulePhaseTable, { type RulePhaseGroup } from './view-rule-list-rule-phase-table.vue'
  import type { RulePhasesCardProps } from './view-rule-list-rule-phases-card.vue'

  export interface RulePhaseBodyProps extends Omit<RulePhasesCardProps, 'groups' | 'empty'> {
    /** The rules to list: a phase of an application, or every rule of a firewall. */
    group: RulePhaseGroup
  }

  const props = withDefaults(defineProps<RulePhaseBodyProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    edit: [event: MouseEvent, rule: RuleListRule]
    create: [event: MouseEvent, phase: RuleListPhase]
    'set-active': [rule: RuleListRule, value: boolean]
    'clear-filters': []
  }>()

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
  const noun = computed(() => phaseNoun(props.group.value, copy.value))
  const emptyTitle = computed(() =>
    props.readonly
      ? copy.value.phaseEmptyReadonlyTitle(noun.value)
      : copy.value.phaseEmptyTitle(noun.value)
  )
  const emptyDescription = computed(() =>
    props.readonly
      ? copy.value.phaseEmptyReadonlyDescription(noun.value)
      : copy.value.phaseEmptyDescription(noun.value, subjectNameOf(props.subject, copy.value))
  )
</script>

<template>
  <div v-if="loading || group.total">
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
  <div
    v-else
    class="flex h-full flex-col justify-center"
  >
    <EmptyState
      :heading-level="subject === 'firewall' ? 2 : 3"
      size="small"
      :title="emptyTitle"
      :description="emptyDescription"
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
</template>
