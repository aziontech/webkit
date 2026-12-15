<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
  import type { FunctionEditorService } from './edit-function.vue'

  export interface FunctionSettingsTabProps {
    /** The save is in flight: the fields lock. */
    saving: boolean
    /** Id of the name error message. */
    nameMessageId: string
    /** Name of the execution environment radio group. */
    groupName: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FunctionCopy>
  }

  const props = withDefaults(defineProps<FunctionSettingsTabProps>(), { labels: () => ({}) })

  const form = defineModel<Pick<FunctionEditorService, 'name' | 'executionEnvironment' | 'active'>>(
    'form',
    { required: true }
  )
  const nameError = defineModel<string>('nameError', { required: true })

  const copy = computed<FunctionCopy>(() => ({ ...FUNCTION_COPY, ...props.labels }))
</script>

<template>
  <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
    <fieldset
      class="layout-section-start m-0 flex min-w-0 flex-col border-0 p-0"
      :disabled="saving"
    >
      <SettingsGroup :label="copy.general">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                stackable
                :title="copy.name"
                required
                :description="copy.nameDescription"
              >
                <Input
                  id="service-name"
                  v-model="form.name"
                  size="large"
                  class="w-full"
                  :aria-label="copy.name"
                  autocomplete="off"
                  required
                  :invalid="!!nameError"
                  :aria-describedby="nameError ? nameMessageId : undefined"
                  @update:model-value="nameError = ''"
                />
                <FieldError
                  v-if="nameError"
                  :id="nameMessageId"
                  >{{ nameError }}</FieldError
                >
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup :label="copy.runtimeGroup">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                stackable
                :title="copy.runtimeTitle"
                :description="copy.runtimeDescription"
              >
                <Input
                  :model-value="copy.runtime"
                  size="large"
                  class="w-full"
                  :aria-label="copy.runtimeTitle"
                  readonly
                  disabled
                >
                  <template #trailing>
                    <i
                      class="az az-lock"
                      aria-hidden="true"
                    />
                  </template>
                </Input>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup
        :label="copy.executionEnvironment"
        :hint="copy.executionEnvironmentHint"
      >
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.runsOn"
                variant="stacked"
              >
                <RadioGroup
                  v-model="form.executionEnvironment"
                  variant="card"
                  :name="groupName"
                  :aria-label="copy.executionEnvironment"
                >
                  <RadioGroup.Item
                    value="request"
                    :description="copy.onRequestDescription"
                    >{{ copy.onRequest }}</RadioGroup.Item
                  >
                  <RadioGroup.Item
                    value="gateway"
                    :description="copy.atGatewayDescription"
                    >{{ copy.atGateway }}</RadioGroup.Item
                  >
                </RadioGroup>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup :label="copy.status">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.active"
                :description="copy.activeDescription"
                variant="compact"
              >
                <Switch
                  v-model="form.active"
                  :aria-label="copy.active"
                />
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>
    </fieldset>
  </div>
</template>
