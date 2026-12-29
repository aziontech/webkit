<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Combobox from '@aziontech/ui/combobox'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import type { Condition } from './edit-rule-builder.rule-behavior-data'
  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
  import {
    operatorLabel,
    type RuleCatalog,
    takesArgument,
    takesNetworkList
  } from './edit-rule-builder.rule-catalog'
  import { clearsArgument, criteriaColumns } from './edit-rule-builder.rule-form'

  const props = withDefaults(
    defineProps<{
      phase: string
      disabled: boolean
      errors: Record<string, string | undefined>[][]
      newItem: () => Condition
      catalog: RuleCatalog
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<RuleBuilderCopy>
    }>(),
    { labels: () => ({}) }
  )

  const criteria = defineModel<Condition[][]>('criteria', { required: true })

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const columns = computed(() => criteriaColumns(copy.value))
  const variablesForPhase = computed(() => props.catalog.variablesFor(props.phase))
  const optionsOf = (item: Condition) => props.catalog.argumentOptions(item.variable, item.operator)
  const optionLabelIn = (item: Condition, value: unknown) =>
    optionsOf(item)?.find((option) => option.value === value)?.label ?? ''
  const setVariable = (item: Condition, variable: string, update: (value: unknown) => void) => {
    const hadOptions = Boolean(optionsOf(item))
    const operators = props.catalog.operatorsFor(variable)
    if (!operators.some(({ value }) => value === item.operator)) {
      item.operator = String(operators[0]?.value ?? item.operator)
    }
    if (hadOptions || props.catalog.argumentOptions(variable, item.operator)) item.argument = ''
    update(variable)
  }
  const setOperator = (item: Condition, operator: string, update: (value: unknown) => void) => {
    if (clearsArgument(item.operator, operator)) item.argument = ''
    update(operator)
  }
</script>

<template>
  <SettingsGroup
    :label="copy.criteriaLabel"
    :hint="copy.criteriaHint"
  >
    <AttributeEditor
      v-model:groups="criteria"
      join-key="join"
      :definition="columns"
      :new-item="newItem"
      :errors="errors"
      :limit="10"
      :group-limit="5"
      :min-items="1"
      :disabled="disabled"
      reorderable
      size="large"
      :add-button-label="copy.addCondition"
      :add-group-label="copy.addAndGroup"
      :remove-button-label="copy.removeCondition"
      :aria-label="copy.criteriaLabel"
    >
      <template #cell-variable="{ item, value, update, invalid }">
        <div class="contents">
          <Combobox
            :model-value="value"
            :options="variablesForPhase"
            size="large"
            :placeholder="copy.variablePlaceholder"
            :no-match="copy.variableNoMatch"
            required
            :invalid="invalid"
            :disabled="disabled"
            @update:model-value="(next) => setVariable(item, String(next ?? ''), update)"
          />
        </div>
      </template>
      <template #cell-operator="{ item, value, update }">
        <Select
          :options="catalog.operatorsFor(item.variable)"
          :model-value="value"
          size="large"
          class="w-full"
          :disabled="disabled"
          :display-value="(value) => operatorLabel(copy, String(value))"
          @update:model-value="(next) => setOperator(item, String(next), update)"
        >
          <Select.Trigger />
          <Select.Content />
        </Select>
      </template>
      <template #cell-argument="{ item, value, update, invalid }">
        <Select
          v-if="optionsOf(item)"
          key="choice"
          :options="optionsOf(item)"
          :model-value="value"
          size="large"
          class="w-full"
          :placeholder="
            takesNetworkList(item.operator) ? copy.networkListPlaceholder : copy.valuePlaceholder
          "
          required
          :invalid="invalid"
          :disabled="disabled"
          :display-value="(value) => optionLabelIn(item, value)"
          @update:model-value="update"
        >
          <Select.Trigger
            :aria-label="
              takesNetworkList(item.operator) ? copy.networkListLabel : copy.argumentColumn
            "
          />
          <Select.Content />
        </Select>
        <Input
          v-else-if="takesArgument(item.operator)"
          key="argument"
          :model-value="value"
          size="large"
          class="w-full"
          autocomplete="off"
          :spellcheck="false"
          :disabled="disabled"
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
  </SettingsGroup>
</template>
