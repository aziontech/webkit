<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import AttributeEditor, { type AttributeEditorColumn } from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PasswordInput from '@aziontech/ui/password-input'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { computed } from 'vue'

  import { headerProblem, isCredentialHeader } from './edit-resource.data-stream-checks'
  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { sampleDataStreamConnectors as connectorOptions } from './edit-resource.sample'
  import { useDataStreamContext } from './edit-resource.use-data-stream'
  import DataStreamInputRow from './edit-resource-data-stream-input-row.vue'

  export interface DataStreamDestinationGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DataStreamDestinationGroupProps>(), {
    labels: () => ({})
  })

  const { form, errors, saving, destinationError, onDestinationChange, save } =
    useDataStreamContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const labelOf = (options: SelectOptionItem[]) => (value: string) =>
    options.find((option) => option.value === value)?.label ?? ''
  const connectorLabel = labelOf(connectorOptions)

  const headerColumns = computed<AttributeEditorColumn[]>(() => [
    {
      key: 'name',
      label: copy.value.headerNameColumn,
      placeholder: copy.value.headerNamePlaceholder
    },
    {
      key: 'value',
      label: copy.value.headerValueColumn,
      placeholder: copy.value.headerValuePlaceholder
    }
  ])
  const newHeader = () => ({ name: '', value: '' })
  const headerErrors = computed(() =>
    errors.headers ? form.headers.map((header) => headerProblem(header, copy.value)) : []
  )
</script>

<template>
  <SettingsGroup
    :label="copy.destinationLabel"
    :hint="copy.destinationHint"
    anchor="destination"
  >
    <Transition
      enter-active-class="transition duration-moderate-01 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div
        v-if="destinationError"
        class="mb-(--spacing-sm)"
      >
        <Alert
          severity="danger"
          :label="destinationError"
        >
          <template #actions>
            <Button
              type="button"
              :label="copy.sendTestRecord"
              variant="secondary"
              size="medium"
              :loading="saving"
              @click="save"
            />
          </template>
        </Alert>
      </div>
    </Transition>
    <Card :padded="false">
      <template #default>
        <Item.List>
          <TransitionGroup enter-active-class="animate-content-enter motion-reduce:animate-none">
            <SettingsRow
              key="connector"
              :title="copy.connectorTitle"
              :description="copy.connectorDescription"
            >
              <Select
                :options="connectorOptions"
                v-model="form.connector"
                size="large"
                class="w-full"
                :display-value="connectorLabel"
                :readonly="saving"
                @update:model-value="onDestinationChange('connector')"
              >
                <Select.Trigger
                  id="data-stream-connector"
                  :aria-label="copy.connectorTitle"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
            <DataStreamInputRow
              v-if="form.connector === 'standard'"
              key="url"
              field="url"
              :title="copy.urlTitle"
              :description="copy.urlDescription"
              :label="copy.urlTitle"
              :placeholder="copy.urlPlaceholder"
              stackable
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 'standard'"
              key="payloadFormat"
              field="payloadFormat"
              :title="copy.payloadFormatTitle"
              :description="copy.payloadFormatDescription"
              :label="copy.payloadFormatTitle"
              :placeholder="copy.payloadFormatPlaceholder"
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 'standard'"
              key="lineSeparator"
              field="lineSeparator"
              :title="copy.lineSeparatorTitle"
              :description="copy.lineSeparatorDescription"
              :label="copy.lineSeparatorTitle"
              :placeholder="copy.lineSeparatorPlaceholder"
              destination
            />
            <SettingsRow
              v-if="form.connector === 'standard'"
              key="headers"
              :title="copy.customHeadersTitle"
              :description="copy.customHeadersDescription"
              variant="stacked"
            >
              <AttributeEditor
                id="data-stream-headers"
                v-model:items="form.headers"
                :definition="headerColumns"
                :new-item="newHeader"
                :limit="5"
                :disabled="saving"
                :add-button-label="copy.addHeader"
                :remove-button-label="copy.removeHeader"
                :aria-label="copy.customHeadersTitle"
                :errors="headerErrors"
                @update:items="onDestinationChange('headers')"
              >
                <template #cell-value="{ item, value, update, invalid }">
                  <PasswordInput
                    v-if="isCredentialHeader(item.name)"
                    :model-value="value"
                    size="medium"
                    autocomplete="off"
                    monospace
                    :readonly="saving"
                    :invalid="invalid"
                    @update:model-value="update"
                  />
                  <Input
                    v-else
                    :model-value="value"
                    autocomplete="off"
                    :spellcheck="false"
                    :readonly="saving"
                    :invalid="invalid"
                    @update:model-value="update"
                  />
                </template>
              </AttributeEditor>
            </SettingsRow>
            <SettingsRow
              v-if="form.connector === 'kafka'"
              key="bootstrapServers"
              :title="copy.bootstrapServersTitle"
              required
              :description="copy.bootstrapServersDescription"
              variant="stacked"
            >
              <div class="flex w-full">
                <Textarea
                  id="data-stream-bootstrapServers"
                  v-model="form.bootstrapServers"
                  class="w-full"
                  :rows="2"
                  :aria-label="copy.bootstrapServersTitle"
                  :placeholder="copy.bootstrapServersPlaceholder"
                  required
                  :invalid="!!errors.bootstrapServers"
                  :aria-describedby="
                    errors.bootstrapServers ? 'data-stream-bootstrapServers-message' : undefined
                  "
                  :readonly="saving"
                  @update:model-value="onDestinationChange('bootstrapServers')"
                />
              </div>
              <FieldError
                v-if="errors.bootstrapServers"
                id="data-stream-bootstrapServers-message"
                >{{ errors.bootstrapServers.message }}</FieldError
              >
            </SettingsRow>
            <DataStreamInputRow
              v-if="form.connector === 'kafka'"
              key="topic"
              field="topic"
              :title="copy.topicTitle"
              :description="copy.topicDescription"
              :label="copy.topicTitle"
              :placeholder="copy.topicPlaceholder"
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 's3'"
              key="bucket"
              field="bucket"
              :title="copy.bucketTitle"
              :description="copy.bucketDescription"
              :label="copy.bucketTitle"
              :placeholder="copy.bucketPlaceholder"
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 's3'"
              key="region"
              field="region"
              :title="copy.regionTitle"
              :description="copy.regionDescription"
              :label="copy.regionTitle"
              :placeholder="copy.regionPlaceholder"
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 's3'"
              key="accessKey"
              field="accessKey"
              :title="copy.accessKeyTitle"
              :description="copy.accessKeyDescription"
              :label="copy.accessKeyTitle"
              :placeholder="copy.accessKeyPlaceholder"
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 's3'"
              key="secretKey"
              field="secretKey"
              :title="copy.secretKeyTitle"
              :description="copy.secretKeyDescription"
              :label="copy.secretKeyTitle"
              :placeholder="copy.secretKeyPlaceholder"
              secret
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 'analytics'"
              key="analyticsUrl"
              field="analyticsUrl"
              :title="copy.intakeUrlTitle"
              :description="copy.intakeUrlDescription"
              :label="copy.intakeUrlTitle"
              :placeholder="copy.intakeUrlPlaceholder"
              stackable
              destination
            />
            <DataStreamInputRow
              v-if="form.connector === 'analytics'"
              key="apiKey"
              field="apiKey"
              :title="copy.apiKeyTitle"
              :description="copy.apiKeyDescription"
              :label="copy.apiKeyTitle"
              :placeholder="copy.apiKeyPlaceholder"
              secret
              destination
            />
          </TransitionGroup>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
