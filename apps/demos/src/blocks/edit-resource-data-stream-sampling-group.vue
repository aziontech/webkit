<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { useDataStreamContext } from './edit-resource.use-data-stream'

  export interface DataStreamSamplingGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DataStreamSamplingGroupProps>(), {
    labels: () => ({})
  })

  const { form, errors, saving, clear } = useDataStreamContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    v-if="form.scope === 'all'"
    :label="copy.samplingLabel"
    :hint="copy.samplingHint"
    anchor="sampling"
  >
    <div
      v-if="form.sampling"
      class="mb-(--spacing-sm)"
    >
      <Alert
        severity="warning"
        :label="copy.samplingWarning"
      />
    </div>
    <Card :padded="false">
      <template #default>
        <Item.List>
          <TransitionGroup enter-active-class="animate-content-enter motion-reduce:animate-none">
            <SettingsRow
              key="sampling"
              :title="copy.samplingLabel"
              :description="copy.samplingDescription"
              variant="compact"
            >
              <Switch
                v-model="form.sampling"
                :aria-label="copy.samplingLabel"
                :readonly="saving"
              />
            </SettingsRow>
            <SettingsRow
              v-if="form.sampling"
              key="samplingRate"
              :title="copy.samplingRateTitle"
              :description="copy.samplingRateDescription"
            >
              <NumberInput
                id="data-stream-samplingRate"
                v-model="form.samplingRate"
                size="large"
                class="w-full"
                :min="1"
                :max="100"
                :aria-label="copy.samplingRateAria"
                :invalid="!!errors.samplingRate"
                :aria-describedby="
                  errors.samplingRate ? 'data-stream-samplingRate-message' : undefined
                "
                :readonly="saving"
                @update:model-value="clear('samplingRate')"
              >
                <template #trailing>%</template>
              </NumberInput>
              <FieldError
                v-if="errors.samplingRate"
                id="data-stream-samplingRate-message"
                >{{ errors.samplingRate.message }}</FieldError
              >
            </SettingsRow>
          </TransitionGroup>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
