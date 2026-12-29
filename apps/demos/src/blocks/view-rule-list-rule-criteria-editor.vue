<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Combobox from '@aziontech/ui/combobox'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { type Condition, criteriaColumns, operatorsOf, takesArgument } from './view-rule-list.rule-builder'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'

  export interface RuleCriteriaEditorProps {
    /** Builds an empty condition. */
    newCondition: () => Condition
    /** The errors per group and condition. */
    errors: Record<string, string>[][]
    /** The variables of the rule's phase. */
    variables: { value: string }[]
    /** The form is saving. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RuleCriteriaEditorProps>(), { labels: () => ({}) })

  const groups = defineModel<Condition[][]>('groups', { required: true })

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
  const definition = computed(() => criteriaColumns(copy.value))
  const operators = computed(() => operatorsOf(copy.value))
  const operatorLabel = (value: unknown) =>
    operators.value.find((operator) => operator.value === value)?.label ?? ''
  const setOperator = (item: Condition, operator: string, update: (value: unknown) => void) => {
    if (!takesArgument(operator)) item.argument = ''
    update(operator)
  }
</script>

<template>
  <AttributeEditor
    v-model:groups="groups"
    join-key="join"
    :definition="definition"
    :new-item="newCondition"
    :errors="errors"
    :limit="10"
    :group-limit="5"
    :min-items="1"
    :disabled="submitting"
    size="large"
    :add-button-label="copy.addCondition"
    :add-group-label="copy.addAndGroup"
    :remove-button-label="copy.removeCondition"
    :aria-label="copy.criteria"
  >
    <template #cell-variable="{ value, update, invalid }">
      <div class="contents">
        <Combobox
          :model-value="value"
          :options="variables"
          size="large"
          :placeholder="copy.variablePlaceholder"
          :no-match="copy.noVariableMatch"
          required
          :invalid="invalid"
          :disabled="submitting"
          @update:model-value="update"
        />
      </div>
    </template>
    <template #cell-operator="{ item, value, update }">
      <Select
        :options="operators"
        :model-value="value"
        size="large"
        class="w-full"
        :disabled="submitting"
        :display-value="operatorLabel"
        @update:model-value="(next) => setOperator(item, String(next), update)"
      >
        <Select.Trigger />
        <Select.Content />
      </Select>
    </template>
    <template #cell-argument="{ item, value, update }">
      <Input
        v-if="takesArgument(item.operator)"
        key="argument"
        :model-value="value"
        size="large"
        class="w-full"
        autocomplete="off"
        :spellcheck="false"
        :disabled="submitting"
        @update:model-value="update"
      />
      <Input
        v-else
        key="no-argument"
        model-value=""
        size="large"
        class="w-full"
        :placeholder="copy.noArgument"
        disabled
      />
    </template>
  </AttributeEditor>
</template>
