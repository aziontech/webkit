<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { dataStreamScopes, dataStreamSources } from './edit-resource.resource-options'
  import { useDataStreamContext } from './edit-resource.use-data-stream'

  export interface DataStreamSourceGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DataStreamSourceGroupProps>(), {
    labels: () => ({})
  })

  const { form, errors, saving, clear } = useDataStreamContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const sourceOptions = computed(() => dataStreamSources(copy.value))
  const scopeOptions = computed(() => dataStreamScopes(copy.value))

  const labelOf = (options: SelectOptionItem[]) => (value: string) =>
    options.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    :label="copy.sourceLabel"
    :hint="copy.sourceHint"
    anchor="source"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <TransitionGroup enter-active-class="animate-content-enter motion-reduce:animate-none">
            <SettingsRow
              key="source"
              :title="copy.dataSourceTitle"
              :description="copy.dataSourceDescription"
            >
              <Select
                :options="sourceOptions"
                v-model="form.source"
                size="large"
                class="w-full"
                :display-value="labelOf(sourceOptions)"
                :readonly="saving"
                @update:model-value="clear('source')"
              >
                <Select.Trigger :aria-label="copy.dataSourceTitle" />
                <Select.Content />
              </Select>
            </SettingsRow>
            <SettingsRow
              key="scope"
              :title="copy.workloadsTitle"
              variant="stacked"
            >
              <RadioGroup
                v-model="form.scope"
                variant="card"
                name="data-stream-scope"
                :aria-label="copy.workloadsTitle"
                :readonly="saving"
              >
                <RadioGroup.Item
                  v-for="option in scopeOptions"
                  :key="option.value"
                  :value="option.value"
                  :description="option.description"
                  >{{ option.label }}</RadioGroup.Item
                >
              </RadioGroup>
            </SettingsRow>
            <SettingsRow
              v-if="form.scope === 'filtered'"
              key="workloads"
              :title="copy.selectedWorkloadsTitle"
              required
              :description="copy.selectedWorkloadsDescription"
              variant="stacked"
            >
              <Textarea
                id="data-stream-workloads"
                v-model="form.workloads"
                class="w-full"
                :rows="4"
                :aria-label="copy.selectedWorkloadsTitle"
                :placeholder="copy.selectedWorkloadsPlaceholder"
                required
                :invalid="!!errors.workloads"
                :aria-describedby="errors.workloads ? 'data-stream-workloads-message' : undefined"
                :readonly="saving"
                @update:model-value="clear('workloads')"
              />
              <FieldError
                v-if="errors.workloads"
                id="data-stream-workloads-message"
                >{{ errors.workloads.message }}</FieldError
              >
            </SettingsRow>
          </TransitionGroup>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
