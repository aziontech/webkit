<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Combobox from '@aziontech/ui/combobox'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import { type Condition, OPERATORS } from './edit-rule-builder.rule-behavior-data'
  import {
    operatorLabel,
    type RuleCatalog,
    takesArgument,
    takesNetworkList
  } from './edit-rule-builder.rule-catalog'
  import { criteriaColumns } from './edit-rule-builder.rule-form'

  const props = defineProps<{
    phase: string
    disabled: boolean
    errors: Record<string, string | undefined>[][]
    newItem: () => Condition
    catalog: RuleCatalog
  }>()

  const criteria = defineModel<Condition[][]>('criteria', { required: true })

  const variablesForPhase = computed(() => props.catalog.variablesFor(props.phase))
  const networkListLabel = (value: unknown) =>
    props.catalog.networkListOptions().find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    label="Criteria"
    hint="The conditions that decide whether the rule runs. Every condition in a group must match, and any one group is enough. A variable reads a request value, for example ${uri}."
  >
    <AttributeEditor
      v-model:groups="criteria"
      :definition="criteriaColumns"
      :new-item="newItem"
      :errors="errors"
      :limit="10"
      :group-limit="5"
      :min-items="1"
      :disabled="disabled"
      reorderable
      size="large"
      add-button-label="Add condition"
      add-group-label="Add OR group"
      remove-button-label="Remove condition"
      aria-label="Criteria"
    >
      <template #cell-variable="{ value, update, invalid }">
        <div class="contents">
          <Combobox
            :model-value="value"
            :options="variablesForPhase"
            size="large"
            placeholder="Search variables"
            no-match="No variable matches. Type the one you need."
            required
            :invalid="invalid"
            :disabled="disabled"
            @update:model-value="update"
          />
        </div>
      </template>
      <template #cell-operator="{ value, update }">
        <Select
          :options="OPERATORS"
          :model-value="value"
          size="large"
          class="w-full"
          :disabled="disabled"
          :display-value="operatorLabel"
          @update:model-value="update"
        >
          <Select.Trigger />
          <Select.Content />
        </Select>
      </template>
      <template #cell-argument="{ item, value, update }">
        <Select
          v-if="takesNetworkList(item.operator)"
          key="network-list"
          :options="catalog.networkListOptions()"
          :model-value="value"
          size="large"
          class="w-full"
          placeholder="Select a network list"
          :disabled="disabled"
          :display-value="networkListLabel"
          @update:model-value="update"
        >
          <Select.Trigger aria-label="Network list" />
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
          placeholder="No argument"
          disabled
        />
      </template>
    </AttributeEditor>
  </SettingsGroup>
</template>
