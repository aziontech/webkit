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

  import { codeLabel, ERROR_CODES, pageErrors } from './view-custom-pages.custom-page-resource'
  import { CUSTOM_PAGES_COPY, type CustomPagesCopy } from './view-custom-pages.custom-pages-copy'
  import type {
    ViewCustomPagesConnectorOption,
    ViewCustomPagesEntry,
    ViewCustomPagesFormValues
  } from './view-custom-pages-custom-page-form.vue'

  export interface ViewCustomPagesEntriesGroupProps {
    /** The message of the pages list when it failed the last check. */
    error?: string
    /** Flag each page that fails its check; set once a save was pressed. */
    showRowErrors?: boolean
    /** The connectors a page can be served from. */
    connectors: ViewCustomPagesConnectorOption[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CustomPagesCopy>
  }

  const props = withDefaults(defineProps<ViewCustomPagesEntriesGroupProps>(), {
    error: '',
    showRowErrors: false,
    labels: () => ({})
  })

  const values = defineModel<ViewCustomPagesFormValues>('values', { required: true })

  const copy = computed<CustomPagesCopy>(() => ({ ...CUSTOM_PAGES_COPY, ...props.labels }))

  const columns = computed(() => [
    { key: 'code', label: copy.value.entryCode, required: true },
    { key: 'connector', label: copy.value.entryConnector, required: true },
    {
      key: 'path',
      label: copy.value.entryPath,
      placeholder: copy.value.pathPlaceholder,
      required: true
    },
    { key: 'ttl', label: copy.value.entryTtl },
    { key: 'responseCode', label: copy.value.entryResponseCode }
  ])

  const codeOptions = computed(() =>
    [...ERROR_CODES, 'default'].map((value) => ({ value, label: codeLabel(copy.value, value) }))
  )
  const displayCode = (code: string) => codeLabel(copy.value, code)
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

  const rowErrors = computed(() =>
    props.showRowErrors ? pageErrors(values.value.pages, copy.value) : []
  )
  const connectorName = (id: string) =>
    props.connectors.find((option) => option.id === id)?.name ?? ''
</script>

<template>
  <SettingsGroup
    :label="copy.pagesTitle"
    :hint="copy.pagesHint"
    anchor="pages"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.errorPagesTitle"
            required
            variant="stacked"
            :description="copy.errorPagesDescription"
          >
            <AttributeEditor
              id="custom-page-entries"
              v-model:items="values.pages"
              :definition="columns"
              :new-item="newEntry"
              :min-items="1"
              :limit="ERROR_CODES.length + 1"
              :errors="rowErrors"
              :add-button-label="copy.addPage"
              :remove-button-label="copy.removePage"
              :aria-label="copy.errorPagesTitle"
            >
              <template #cell-code="{ value, update, invalid }">
                <Select
                  :model-value="value"
                  :options="codeOptions"
                  :display-value="displayCode"
                  :invalid="invalid"
                  @update:model-value="update"
                >
                  <Select.Trigger :aria-label="copy.entryCode" />
                  <Select.Content />
                </Select>
              </template>
              <template #cell-connector="{ value, update, invalid }">
                <Select
                  :model-value="value"
                  :options="connectorOptions"
                  :display-value="connectorName"
                  :placeholder="copy.connectorPlaceholder"
                  :invalid="invalid"
                  @update:model-value="update"
                >
                  <Select.Trigger :aria-label="copy.entryConnector" />
                  <Select.Content />
                </Select>
              </template>
              <template #cell-path="{ value, update, invalid }">
                <Input
                  :model-value="value"
                  :aria-label="copy.entryPath"
                  :placeholder="copy.pathPlaceholder"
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
                  :aria-label="copy.entryTtlAriaLabel"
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
                  :placeholder="copy.responseCodePlaceholder"
                  :aria-label="copy.entryResponseCode"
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
