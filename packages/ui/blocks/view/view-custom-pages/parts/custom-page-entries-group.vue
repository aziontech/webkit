<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { codeLabel, ERROR_CODES, pageErrors } from '../lib/custom-page-resource'
  import type {
    ViewCustomPagesConnectorOption,
    ViewCustomPagesEntry,
    ViewCustomPagesFormValues
  } from './custom-page-form.vue'

  export interface ViewCustomPagesEntriesGroupProps {
    /** The message of the pages list when it failed the last check. */
    error?: string
    /** Flag each page that fails its check; set once a save was pressed. */
    showRowErrors?: boolean
    /** The connectors a page can be served from. */
    connectors: ViewCustomPagesConnectorOption[]
  }

  const props = withDefaults(defineProps<ViewCustomPagesEntriesGroupProps>(), {
    error: '',
    showRowErrors: false
  })

  const values = defineModel<ViewCustomPagesFormValues>('values', { required: true })

  const COLUMNS = [
    { key: 'code', label: 'Status code', required: true },
    { key: 'connector', label: 'Connector', required: true },
    { key: 'path', label: 'Path', placeholder: '/404.html', required: true },
    { key: 'ttl', label: 'Cache TTL (seconds)' },
    { key: 'responseCode', label: 'Response code' }
  ]

  const codeOptions = [...ERROR_CODES, 'default'].map((value) => ({
    value,
    label: codeLabel(value)
  }))
  const connectorOptions = computed(() =>
    props.connectors.map((option) => ({ value: option.id, label: option.name }))
  )

  const nextCode = () =>
    ERROR_CODES.find((code) => !values.value.pages.some((entry) => entry.code === code)) ??
    'default'

  const newEntry = (): ViewCustomPagesEntry => ({
    code: nextCode(),
    connector: values.value.pages[0]?.connector ?? '',
    path: '',
    ttl: 0,
    responseCode: null
  })

  const rowErrors = computed(() => (props.showRowErrors ? pageErrors(values.value.pages) : []))
  const connectorName = (id: string) =>
    props.connectors.find((option) => option.id === id)?.name ?? ''
</script>

<template>
  <SettingsGroup
    label="Pages"
    hint="The page each status code shows. A page is a file the connector serves; Any other error covers the codes you do not list."
    anchor="pages"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Error pages"
            required
            variant="stacked"
            description="Pick a status code, the connector and the path of the file. Cache TTL keeps the page at the edge; Response code replaces the code the visitor receives."
          >
            <AttributeEditor
              id="custom-page-entries"
              v-model:items="values.pages"
              :definition="COLUMNS"
              :new-item="newEntry"
              :min-items="1"
              :limit="ERROR_CODES.length + 1"
              :errors="rowErrors"
              add-button-label="Add page"
              remove-button-label="Remove page"
              aria-label="Error pages"
            >
              <template #cell-code="{ value, update, invalid }">
                <Select
                  :model-value="value"
                  :options="codeOptions"
                  :display-value="codeLabel"
                  :invalid="invalid"
                  @update:model-value="update"
                >
                  <Select.Trigger aria-label="Status code" />
                  <Select.Content />
                </Select>
              </template>
              <template #cell-connector="{ value, update, invalid }">
                <Select
                  :model-value="value"
                  :options="connectorOptions"
                  :display-value="connectorName"
                  placeholder="Select a connector"
                  :invalid="invalid"
                  @update:model-value="update"
                >
                  <Select.Trigger aria-label="Connector" />
                  <Select.Content />
                </Select>
              </template>
              <template #cell-path="{ value, update, invalid }">
                <Input
                  :model-value="value"
                  aria-label="Path"
                  placeholder="/404.html"
                  autocomplete="off"
                  :spellcheck="false"
                  :invalid="invalid"
                  @update:model-value="update"
                />
              </template>
              <template #cell-ttl="{ value, update, invalid }">
                <NumberInput
                  :model-value="value"
                  :min="0"
                  :max="31536000"
                  :show-buttons="false"
                  nullable
                  aria-label="Cache TTL in seconds"
                  :invalid="invalid"
                  @update:model-value="update"
                />
              </template>
              <template #cell-responseCode="{ value, update, invalid }">
                <NumberInput
                  :model-value="value"
                  :min="100"
                  :max="599"
                  :show-buttons="false"
                  nullable
                  placeholder="Original"
                  aria-label="Response code"
                  :invalid="invalid"
                  @update:model-value="update"
                />
              </template>
            </AttributeEditor>
            <FieldError
              v-if="error"
              id="custom-page-entries-message"
              >{{ error }}</FieldError
            >
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
