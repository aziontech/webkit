<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeBlock from '@aziontech/ui/code-block'
  import CodeEditor, { type CodeEditorMonacoModule } from '@aziontech/ui/code-editor'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import {
    sampleDataStreamPresets as presetTemplates,
    sampleDataStreamTemplates as templateOptions
  } from './edit-resource.sample'
  import { useDataStreamContext } from './edit-resource.use-data-stream'
  import DataStreamInputRow from './edit-resource-data-stream-input-row.vue'

  export interface DataStreamTemplateGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DataStreamTemplateGroupProps>(), {
    labels: () => ({})
  })

  const loadMonaco = async (): Promise<CodeEditorMonacoModule> => {
    const [{ default: EditorWorker }, { default: JsonWorker }, { default: TsWorker }] =
      await Promise.all([
        import('monaco-editor/editor/editor.worker?worker'),
        import('monaco-editor/languages/features/json/json.worker?worker'),
        import('monaco-editor/languages/features/typescript/ts.worker?worker')
      ])
    globalThis.MonacoEnvironment = {
      getWorker: (_id, label) => {
        if (label === 'json') return new JsonWorker()
        if (label === 'typescript' || label === 'javascript') return new TsWorker()
        return new EditorWorker()
      }
    }
    return await import('monaco-editor')
  }

  const { form, errors, saving, clear } = useDataStreamContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const labelOf = (options: SelectOptionItem[]) => (value: string) =>
    options.find((option) => option.value === value)?.label ?? ''
  const templateLabel = labelOf(templateOptions)

  const presetDocument = computed(() => {
    const template = presetTemplates[form.template]
    return template ? JSON.stringify(template.dataSet, null, 2) : ''
  })

  const presetTabs = computed(() => [
    {
      label: copy.value.dataSetTitle,
      value: 'data-set',
      language: 'json',
      code: presetDocument.value
    }
  ])
</script>

<template>
  <SettingsGroup
    :label="copy.templateLabel"
    :hint="copy.templateHint"
    anchor="template"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <TransitionGroup enter-active-class="animate-content-enter motion-reduce:animate-none">
            <SettingsRow
              key="template"
              :title="copy.templateLabel"
              :description="copy.templateDescription"
            >
              <Select
                :options="templateOptions"
                v-model="form.template"
                size="large"
                class="w-full"
                :display-value="templateLabel"
                :readonly="saving"
                @update:model-value="clear('template')"
              >
                <Select.Trigger :aria-label="copy.templateLabel" />
                <Select.Content />
              </Select>
            </SettingsRow>
            <DataStreamInputRow
              v-if="form.template === 'custom'"
              key="templateName"
              field="templateName"
              :title="copy.templateNameTitle"
              :description="copy.templateNameDescription"
              :label="copy.templateNameTitle"
              :placeholder="copy.templateNamePlaceholder"
            />
            <SettingsRow
              v-if="form.template === 'custom'"
              key="dataSet"
              :title="copy.dataSetTitle"
              :description="copy.dataSetDescription"
              variant="stacked"
            >
              <div class="flex w-full flex-col">
                <CodeEditor
                  id="data-stream-dataSet"
                  v-model="form.dataSet"
                  :loader="loadMonaco"
                  language="json"
                  path="data-set.json"
                  height="16rem"
                  :aria-label="copy.dataSetTitle"
                  :invalid="!!errors.dataSet"
                  :aria-describedby="errors.dataSet ? 'data-stream-dataSet-message' : undefined"
                  :disabled="saving"
                  @update:model-value="clear('dataSet')"
                />
              </div>
              <FieldError
                v-if="errors.dataSet"
                id="data-stream-dataSet-message"
                >{{ errors.dataSet.message }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              v-else
              key="preset"
              :title="copy.dataSetTitle"
              :description="copy.presetDataSetDescription"
              variant="stacked"
            >
              <div class="w-full min-w-0">
                <CodeBlock
                  :tabs="presetTabs"
                  :copy-aria-label="copy.copyDataSet"
                />
              </div>
            </SettingsRow>
          </TransitionGroup>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
